import React, { useState } from 'react';
import { Menu, Sprout, X } from 'lucide-react';
import { Settings } from '../../types';
import { toFileUrl } from '../../utils/url';

interface NavbarProps {
  onNavigate: (page: string) => void;
  settings: Settings | null;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, settings }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleNavClick = (page: string) => {
    onNavigate(page);
    setIsMenuOpen(false);
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-40 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => handleNavClick('home')}>
            {settings?.siteLogo ? (
              <>
                <img src={toFileUrl(settings.siteLogo)} alt={settings.siteName || 'MICACO'} className="h-12 object-contain" />
                <span className="text-2xl font-bold text-gray-800 tracking-tight">{settings?.siteName || 'MICACO'}</span>
              </>
            ) : (
              <>
                <div className="bg-primary/10 p-2 rounded-lg">
                  <Sprout className="h-8 w-8 text-primary" />
                </div>
                <span className="ml-3 text-2xl font-bold text-gray-800 tracking-tight">{settings?.siteName || 'MICACO'}</span>
              </>
            )}
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            <button onClick={() => handleNavClick('home')} className="text-gray-600 hover:text-primary font-medium transition-colors">Home</button>
            <button onClick={() => handleNavClick('about')} className="text-gray-600 hover:text-primary font-medium transition-colors">About</button>
            <button onClick={() => handleNavClick('contact')} className="text-gray-600 hover:text-primary font-medium transition-colors">Contact</button>
            <div className="h-6 w-px bg-gray-300 mx-2"></div>
            <button onClick={() => handleNavClick('login')} className="text-primary font-semibold hover:text-green-700">Login</button>
            <button 
              onClick={() => handleNavClick('register')}
              className="bg-primary text-white px-5 py-2.5 rounded-lg font-medium hover:bg-green-700 shadow-lg shadow-green-200 transition-all transform hover:-translate-y-0.5"
            >
              Register
            </button>
          </div>

          <div className="md:hidden">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-500 hover:text-gray-700 p-2 rounded-md focus:outline-none"
            >
              {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 py-4 px-4 space-y-3 shadow-lg absolute w-full left-0 animate-in slide-in-from-top-2">
            <button onClick={() => handleNavClick('home')} className="block w-full text-left px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg font-medium">Home</button>
            <button onClick={() => handleNavClick('about')} className="block w-full text-left px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg font-medium">About</button>
            <button onClick={() => handleNavClick('contact')} className="block w-full text-left px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg font-medium">Contact</button>
            <div className="h-px bg-gray-100 my-2"></div>
            <button onClick={() => handleNavClick('login')} className="block w-full text-left px-4 py-3 text-primary font-bold hover:bg-green-50 rounded-lg">Login</button>
            <button onClick={() => handleNavClick('register')} className="block w-full text-left px-4 py-3 bg-primary text-white rounded-lg font-bold shadow-md hover:bg-green-700">Register</button>
        </div>
      )}
    </nav>
  );
};