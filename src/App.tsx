import React, { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { OfflineBanner } from './components/OfflineBanner';
import { Footer } from './components/Footer';
import { LocationModal } from './components/LocationSelector';
import { ActiveVoiceBar } from './components/VoiceControls';
import { HomePage } from './pages/HomePage';
import { MyWaterPage } from './pages/MyWaterPage';
import { MapPage } from './pages/MapPage';
import { UnderstandPage } from './pages/UnderstandPage';
import { MySolutionsPage } from './pages/MySolutionsPage';
import { MyProgressPage } from './pages/MyProgressPage';

const AppShell: React.FC = () => {
  const { route, language } = useApp();
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FBFA] text-[#263F46]">
      <Header />
      <OfflineBanner />
      {mapsQuotaExceeded && (
        <div
          role="alert"
          className="bg-[#FFF4E5] border-b border-[#E9B982] text-[#263F46] px-4 py-2 text-xs"
        >
          <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-3.5 h-3.5 text-[#9A5F24] shrink-0" />
              <span className="truncate sm:whitespace-normal">
                {language === 'hi'
                  ? 'Google Maps दैनिक सीमा पूरी हो गई है या कुंजी अस्वीकृत हुई है।'
                  : 'Google Maps quota limit reached or key rejected.'}{' '}
                <a
                  href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#287C91] underline font-medium"
                >
                  {language === 'hi' ? 'अपनी कुंजी जोड़ने की जानकारी' : 'Learn how to add your own key'}
                </a>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMapsQuotaExceeded(false)}
              className="p-1 text-[#4C6870] hover:text-[#263F46] shrink-0 cursor-pointer"
              aria-label="Dismiss notice"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
      <main className="flex-1">
        {route === 'home' && <HomePage />}
        {route === 'my-water' && <MyWaterPage />}
        {route === 'map' && <MapPage />}
        {route === 'understand' && <UnderstandPage />}
        {route === 'solutions' && <MySolutionsPage />}
        {route === 'progress' && <MyProgressPage />}
      </main>
      <Footer />
      <LocationModal />
      <ActiveVoiceBar />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
