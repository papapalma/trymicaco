import React from 'react';
import { Target, Award, Heart } from 'lucide-react';
import { SiteContent } from '../../types';

export const AboutPage: React.FC<{content: SiteContent}> = ({ content }) => (
    <div className="py-20 bg-gray-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-4">
            <h1 className="text-4xl font-bold text-gray-800 text-center mb-4">ABOUT MICACO</h1>
            <p className="text-center text-gray-600 mb-12">Empowering coconut farmers through cooperation, innovation, and shared prosperity.</p>

            <div className="grid md:grid-cols-3 gap-6 mb-12">
                <div className="bg-white p-6 rounded-xl shadow-sm border-t-4 border-primary">
                    <h3 className="font-bold text-xl mb-2 flex items-center gap-2"><Target size={20} className="text-primary"/> Our Mission</h3>
                    <p className="text-sm text-gray-600">{content.aboutMission}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border-t-4 border-primary">
                    <h3 className="font-bold text-xl mb-2 flex items-center gap-2"><Award size={20} className="text-primary"/> Our Vision</h3>
                    <p className="text-sm text-gray-600">{content.aboutVision}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border-t-4 border-primary">
                    <h3 className="font-bold text-xl mb-2 flex items-center gap-2"><Heart size={20} className="text-primary"/> Our Values</h3>
                    <p className="text-sm text-gray-600">Sustainability, innovation, and shared prosperity guide everything we do.</p>
                </div>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm mb-12">
                <h2 className="text-2xl font-bold text-primary mb-4">Our History</h2>
                <p className="text-gray-600 leading-relaxed mb-4">
                    {content.aboutHistory}
                </p>
            </div>
        </div>
    </div>
);
