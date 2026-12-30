import React, { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INDIA_LOCATIONS } from '../data/indiaLocations';
import { formatGeologyLabel, formatStressLabel } from '../engine/waterAnalysis';
import { IndiaMap, MapLayerKey } from '../components/IndiaMap';

export const MapPage: React.FC = () => {
  const { t, language, location, setSelectedLocation, navigate } = useApp();

  const [layers, setLayers] = useState<Record<MapLayerKey, boolean>>({
    rainfall: true,
    groundwater: false,
    stress: true,
    rivers: true,
    dams: true,
    agri: false,
  });

  const [search, setSearch] = useState('');
  const [focusTick, setFocusTick] = useState(0);
  const [resetTick, setResetTick] = useState(0);

  const toggleLayer = (key: MapLayerKey) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredDistricts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return INDIA_LOCATIONS;
    return INDIA_LOCATIONS.filter(
      (loc) =>
        loc.district.en.toLowerCase().includes(q) ||
        loc.district.hi.toLowerCase().includes(q) ||
        loc.state.en.toLowerCase().includes(q) ||
        loc.state.hi.toLowerCase().includes(q)
    );
  }, [search]);

  const layerItems: Array<{ key: MapLayerKey; label: string; swatch: string }> = [
    { key: 'rainfall', label: t.mapPage.layers.rainfall, swatch: '#287C91' },
    { key: 'groundwater', label: t.mapPage.layers.groundwater, swatch: '#6F996B' },
    { key: 'stress', label: t.mapPage.layers.stress, swatch: '#C2744E' },
    { key: 'rivers', label: t.mapPage.layers.rivers, swatch: '#5A9BB5' },
    { key: 'dams', label: t.mapPage.layers.dams, swatch: '#1F6273' },
    { key: 'agri', label: t.mapPage.layers.agri, swatch: '#9DBB9A' },
  ];

  const handleSelectAndFocus = (locId: string) => {
    setSelectedLocation({ locationId: locId });
    setFocusTick((n) => n + 1);
  };

  const handleAnalyseFromMap = (locId: string) => {
    setSelectedLocation({ locationId: locId });
    navigate('my-water');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar: Layers + Legend + Quick Search */}
        <aside className="lg:col-span-4 space-y-4 order-2 lg:order-1">
          {/* Layer Toggles */}
          <div className="sketch-card p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#263F46]">
                {t.mapPage.layersTitle}
              </h2>
              <button
                type="button"
                onClick={() => setResetTick((n) => n + 1)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold sketch-btn-secondary cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#287C91]" />
                <span>{t.mapPage.resetIndia}</span>
              </button>
            </div>
            <div className="space-y-2">
              {layerItems.map((item) => {
                const active = layers[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleLayer(item.key)}
                    aria-pressed={active}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#DCEFEB]/80 text-[#263F46] font-medium'
                        : 'bg-[#F7FBFA] text-[#4C6870] hover:bg-[#DCEFEB]/40'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-left">
                      <span
                        className="w-3 h-3 rounded-sm shrink-0"
                        style={{
                          backgroundColor: active ? item.swatch : 'transparent',
                          border: `1.5px solid ${item.swatch}`,
                        }}
                      />
                      <span>{item.label}</span>
                    </span>
                    <span className="text-xs text-[#4C6870]">
                      {active ? (language === 'hi' ? 'चालू' : 'On') : language === 'hi' ? 'बंद' : 'Off'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dynamic Heatmap Legend */}
          <div className="sketch-card-soft p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-[#263F46]">
              {t.mapPage.legendTitle}
            </h2>
            <div className="space-y-2.5 text-xs text-[#4C6870]">
              {layers.rainfall && (
                <div className="space-y-1">
                  <div className="h-2 w-full rounded-full bg-gradient-to-r from-[#A8C9E2] via-[#287C91] to-[#144B59]" />
                  <div className="flex justify-between text-[11px]">
                    <span>{language === 'hi' ? 'कम वर्षा' : 'Low rain'}</span>
                    <span>{language === 'hi' ? 'अधिक वर्षा (mm)' : 'High rain (mm)'}</span>
                  </div>
                </div>
              )}
              {layers.stress && (
                <div className="space-y-1">
                  <div className="h-2 w-full rounded-full bg-gradient-to-r from-[#9DBB9A] via-[#E9B982] to-[#B5482E]" />
                  <div className="flex justify-between text-[11px]">
                    <span>{language === 'hi' ? 'कम दबाव' : 'Low stress'}</span>
                    <span>{language === 'hi' ? 'अधिक दबाव' : 'High stress'}</span>
                  </div>
                </div>
              )}
              {layers.groundwater && (
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-full bg-[#4E724C]" />
                    <span className="w-3 h-3 rounded-full bg-[#287C91]" />
                    <span className="w-3 h-3 rounded-full bg-[#C67F36]" />
                  </span>
                  <span>
                    {language === 'hi'
                      ? 'सुरक्षित / अर्ध-गंभीर / गंभीर'
                      : 'Safe / Semi-critical / Critical'}
                  </span>
                </div>
              )}
              {layers.rivers && (
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-[#287C91] bg-[#F7FBFA] shrink-0" />
                  <span>{t.mapPage.layers.rivers}</span>
                </div>
              )}
              {layers.dams && (
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rotate-45 bg-[#287C91] shrink-0" />
                  <span>{t.mapPage.layers.dams}</span>
                </div>
              )}
              {layers.agri && (
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#4E724C]/70 shrink-0" />
                  <span>
                    {language === 'hi'
                      ? 'उच्च कृषि सिंचाई हिस्सा (%)'
                      : 'Higher agricultural demand share (%)'}
                  </span>
                </div>
              )}
              {!Object.values(layers).some(Boolean) && (
                <p>
                  {language === 'hi'
                    ? 'कोई परत सक्रिय नहीं है।'
                    : 'Turn on any layer above to display overlays.'}
                </p>
              )}
            </div>
          </div>

          {/* Search & Quick Jump */}
          <div className="sketch-card-soft p-5 space-y-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#4C6870] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.locationModal.searchPlaceholder}
                className="w-full pl-9 pr-3 py-2 text-xs text-[#263F46] sketch-input"
              />
            </div>
            <div className="max-h-52 overflow-y-auto divide-y divide-[#DCEFEB]">
              {filteredDistricts.map((d) => {
                const active = d.id === location.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => handleSelectAndFocus(d.id)}
                    className={`w-full text-left py-2.5 px-2 flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#DCEFEB]/70 font-semibold text-[#263F46]'
                        : 'text-[#4C6870] hover:bg-[#F7FBFA]'
                    }`}
                  >
                    <span className="truncate">
                      {d.district[language]}, {d.state[language]}
                    </span>
                    <span className="tabular-nums shrink-0">{d.rainfall.normalAnnualMm} mm</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Main Google Map + Selected Area Strip */}
        <div className="lg:col-span-8 space-y-4 order-1 lg:order-2">
          <div className="sketch-card p-2">
            <IndiaMap
              language={language}
              selectedLocationId={location.id}
              activeLayers={layers}
              onSelectLocation={(id) => setSelectedLocation({ locationId: id })}
              onAnalyseLocation={handleAnalyseFromMap}
              focusSelected={focusTick}
              resetTrigger={resetTick}
              heightClass="h-[480px] sm:h-[600px]"
            />
          </div>

          {/* Selected area summary strip */}
          <div className="sketch-card-aqua p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#4C6870]">
                <span>{t.mapPage.selectedAreaTitle}</span>
                <span aria-hidden="true">·</span>
                <span>{location.agroClimaticZone[language]}</span>
              </div>
              <h3 className="font-display text-xl font-bold text-[#263F46]">
                {location.district[language]}, {location.state[language]}
              </h3>
              <p className="text-xs text-[#4C6870] flex flex-wrap items-center gap-x-2.5 gap-y-1 tabular-nums">
                <span>
                  {t.myWater.normalAnnual}:{' '}
                  <strong className="text-[#263F46]">{location.rainfall.normalAnnualMm} mm</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.myWater.stressLevel}:{' '}
                  <strong className="text-[#263F46]">
                    {formatStressLabel(location.groundwater.stressCategory)[language]}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>{formatGeologyLabel(location.geology)[language]}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('my-water')}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 sketch-btn-primary text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.actions.analyseArea}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
