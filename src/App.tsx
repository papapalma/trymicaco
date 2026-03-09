import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Navbar } from './components/Layout/Navbar';
import { Chatbot } from './components/Chatbot/Chatbot';
import { preloadChatbotData } from './services/chatService';
import { UserRole, SiteContent, Settings } from './types';
import { AdminDashboard } from './pages/AdminPages';
import { MemberDashboard } from './pages/MemberPages';
import { api } from './services/apiService';
import { DEFAULT_SITE_CONTENT } from './constants';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginModal } from './components/Auth/LoginModal';
import { RegisterModal } from './components/Auth/RegisterModal';
import { PublicHome } from './pages/public/Home';
import { AboutPage } from './pages/public/About';
import { ContactPage } from './pages/public/Contact';
import { TermsOfServicePage } from './pages/public/TermsOfService';
import { PrivacyPolicyPage } from './pages/public/PrivacyPolicy';
import { Footer } from './components/Layout/Footer';
import { registerServiceWorker, initPWAInstallPrompt } from './utils/pwa';
import { PWAInstallBanner } from './components/PWAInstallBanner';

function Layout({ children, siteContent, settings }: { children: React.ReactNode, siteContent: SiteContent, settings: Settings | null }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigate = (page: string) => {
     if (page === 'login') {
         navigate('/?login=true');
     } else if (page === 'register') {
         navigate('/?register=true');
     } else {
         navigate(page === 'home' ? '/' : `/${page}`);
     }
  };

  return (
    <div className="bg-white min-h-screen text-gray-900 flex flex-col">
       <Navbar onNavigate={handleNavigate} settings={settings} />
       <main className="flex-grow">
          {children}
       </main>
       <Footer onNavigate={handleNavigate} content={siteContent} />
    </div>
  );
}

function AppContent() {
  const { user, login, logout } = useAuth();
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [authModal, setAuthModal] = useState<'login' | 'register' | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    api.getContent().then(setSiteContent);
    api.getSettings().then(setSettings).catch(() => {});
    // Preload chatbot data to reduce first response latency
    preloadChatbotData().catch(() => {});
  }, []);

  // Initialize PWA
  useEffect(() => {
    // Register service worker for PWA functionality
    registerServiceWorker().then((registration) => {
      if (registration) {
        console.log('[PWA] Service Worker registered, app is now installable');
      }
    });

    // Initialize PWA install prompt
    initPWAInstallPrompt();
  }, []);

  // Update favicon and title when settings change
  useEffect(() => {
    if (settings) {
      // Update page title
      if (settings.siteName) {
        document.title = `${settings.siteName} - Cooperative Management System`;
      }
      
      // Update favicon
      if (settings.siteLogo) {
        const favicon = document.querySelector("link[rel='icon']") as HTMLLinkElement;
        const appleTouchIcon = document.querySelector("link[rel='apple-touch-icon']") as HTMLLinkElement;
        const logoUrl = settings.siteLogo.startsWith('/') 
          ? `http://127.0.0.1:3000${settings.siteLogo}` 
          : settings.siteLogo;
        
        if (favicon) {
          favicon.href = logoUrl;
        }
        if (appleTouchIcon) {
          appleTouchIcon.href = logoUrl;
        }
      }
    }
  }, [settings]);

  useEffect(() => {
      const params = new URLSearchParams(location.search);
      if (params.get('login')) {
          setAuthModal('login');
      } else if (params.get('register')) {
          setAuthModal('register');
      } else {
          setAuthModal(null);
      }
  }, [location]);

  const closeAuthModal = () => {
      setAuthModal(null);
      navigate(location.pathname);
  };

  if (user) {
      // Authenticated Layout
        return (
         <>
          {user.role === UserRole.ADMIN || user.role === UserRole.SECRETARY ? (
            <AdminDashboard user={user} onLogout={async () => { try { await api.logout(); } catch {}; logout(); }} />
          ) : (
            <MemberDashboard user={user} onLogout={async () => { try { await api.logout(); } catch {}; logout(); }} />
          )}
          <Chatbot />
         </>
        );
  }

  // Public Layout
  return (
    <>
      <Layout siteContent={siteContent} settings={settings}>
         <Routes>
             <Route path="/" element={<PublicHome onNavigate={(p) => navigate(p === 'home' ? '/' : (p==='login' || p==='register') ? `/?${p}=true` : `/${p}`)} content={siteContent} settings={settings} />} />
             <Route path="/about" element={<AboutPage content={siteContent} />} />
             <Route path="/contact" element={<ContactPage content={siteContent} />} />
             <Route path="/terms-of-service" element={<TermsOfServicePage />} />
             <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
             <Route path="*" element={<Navigate to="/" replace />} />
         </Routes>
      </Layout>

      <LoginModal
        isOpen={authModal === 'login'}
        onClose={closeAuthModal}
        onLogin={login}
        onSwitchToRegister={() => navigate('?register=true')}
      />
      <RegisterModal
        isOpen={authModal === 'register'}
        onClose={closeAuthModal}
        onSwitchToLogin={() => navigate('?login=true')}
      />
      <Chatbot />
      <PWAInstallBanner />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
         <AppContent />
      </Router>
    </AuthProvider>
  );
}
