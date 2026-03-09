import { User, UserRole, Project, FaqItem, Transaction, SiteContent } from '../types';

export const INITIAL_USERS: User[] = [
  { id: '1', name: 'Admin User', email: 'admin@micaco.ph', role: UserRole.ADMIN, status: 'Active', joinedDate: '2023-01-01' },
  { id: '2', name: 'Juan Dela Cruz', email: 'member@micaco.ph', role: UserRole.MEMBER, status: 'Active', capitalShare: 15000, joinedDate: '2023-05-12' },
];

export const MOCK_PROJECTS: Project[] = [
  { id: '1', title: 'Coconut Processing Plant Expansion', description: 'Expanding our processing capacity to handle 50% more coconuts daily.', category: 'Infrastructure', requiredFunding: 500000, currentFunding: 350000, status: 'Active', votes: 45, datePosted: '2023-10-01' },
  { id: '2', title: 'Scholarship Fund 2024', description: 'Providing educational assistance to children of cooperative members.', category: 'Education', requiredFunding: 100000, currentFunding: 100000, status: 'Completed', votes: 82, datePosted: '2023-09-15' },
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 't1', userId: '2', type: 'Deposit', amount: 5000, date: '2023-11-01', status: 'Completed' },
  { id: 't2', userId: '2', type: 'Deposit', amount: 10000, date: '2023-10-15', status: 'Completed' },
];

export const FAQ_DATA: FaqItem[] = [
  { id: 'faq1', category: 'Membership', question: 'How do I become a member?', answer: 'To become a member, register online, submit the required documents, and pay the initial membership fee of ₱500.' },
  { id: 'faq2', category: 'Capital', question: 'What is the minimum capital share?', answer: 'The minimum capital share subscription is ₱2,000, which can be paid in installments.' },
  { id: 'faq3', category: 'Dividends', question: 'How are dividends calculated?', answer: "Dividends are calculated based on your total capital share and the cooperative's net surplus at the end of the fiscal year." },
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  heroTitle: 'Welcome to MICACO',
  heroSubtitle: 'Empowering communities through cooperative excellence. Join us in building a sustainable future through collaborative investments.',
  aboutMission: 'To empower coconut farmers through cooperative principles, sustainable practices, and innovative agricultural solutions.',
  aboutVision: 'To be the leading agricultural cooperative in the Philippines, recognized for excellence in coconut farming and member welfare.',
  aboutHistory: 'Founded in 2015 as the Mindoro Island Coconut Agriculture Cooperative (MICO), MICACO was established by a group of passionate coconut farmers who recognized the power of collective action. What started as a small group of 25 farmers has grown into a thriving cooperative with over 500 active members across Mindoro Island.',
  contactAddress: '123 Coconut Grove Street, Mindoro Island, Philippines 5200',
  contactPhone: '+63 123 456 7890',
  contactEmail: 'info@micaco.ph'
};

export const SITE_CONTENT = `
MICACO (Mindoro Island Coconut Agriculture Cooperative) Knowledge Base:

About Us:
- Mission: ${DEFAULT_SITE_CONTENT.aboutMission}
- Vision: ${DEFAULT_SITE_CONTENT.aboutVision}
- History: ${DEFAULT_SITE_CONTENT.aboutHistory}

Contact Information:
- Address: ${DEFAULT_SITE_CONTENT.contactAddress}
- Phone: ${DEFAULT_SITE_CONTENT.contactPhone}
- Email: ${DEFAULT_SITE_CONTENT.contactEmail}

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
