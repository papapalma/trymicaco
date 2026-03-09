import React from 'react';
import { Sprout } from 'lucide-react';
import { SiteContent } from '../../types';

export const Footer: React.FC<{ onNavigate: (p: string) => void, content: SiteContent }> = ({ onNavigate, content }) => (
    <footer className="bg-gray-900 text-white py-12 border-t-4 border-primary">
        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
                <div className="flex items-center gap-2 mb-4">
                     <Sprout className="text-primary" />
                     <h3 className="text-xl font-bold">MICACO</h3>
                </div>
                <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
                    {content.heroSubtitle}
                </p>
                <div className="mt-6 text-gray-400 text-sm">
                    <p>Mindoro Island Coconut Agriculture Cooperative</p>
                    <p>Oriental Mindoro, Philippines</p>
                    <p>{content.contactPhone}</p>
                    <p>{content.contactEmail}</p>
                </div>
            </div>
            <div>
                <h4 className="font-bold text-lg mb-4 text-gray-200">Quick Links</h4>
                <ul className="space-y-2 text-gray-400 text-sm">
                    <li><button onClick={() => onNavigate('about')} className="hover:text-primary transition-colors">About Us</button></li>
                    <li><button onClick={() => onNavigate('contact')} className="hover:text-primary transition-colors">Contact Us</button></li>
                    <li><button className="hover:text-primary transition-colors">Privacy Policy</button></li>
                    <li><button className="hover:text-primary transition-colors">Terms of Service</button></li>
                </ul>
            </div>
            <div>
                <h4 className="font-bold text-lg mb-4 text-gray-200">Members</h4>
                <ul className="space-y-2 text-gray-400 text-sm">
                    <li><button onClick={() => onNavigate('login')} className="hover:text-primary transition-colors">Member Login</button></li>
                    <li><button onClick={() => onNavigate('register')} className="hover:text-primary transition-colors">Join MICACO</button></li>
                </ul>
            </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-gray-800 text-center text-xs text-gray-500">
            © 2024 Mindoro Island Coconut Agriculture Cooperative. All rights reserved.
        </div>
    </footer>
);
