import React from 'react';
import { Sprout, Users, ShieldCheck, CheckCircle, Target, Heart, ArrowRight } from 'lucide-react';
import { SiteContent, Settings } from '../../types';
import { toFileUrl } from '../../utils/url';

interface PublicHomeProps {
  onNavigate: (p: string) => void;
  content: SiteContent;
  settings: Settings | null;
}

export const PublicHome: React.FC<PublicHomeProps> = ({ onNavigate, content, settings }) => (
  <div className="font-sans">
    {/* Hero */}
    <div className="relative bg-green-800 text-white pb-24 pt-12 overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-12 translate-x-12"></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <div className="flex flex-col items-center mb-6">
           {settings?.siteLogo ? (
             <div className="bg-white p-4 rounded-2xl shadow-lg mb-4">
               <img src={toFileUrl(settings.siteLogo)} alt={settings.siteName || 'MICACO'} className="h-20 object-contain" />
             </div>
           ) : (
             <div className="bg-white/10 p-4 rounded-full backdrop-blur-sm mb-4">
               <Sprout size={48} className="text-white" />
             </div>
           )}
           {settings?.siteName && (
             <h2 className="text-2xl md:text-3xl font-bold text-white">{settings.siteName}</h2>
           )}
        </div>
        <h1 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">{content.heroTitle}</h1>
        <p className="text-xl md:text-2xl text-green-100 max-w-3xl mx-auto mb-10 font-light">
          {content.heroSubtitle}
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <button onClick={() => onNavigate('login')} className="bg-white text-primary px-8 py-4 rounded-xl font-bold shadow-lg hover:bg-gray-100 transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2">
            <Users size={20} /> Member Login
          </button>
          <button onClick={() => onNavigate('register')} className="bg-green-700 border border-white/20 text-white px-8 py-4 rounded-xl font-bold hover:bg-green-600 transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2">
            <ShieldCheck size={20} /> Join Our Cooperative
          </button>
        </div>
        <div className="mt-12 flex justify-center gap-8 text-green-200 text-sm font-medium flex-wrap">
           <span className="flex items-center gap-1"><CheckCircle size={16} /> Established 2020</span>
           <span className="flex items-center gap-1"><ShieldCheck size={16} /> SEC Registered</span>
           <span className="flex items-center gap-1"><Users size={16} /> Community Focused</span>
        </div>
      </div>
    </div>

    {/* Features */}
    <div className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Why Choose MICACO?</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">Experience the power of cooperative membership with benefits designed for your financial growth and community impact.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: <Target className="w-8 h-8 text-primary" />, title: 'Capital Share Growth', desc: 'Watch your investments grow through our proven capital share system. Enjoy competitive returns.' },
            { icon: <Heart className="w-8 h-8 text-primary" />, title: 'Community Projects', desc: 'Participate in meaningful community development projects that create lasting positive impact.' },
            { icon: <ShieldCheck className="w-8 h-8 text-primary" />, title: 'Secure & Transparent', desc: 'Enjoy peace of mind with our transparent operations, regular audits, and secure digital platform.' }
          ].map((item, idx) => (
            <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-shadow border border-gray-100">
              <div className="bg-green-50 w-16 h-16 rounded-xl flex items-center justify-center mb-6">
                {item.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">{item.title}</h3>
              <p className="text-gray-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* CTA */}
    <div className="bg-white py-16 border-t border-gray-100">
       <div className="max-w-5xl mx-auto px-4 text-center">
          <div className="bg-primary rounded-3xl p-10 md:p-16 relative overflow-hidden shadow-2xl">
             <div className="absolute top-0 right-0 bg-white/10 w-64 h-64 rounded-full blur-3xl translate-x-12 -translate-y-12"></div>
             <div className="relative z-10">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Ready to Start Your Journey?</h2>
                <p className="text-green-100 mb-8 text-lg">Join thousands of members who have transformed their financial future through cooperative membership.</p>
                <button onClick={() => onNavigate('register')} className="bg-white text-primary px-8 py-3 rounded-full font-bold hover:bg-gray-100 transition-colors inline-flex items-center gap-2">
                   Become a Member Today <ArrowRight size={18} />
                </button>
             </div>
          </div>
       </div>
    </div>
  </div>
);
