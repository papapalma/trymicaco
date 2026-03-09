import { api } from './apiService';
import { ChatMessage } from '../types';

// Local safe defaults to avoid build-time coupling to constants with strict types
const LOCAL_DEFAULT_SITE_CONTENT = {
  heroTitle: 'Welcome to MICACO',
  heroSubtitle: 'Empowering communities through cooperative excellence.',
  aboutMission: 'To empower coconut farmers through cooperative principles, sustainable practices, and innovative agricultural solutions.',
  aboutVision: 'To be the leading agricultural cooperative in the Philippines, recognized for excellence in coconut farming and member welfare.',
  aboutHistory: 'Founded in 2015 as the Mindoro Island Coconut Agriculture Cooperative (MICO), MICACO was established by a group of passionate coconut farmers who recognized the power of collective action.',
  contactAddress: 'Mindoro Island, Philippines',
  contactPhone: '+63 123 456 7890',
  contactEmail: 'info@micaco.ph'
};

const LOCAL_FAQ_DATA: { question: string; answer: string }[] = [
  { question: 'How do I become a member?', answer: 'Register online, submit required documents, and pay the ₱500 membership fee.' },
  { question: 'What is the minimum capital share?', answer: '₱2,000 minimum capital share; installments are allowed.' },
  { question: 'How are dividends calculated?', answer: "Dividends are based on your capital share and the cooperative's net surplus." }
];

let cachedKnowledge: string | null = null;
let cachedFaq: { question: string; answer: string }[] | null = null;
let loaded: Promise<void> | null = null;
let faqDbCache: Array<{ id: number; question: string; answer: string; keywords: string[] }> | null = null;
let cachedSite: (typeof LOCAL_DEFAULT_SITE_CONTENT & Record<string, any>) = { ...LOCAL_DEFAULT_SITE_CONTENT };

const buildKnowledgeFromSite = (site: typeof LOCAL_DEFAULT_SITE_CONTENT): string => `
MICACO (Mindoro Island Coconut Agriculture Cooperative) Knowledge Base:

About Us:
- Mission: ${site.aboutMission}
- Vision: ${site.aboutVision}
- History: ${site.aboutHistory}

Contact Information:
- Address: ${site.contactAddress}
- Phone: ${site.contactPhone}
- Email: ${site.contactEmail}

Membership:
- To become a member, register online and pay the ₱500 membership fee.
- Minimum capital share is ₱2,000.
- Benefits include dividends, loan privileges, and community support.

Projects:
- We invest in infrastructure like processing plants.
- We support community projects like scholarships.

Hosting:
- This website is proudly hosted on OrangeHost.
`;

export const preloadChatbotData = async () => {
  if (!loaded) {
    loaded = (async () => {
      try {
        // Parallelize content and FAQs
        const [content, faqs] = await Promise.all([
          api.getContent(),
          api.getFaqs().catch(() => [])
        ]);
        const site = { ...LOCAL_DEFAULT_SITE_CONTENT, ...(content || {}) } as typeof LOCAL_DEFAULT_SITE_CONTENT & Record<string, any>;
        cachedSite = site;
        // Prefer explicit chatbotKnowledge if present, else synthesize from site
        const dbKnowledge = typeof content?.chatbotKnowledge === 'string' ? content.chatbotKnowledge : null;
        cachedKnowledge = dbKnowledge && dbKnowledge.trim().length > 0 ? dbKnowledge : buildKnowledgeFromSite(site);
        console.log('[chatService] Knowledge source:', dbKnowledge ? 'DB: chatbotKnowledge' : 'Synthesized from site content');

        // FAQs: support Content key `chatbotFaqs` (array of {question,answer})
        const dbFaqs = Array.isArray((content as any)?.chatbotFaqs) ? (content as any).chatbotFaqs : null;
        cachedFaq = (dbFaqs && dbFaqs.length ? dbFaqs : LOCAL_FAQ_DATA) as { question: string; answer: string }[];
        console.log('[chatService] FAQs source (content):', dbFaqs && dbFaqs.length ? `DB: chatbotFaqs (${dbFaqs.length})` : 'Local defaults');

        // Store DB FAQs cache (preferred)
        if (Array.isArray(faqs) && faqs.length) {
          // Ensure keywords is an array of strings
          faqDbCache = (faqs as any).map((f: any) => ({
            id: f.id,
            question: f.question,
            answer: f.answer,
            keywords: Array.isArray(f.keywords) ? f.keywords : (() => { try { return JSON.parse(f.keywords || '[]'); } catch { return []; } })()
          }));
          console.log('[chatService] Preloaded FAQs from DB (/api/faqs):', faqs.length);
        }
      } catch (e) {
        // Fallback to static
        cachedKnowledge = buildKnowledgeFromSite(LOCAL_DEFAULT_SITE_CONTENT);
        cachedFaq = LOCAL_FAQ_DATA as { question: string; answer: string }[];
        console.warn('[chatService] Failed to load content from DB; using local defaults');
      }
    })();
  }
  await loaded;
};

export const generateRAGResponse = async (history: ChatMessage[], query: string): Promise<string> => {
  await preloadChatbotData();
  // 100% free, offline-friendly RAG-lite without external APIs
  const q = (query || '').toLowerCase().trim();

  if (!q) return "Please type your question.";

  // Quick intent-based answers (use cached site content if available)
  const contactEmail = (cachedSite?.contactEmail) || (LOCAL_DEFAULT_SITE_CONTENT?.contactEmail) || 'info@micaco.ph';
  const contactPhone = (cachedSite?.contactPhone) || (LOCAL_DEFAULT_SITE_CONTENT?.contactPhone) || '';
  const contactAddress = (cachedSite?.contactAddress) || (LOCAL_DEFAULT_SITE_CONTENT?.contactAddress) || '';

  const directRules: { test: RegExp; answer: string }[] = [
    { test: /(how\s+to|become|join|register).*(member)/i, answer: "To become a member, register online, submit required documents, and pay the ₱500 membership fee." },
    { test: /(minimum).*(capital\s*share)/i, answer: "The minimum capital share subscription is ₱2,000 (installments allowed)." },
    { test: /dividend/i, answer: "Dividends are based on your capital share and the cooperative's net surplus at year-end." },
    { test: /(where|saan).*\b(office|location|address)\b|\b(office|location|address)\b.*(where|located|location)/i, answer: contactAddress ? `Our office is located at ${contactAddress}.` : `Please contact us at ${contactEmail}${contactPhone?`, ${contactPhone}`:''} for location details.` },
    { test: /(contact|email|phone|address)/i, answer: `You can reach us at ${contactEmail}${contactPhone?`, ${contactPhone}`:''}${contactAddress?`, or visit ${contactAddress}`:''}.` },
    { test: /mission/i, answer: LOCAL_DEFAULT_SITE_CONTENT.aboutMission },
    { test: /vision/i, answer: LOCAL_DEFAULT_SITE_CONTENT.aboutVision },
    { test: /history/i, answer: LOCAL_DEFAULT_SITE_CONTENT.aboutHistory },
    { test: /(host|hosting|server)/i, answer: "This website is proudly hosted on OrangeHost." },
    { test: /project/i, answer: "We invest in infrastructure like processing plants and support community projects like scholarships." },
  ];

  const direct = directRules.find(r => r.test.test(q));
  if (direct) return direct.answer;

  // FAQ matching with keyword + question token scoring
  // Prefer FAQs from DB cache, else fall back to content/local
  const stop = new Set(['the','is','a','an','and','or','of','to','in','on','for','at','by','with','about','this','that','it','we','our','are','be','as','from']);
  const tokenize = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s₱]/g, ' ').split(/\s+/).filter(w => w && !stop.has(w));
  const synonyms: Record<string, string[]> = {
    office: ['office','location','address','hq','main','building'],
    location: ['location','address','office','site'],
    address: ['address','location','office'],
    saan: ['where','location','address','office'],
    where: ['where']
  };
  const qTokensRaw = tokenize(q);
  const expandedTokens = Array.from(new Set(qTokensRaw.flatMap(t => [t, ...(synonyms[t] || [])])));

  const dbFaqs = faqDbCache || [];
  // Build source preferring DB with keywords; fallback to cachedFaq/local
  const faqSource = dbFaqs.length ? dbFaqs.map(f => ({
    question: f.question,
    answer: f.answer,
    keywords: (Array.isArray(f.keywords) ? f.keywords : []).map(k => (k || '').toLowerCase())
  })) : (cachedFaq || LOCAL_FAQ_DATA).map(f => ({ question: f.question, answer: f.answer, keywords: [] as string[] }));

  let best: { answer: string; score: number } | null = null;
  for (const f of faqSource) {
    const questionTokens = tokenize(f.question);
    const kw = (f.keywords || []).map(k => k.toLowerCase());
    const keywordOverlap = expandedTokens.reduce((acc, t) => acc + (kw.includes(t) ? 1 : 0), 0);
    const questionOverlap = expandedTokens.reduce((acc, t) => acc + (questionTokens.includes(t) ? 1 : 0), 0);
    let score = keywordOverlap * 2 + questionOverlap;
    if (/office|location|address/.test(q) && (/office|location|address/.test(f.question.toLowerCase()) || kw.some(k => /office|location|address/.test(k)))) {
      score += 1; // slight boost for location intent
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { answer: f.answer, score };
    }
  }
  if (best && best.score > 0) return best.answer;

  // Lightweight retrieval: score SITE_CONTENT lines by keyword overlap
  const qTokens = tokenize(q);
  const knowledge = cachedKnowledge || buildKnowledgeFromSite(LOCAL_DEFAULT_SITE_CONTENT);
  const lines = knowledge.split('\n').map(s => s.trim()).filter(Boolean);
  const scored = lines.map(line => {
    const lt = tokenize(line);
    const overlap = qTokens.reduce((acc, t) => acc + (lt.includes(t) ? 1 : 0), 0);
    return { line, score: overlap };
  }).sort((a,b) => b.score - a.score);

  // If user asks location and we have address, answer directly
  if ((/office|location|address|saan/.test(q)) && contactAddress) {
    return `Our office is located at ${contactAddress}.`;
  }

  const top = scored.filter(s => s.score > 0).slice(0, 3).map(s => s.line);
  if (top.length) {
    return top.join(' ');
  }

  // Default polite fallback
  return `I don't have that information in my knowledge base. Please contact ${contactEmail} and we'll be happy to help.`;
};
