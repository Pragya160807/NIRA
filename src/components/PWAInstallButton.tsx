import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { language } = useApp();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center gap-2 rounded-lg bg-[#287C91] hover:bg-[#1F6273] text-[#F7FBFA] px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${className}`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{language === 'hi' ? 'ऐप इंस्टॉल करें' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-2 rounded-lg border border-[#C8DFDD] bg-white hover:bg-[#DCEFEB]/60 text-[#263F46] px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${className}`}
        >
          <Share className="w-3.5 h-3.5 text-[#287C91] shrink-0" />
          <span>{language === 'hi' ? 'होम स्क्रीन पर जोड़ें' : 'Add to Home Screen'}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#263F46]/40 p-4 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-2xl bg-[#F7FBFA] border border-[#C8DFDD] p-6 shadow-xl space-y-4">
              <div className="flex items-start justify-between gap-3">
                <h3 id="ios-install-title" className="font-display text-lg font-semibold text-[#263F46]">
                  {language === 'hi'
                    ? 'iPhone / iPad पर इंस्टॉल करें'
                    : 'Install on iPhone / iPad'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#4C6870] hover:bg-[#DCEFEB] cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="text-sm text-[#4C6870] leading-relaxed space-y-2 list-decimal pl-5">
                <li>
                  {language === 'hi' ? (
                    <>
                      Safari टूलबार में <strong className="text-[#263F46]">Share</strong> बटन दबाएँ।
                    </>
                  ) : (
                    <>
                      Tap the <strong className="text-[#263F46]">Share</strong> button in Safari.
                    </>
                  )}
                </li>
                <li>
                  {language === 'hi' ? (
                    <>
                      नीचे स्क्रॉल करके <strong className="text-[#263F46]">Add to Home Screen</strong> चुनें।
                    </>
                  ) : (
                    <>
                      Scroll down and tap <strong className="text-[#263F46]">Add to Home Screen</strong>.
                    </>
                  )}
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-lg bg-[#287C91] hover:bg-[#1F6273] py-2.5 text-sm font-medium text-[#F7FBFA] cursor-pointer"
              >
                {language === 'hi' ? 'समझ गया' : 'Close'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
