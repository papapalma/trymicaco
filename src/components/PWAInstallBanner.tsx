import React, { useState, useEffect } from 'react';
import { canInstallPWA, promptPWAInstall, isPWAInstalled } from '../utils/pwa';
import { Download, Check } from 'lucide-react';

export const PWAInstallBanner: React.FC = () => {
  const [showBanner, setShowBanner] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if PWA is already installed
    if (isPWAInstalled()) {
      setIsInstalled(true);
      setShowBanner(false);
      return;
    }

    // Check every second if install prompt is available
    const interval = setInterval(() => {
      if (canInstallPWA()) {
        setShowBanner(true);
        clearInterval(interval);
      }
    }, 1000);

    // Clear interval after 10 seconds
    setTimeout(() => clearInterval(interval), 10000);

    return () => clearInterval(interval);
  }, []);

  const handleInstall = async () => {
    const installed = await promptPWAInstall();
    if (installed) {
      setShowBanner(false);
      setIsInstalled(true);
    }
  };

  const handleDismiss = () => {
    setShowBanner(false);
  };

  if (isInstalled) {
    return (
      <div className="fixed bottom-4 left-4 bg-green-50 border border-green-200 rounded-lg px-4 py-3 shadow-lg flex items-center gap-3 max-w-sm z-[9998]">
        <div className="flex-shrink-0 text-green-600">
          <Check size={24} />
        </div>
        <div className="text-sm text-green-800">
          <strong className="font-semibold">App Installed!</strong>
          <p className="text-xs mt-1">MICACO is now available on your device</p>
        </div>
      </div>
    );
  }

  if (!showBanner) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 bg-white border border-gray-200 rounded-lg px-4 py-3 shadow-lg max-w-sm z-[9998]">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 text-green-600">
          <Download size={24} />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 text-sm">Install MICACO App</h3>
          <p className="text-xs text-gray-600 mt-1">
            Install our app for quick access and offline support
          </p>
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleInstall}
              className="text-xs bg-green-600 text-white px-3 py-1.5 rounded-md hover:bg-green-700 transition-colors font-medium"
            >
              Install
            </button>
            <button
              onClick={handleDismiss}
              className="text-xs text-gray-600 px-3 py-1.5 rounded-md hover:bg-gray-100 transition-colors"
            >
              Not now
            </button>
          </div>
        </div>
        <button
          onClick={handleDismiss}
          className="flex-shrink-0 text-gray-400 hover:text-gray-600"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
      </div>
    </div>
  );
};
