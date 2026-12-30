import React from 'react';
import { useApp } from '../context/AppContext';
import { NiraMark, SwimmingFishLane } from './SketchMotifs';
import { PWAInstallButton } from './PWAInstallButton';

export const Footer: React.FC = () => {
  const { t, navigate } = useApp();

  return (
    <footer className="mt-16 bg-[#EDF6F4]">
      <SwimmingFishLane className="-mb-1 bg-[#F7FBFA]" />
      <div className="border-t-[2px] border-[#263F46]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 pb-6 border-b-[1.6px] border-dashed border-[#9DBB9A]">
            <div className="space-y-2.5 max-w-md">
              <div className="flex items-center gap-2">
                <NiraMark className="w-7 h-7" />
                <span className="nira-wordmark text-xl leading-none">NIRA</span>
              </div>
              <p className="text-sm text-[#4C6870] leading-relaxed">{t.motto}</p>
              <div className="pt-1">
                <PWAInstallButton />
              </div>
            </div>

            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-[#4C6870]"
            >
              <button type="button" onClick={() => navigate('my-water')} className="hover:text-[#287C91] cursor-pointer">
                {t.nav.myWater}
              </button>
              <button type="button" onClick={() => navigate('map')} className="hover:text-[#287C91] cursor-pointer">
                {t.nav.map}
              </button>
              <button type="button" onClick={() => navigate('understand')} className="hover:text-[#287C91] cursor-pointer">
                {t.nav.understand}
              </button>
              <button type="button" onClick={() => navigate('solutions')} className="hover:text-[#287C91] cursor-pointer">
                {t.nav.solutions}
              </button>
              <button type="button" onClick={() => navigate('progress')} className="hover:text-[#287C91] cursor-pointer">
                {t.nav.progress}
              </button>
            </nav>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#4C6870]">
            <span>{t.footer.rights}</span>
            <span className="font-hand text-base text-[#287C91]">{t.philosophy}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
