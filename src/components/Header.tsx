import React, { useEffect, useState } from 'react';
import { ArrowLeft, Globe, MapPin, Menu, Wifi, WifiOff, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageRoute } from '../types/water';
import { listCachedProfiles } from '../utils/offlineCache';
import { NiraMark } from './SketchMotifs';
import { PWAInstallButton } from './PWAInstallButton';

export const Header: React.FC = () => {
  const {
    t,
    route,
    navigate,
    goBack,
    canGoBack,
    language,
    setLanguage,
    location,
    openLocationModal,
    isOffline,
    offlineModeOverride,
    isNetworkOnline,
    toggleOfflineMode,
  } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cachedCount, setCachedCount] = useState(0);

  const navItems: Array<{ route: PageRoute; label: string }> = [
    { route: 'home', label: t.nav.home },
    { route: 'my-water', label: t.nav.myWater },
    { route: 'map', label: t.nav.map },
    { route: 'understand', label: t.nav.understand },
    { route: 'solutions', label: t.nav.solutions },
    { route: 'progress', label: t.nav.progress },
  ];

  useEffect(() => {
    if (drawerOpen) {
      setCachedCount(listCachedProfiles().length);
      document.body.style.overflow = 'hidden';
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setDrawerOpen(false);
      };
      window.addEventListener('keydown', onKeyDown);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', onKeyDown);
      };
    }
    document.body.style.overflow = '';
  }, [drawerOpen]);

  const handleNav = (next: PageRoute) => {
    navigate(next);
    setDrawerOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#F7FBFA]/95 backdrop-blur-xs border-b-[2px] border-[#263F46]/85">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Always-visible go back arrow + cartoony all-caps NIRA wordmark */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={goBack}
              disabled={!canGoBack}
              className={`inline-flex items-center justify-center w-9 h-9 sketch-btn-secondary text-[#263F46] shrink-0 ${
                canGoBack ? 'cursor-pointer' : 'opacity-50 cursor-default'
              }`}
              aria-label={language === 'hi' ? 'पिछले पृष्ठ पर वापस जाएँ' : 'Go back to previous page'}
              title={
                canGoBack
                  ? language === 'hi'
                    ? 'वापस जाएँ'
                    : 'Go back'
                  : language === 'hi'
                    ? 'आप मुख्य पृष्ठ पर हैं'
                    : 'You are on the home page'
              }
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={2.6} />
            </button>

            <button
              type="button"
              onClick={() => handleNav('home')}
              className="flex items-center gap-2 hover:scale-[1.03] transition-transform whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="NIRA Home"
            >
              <NiraMark className="w-10 h-10 shrink-0" />
              <span className="nira-wordmark text-[26px] leading-none">NIRA</span>
            </button>
          </div>

          {/* Center: Clean flow navigation (Map uses the globe icon shortcut) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 xl:gap-8 text-sm text-[#4C6870]"
          >
            {navItems
              .filter((item) => item.route !== 'map')
              .map((item) => {
                const active = route === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleNav(item.route)}
                    className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'text-[#263F46] font-bold'
                        : 'text-[#4C6870] hover:text-[#287C91] font-medium'
                    }`}
                  >
                    {item.label}
                    {active && (
                      <svg
                        viewBox="0 0 60 8"
                        fill="none"
                        aria-hidden="true"
                        className="absolute left-0 right-0 -bottom-2 w-full h-2 text-[#287C91]"
                        preserveAspectRatio="none"
                      >
                        <path
                          d="M1 5 C14 1, 28 7, 42 3 C50 1, 55 5, 59 4"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                  </button>
                );
              })}
          </nav>

          {/* Right: Globe/Map shortcut + Three-dash menu drawer button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('map')}
              className={`inline-flex items-center justify-center w-10 h-10 cursor-pointer ${
                route === 'map' ? 'sketch-btn-primary' : 'sketch-btn-secondary text-[#287C91]'
              }`}
              aria-label={t.nav.map}
              title={t.nav.map}
            >
              <Globe className="w-5 h-5" strokeWidth={1.9} />
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center justify-center w-10 h-10 sketch-btn-secondary cursor-pointer"
              aria-label={language === 'hi' ? 'मेनू खोलें' : 'Open menu'}
              aria-expanded={drawerOpen}
              aria-controls="nira-side-drawer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out scrollable side drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={language === 'hi' ? 'NIRA मेनू' : 'NIRA Menu'}
        >
          <div
            className="fixed inset-0 bg-[#263F46]/35 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />

          <aside
            id="nira-side-drawer"
            className="relative z-10 w-[86vw] max-w-[340px] h-full bg-[#F7FBFA] border-l-[2px] border-[#263F46] shadow-[-6px_0_0_rgba(200,223,221,0.9)] flex flex-col"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-5 h-16 border-b-[1.8px] border-dashed border-[#9DBB9A] shrink-0">
              <div className="flex items-center gap-2">
                <NiraMark className="w-7 h-7 shrink-0" />
                <span className="nira-wordmark text-xl leading-none">NIRA</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 sketch-btn-secondary cursor-pointer"
                aria-label={language === 'hi' ? 'मेनू बंद करें' : 'Close menu'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
              {/* Navigation */}
              <section className="space-y-1.5">
                <h2 className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#4C6870]">
                  {language === 'hi' ? 'नेविगेशन' : 'Navigate'}
                </h2>
                <nav className="flex flex-col gap-1.5" aria-label="Side navigation">
                  {navItems.map((item) => {
                    const active = route === item.route;
                    return (
                      <button
                        key={item.route}
                        type="button"
                        onClick={() => handleNav(item.route)}
                        className={`text-left px-3 py-2.5 text-sm cursor-pointer transition-colors ${
                          active
                            ? 'sketch-card-aqua font-bold text-[#263F46]'
                            : 'rounded-xl text-[#4C6870] hover:bg-[#DCEFEB]/60 hover:text-[#263F46] font-medium'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </nav>
              </section>

              <hr className="sketch-divider" />

              {/* Location Selector inside Drawer */}
              <section className="space-y-2.5">
                <h2 className="px-1 text-[11px] font-bold uppercase tracking-wider text-[#4C6870]">
                  {language === 'hi' ? 'चयनित स्थान' : 'Location'}
                </h2>
                <div className="sketch-card-soft p-3.5 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#287C91] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#263F46] truncate">
                        {location.district[language]}
                      </div>
                      <div className="text-xs text-[#4C6870] truncate">
                        {location.state[language]}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      openLocationModal();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 sketch-btn-primary text-xs font-semibold cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{t.actions.changeLocation}</span>
                  </button>
                </div>
              </section>

              {/* Language Switcher inside Drawer */}
              <section className="space-y-2.5">
                <h2 className="px-1 text-[11px] font-bold uppercase tracking-wider text-[#4C6870]">
                  {language === 'hi' ? 'भाषा' : 'Language'}
                </h2>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`py-2 px-3 text-xs font-semibold cursor-pointer ${
                      language === 'en' ? 'sketch-btn-primary' : 'sketch-btn-secondary'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('hi')}
                    className={`py-2 px-3 text-xs font-semibold cursor-pointer ${
                      language === 'hi' ? 'sketch-btn-primary' : 'sketch-btn-secondary'
                    }`}
                  >
                    हिंदी
                  </button>
                </div>
              </section>

              {/* Offline Mode Toggle inside Drawer */}
              <section className="space-y-2.5">
                <h2 className="px-1 text-[11px] font-bold uppercase tracking-wider text-[#4C6870]">
                  {language === 'hi' ? 'ऑफ़लाइन मोड' : 'Offline Mode'}
                </h2>
                <div className="sketch-card-soft p-3.5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      {isOffline ? (
                        <WifiOff className="w-4 h-4 text-[#9A5F24] shrink-0 mt-0.5" />
                      ) : (
                        <Wifi className="w-4 h-4 text-[#4E724C] shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-[#263F46]">
                          {isOffline
                            ? language === 'hi'
                              ? 'ऑफ़लाइन सक्रिय'
                              : 'Offline active'
                            : language === 'hi'
                              ? 'ऑनलाइन'
                              : 'Online'}
                        </div>
                        <p className="text-[11px] text-[#4C6870] leading-relaxed">
                          {!isNetworkOnline
                            ? language === 'hi'
                              ? 'नेटवर्क उपलब्ध नहीं — सहेजे गए गाइड खुले हैं।'
                              : 'No network — using saved guides and profiles.'
                            : offlineModeOverride
                              ? language === 'hi'
                                ? 'कैश्ड संस्करण दिखाया जा रहा है।'
                                : 'Using cached water profiles and guides.'
                              : language === 'hi'
                                ? 'कम नेटवर्क में भी प्रोफ़ाइल देखने के लिए चालू करें।'
                                : 'Switch on to read saved guides offline.'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={offlineModeOverride}
                      aria-label={language === 'hi' ? 'ऑफ़लाइन मोड बदलें' : 'Toggle offline mode'}
                      onClick={toggleOfflineMode}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-[1.6px] border-[#263F46] transition-colors cursor-pointer ${
                        offlineModeOverride ? 'bg-[#E9B982]' : 'bg-[#DCEFEB]'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white border border-[#263F46] transition-transform ${
                          offlineModeOverride ? 'translate-x-5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="pt-2 border-t border-dashed border-[#C8DFDD] text-[11px] text-[#4C6870] tabular-nums">
                    {language === 'hi'
                      ? `${cachedCount} क्षेत्र ऑफ़लाइन कैश में सहेजे गए`
                      : `${cachedCount} region${cachedCount === 1 ? '' : 's'} cached for offline use`}
                  </div>
                </div>
              </section>

              <div className="pt-1">
                <PWAInstallButton className="w-full justify-center py-2.5 text-xs" />
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
