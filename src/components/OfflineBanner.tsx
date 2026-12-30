import React from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const OfflineBanner: React.FC = () => {
  const { language, isOffline, offlineModeOverride, isNetworkOnline, toggleOfflineMode } = useApp();

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-[#E9B982]/30 border-b border-[#E9B982]/70 text-[#263F46] px-4 py-2 text-xs"
    >
      <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-center">
        <span className="inline-flex items-center gap-2">
          <WifiOff className="w-3.5 h-3.5 text-[#9A5F24] shrink-0" />
          <span>
            {language === 'hi'
              ? 'ऑफ़लाइन मोड — सहेजे गए जल प्रोफ़ाइल, समाधान और गाइड उपलब्ध हैं।'
              : 'Offline mode — showing cached water profiles, saved solutions, and guides.'}
          </span>
        </span>
        {offlineModeOverride && isNetworkOnline && (
          <button
            type="button"
            onClick={toggleOfflineMode}
            className="inline-flex items-center gap-1 font-medium text-[#287C91] hover:text-[#1F6273] underline cursor-pointer"
          >
            <Wifi className="w-3 h-3" />
            <span>{language === 'hi' ? 'ऑनलाइन लौटें' : 'Go online'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
