import React from 'react';
import { MapPin, Phone, Mail } from 'lucide-react';
import { SiteContent } from '../../types';

export const ContactPage: React.FC<{content: SiteContent}> = ({ content }) => (
    <div className="py-20 bg-gray-50 min-h-screen">
        <div className="max-w-6xl mx-auto px-4">
             <div className="text-center mb-12">
                <h1 className="text-4xl font-bold text-gray-800">Contact Us</h1>
                <p className="text-gray-600 mt-2">Get in touch with MICACO - We're here to help.</p>
             </div>

             <div className="grid md:grid-cols-2 gap-8">
                 <div className="space-y-6">
                     <div className="bg-white p-8 rounded-2xl shadow-sm">
                         <h3 className="font-bold text-xl text-primary mb-6">Get In Touch</h3>
                         <div className="space-y-4">
                             <div className="flex items-start gap-4">
                                 <div className="bg-green-100 p-2 rounded-lg text-primary"><MapPin size={20} /></div>
                                 <div>
                                     <h4 className="font-semibold text-gray-800">Address</h4>
                                     <p className="text-gray-600 text-sm">{content.contactAddress}</p>
                                 </div>
                             </div>
                             <div className="flex items-start gap-4">
                                 <div className="bg-green-100 p-2 rounded-lg text-primary"><Phone size={20} /></div>
                                 <div>
                                     <h4 className="font-semibold text-gray-800">Phone</h4>
                                     <p className="text-gray-600 text-sm">{content.contactPhone}</p>
                                 </div>
                             </div>
                             <div className="flex items-start gap-4">
                                 <div className="bg-green-100 p-2 rounded-lg text-primary"><Mail size={20} /></div>
                                 <div>
                                     <h4 className="font-semibold text-gray-800">Email</h4>
                                     <p className="text-gray-600 text-sm">{content.contactEmail}</p>
                                 </div>
                             </div>
                         </div>
                         <div className="mt-8 pt-6 border-t border-gray-100">
                             <h4 className="font-semibold text-gray-800 mb-2">Office Hours</h4>
                             <p className="text-sm text-gray-600">Monday - Friday: 8:00 AM - 5:00 PM</p>
                             <p className="text-sm text-gray-600">Saturday: 8:00 AM - 12:00 PM</p>
                         </div>
                     </div>
                     <div className="bg-gray-200 h-48 rounded-2xl flex items-center justify-center text-gray-500 text-sm font-medium">
                         Interactive Map Coming Soon
                     </div>
                 </div>

                 <div className="bg-white p-8 rounded-2xl shadow-sm">
                     <h3 className="font-bold text-xl text-primary mb-6">Send us a Message</h3>
                     <form className="space-y-4">
                         <div className="grid grid-cols-2 gap-4">
                             <div>
                                 <label className="text-sm font-medium text-gray-700 block mb-1">Full Name</label>
                                 <input type="text" className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-primary bg-white" />
                             </div>
                             <div>
                                 <label className="text-sm font-medium text-gray-700 block mb-1">Email Address</label>
                                 <input type="email" className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-primary bg-white" />
                             </div>
                         </div>
                         <div>
                             <label className="text-sm font-medium text-gray-700 block mb-1">Subject</label>
                             <input type="text" className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-primary bg-white" />
                         </div>
                         <div>
                             <label className="text-sm font-medium text-gray-700 block mb-1">Message</label>
                             <textarea rows={4} className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-primary bg-white"></textarea>
                         </div>
                         <button className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-green-700 transition-colors">Send Message</button>
                     </form>
                 </div>
             </div>
        </div>
    </div>
);
