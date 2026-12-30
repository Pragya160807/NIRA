import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Compass, Map as MapIcon, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { findNearestLocation, INDIA_LOCATIONS } from '../data/indiaLocations';

export const LocationModal: React.FC = () => {
  const {
    t,
    language,
    isLocationModalOpen,
    closeLocationModal,
    selected,
    setSelectedLocation,
    navigate,
  } = useApp();

  const [query, setQuery] = useState('');
  const [draftLocId, setDraftLocId] = useState(selected.locationId);
  const [draftBlockId, setDraftBlockId] = useState(selected.blockId ?? '');
  const [draftVillageId, setDraftVillageId] = useState(selected.villageId ?? '');
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [detecting, setDetecting] = useState(false);

  const states = useMemo(() => {
    const map = new Map<string, { en: string; hi: string; code: string }>();
    INDIA_LOCATIONS.forEach((loc) => {
      if (!map.has(loc.stateCode)) {
        map.set(loc.stateCode, { ...loc.state, code: loc.stateCode });
      }
    });
    return Array.from(map.values());
  }, []);

  const currentDraftLoc =
    INDIA_LOCATIONS.find((l) => l.id === draftLocId) ?? INDIA_LOCATIONS[0];

  const [draftStateCode, setDraftStateCode] = useState(currentDraftLoc.stateCode);

  useEffect(() => {
    if (isLocationModalOpen) {
      const loc = INDIA_LOCATIONS.find((l) => l.id === selected.locationId) ?? INDIA_LOCATIONS[0];
      setDraftStateCode(loc.stateCode);
      setDraftLocId(loc.id);
      setDraftBlockId(selected.blockId ?? '');
      setDraftVillageId(selected.villageId ?? '');
      setQuery('');
      setGeoMessage(null);
    }
  }, [isLocationModalOpen, selected]);

  const districtsInState = useMemo(
    () => INDIA_LOCATIONS.filter((l) => l.stateCode === draftStateCode),
    [draftStateCode]
  );

  const activeBlock = currentDraftLoc.blocks.find((b) => b.id === draftBlockId);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{
      label: string;
      sub: string;
      locId: string;
      blockId?: string;
      villageId?: string;
      stateCode: string;
    }> = [];
    for (const loc of INDIA_LOCATIONS) {
      if (
        loc.district.en.toLowerCase().includes(q) ||
        loc.district.hi.toLowerCase().includes(q) ||
        loc.state.en.toLowerCase().includes(q) ||
        loc.state.hi.toLowerCase().includes(q) ||
        (loc.jalBoardMetrics &&
          ('jal board'.includes(q) ||
            'djb'.includes(q) ||
            loc.jalBoardMetrics.zoneLabel.en.toLowerCase().includes(q) ||
            loc.jalBoardMetrics.zoneLabel.hi.toLowerCase().includes(q)))
      ) {
        results.push({
          label: `${loc.district[language]}`,
          sub: `${loc.state[language]} · ${loc.agroClimaticZone[language]}`,
          locId: loc.id,
          stateCode: loc.stateCode,
        });
      }
      for (const blk of loc.blocks) {
        if (blk.name.en.toLowerCase().includes(q) || blk.name.hi.toLowerCase().includes(q)) {
          results.push({
            label: `${blk.name[language]} (${loc.district[language]})`,
            sub: `${loc.state[language]}`,
            locId: loc.id,
            blockId: blk.id,
            stateCode: loc.stateCode,
          });
        }
        for (const vil of blk.villages) {
          if (vil.name.en.toLowerCase().includes(q) || vil.name.hi.toLowerCase().includes(q)) {
            results.push({
              label: `${vil.name[language]}`,
              sub: `${blk.name[language]}, ${loc.district[language]}, ${loc.state[language]}`,
              locId: loc.id,
              blockId: blk.id,
              villageId: vil.id,
              stateCode: loc.stateCode,
            });
          }
        }
      }
    }
    return results.slice(0, 8);
  }, [query, language]);

  if (!isLocationModalOpen) return null;

  const handleStateChange = (code: string) => {
    setDraftStateCode(code);
    const first = INDIA_LOCATIONS.find((l) => l.stateCode === code);
    if (first) {
      setDraftLocId(first.id);
      setDraftBlockId('');
      setDraftVillageId('');
    }
  };

  const handleDistrictChange = (locId: string) => {
    setDraftLocId(locId);
    setDraftBlockId('');
    setDraftVillageId('');
  };

  const handleGeoDetect = () => {
    if (!navigator.geolocation) {
      setGeoMessage(t.locationModal.geoError);
      return;
    }
    setDetecting(true);
    setGeoMessage(t.locationModal.detecting);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { location: nearest, distanceKm } = findNearestLocation(
          pos.coords.latitude,
          pos.coords.longitude
        );
        setDraftStateCode(nearest.stateCode);
        setDraftLocId(nearest.id);
        setDraftBlockId('');
        setDraftVillageId('');
        setGeoMessage(
          `${t.locationModal.nearestDetected}: ${nearest.district[language]}, ${nearest.state[language]} (~${distanceKm} km)`
        );
        setDetecting(false);
      },
      () => {
        setGeoMessage(t.locationModal.geoError);
        setDetecting(false);
      },
      { timeout: 8000 }
    );
  };

  const handleAnalyse = () => {
    setSelectedLocation({
      locationId: draftLocId,
      blockId: draftBlockId || undefined,
      villageId: draftVillageId || undefined,
    });
    closeLocationModal();
    navigate('my-water');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#263F46]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="loc-modal-title"
    >
      <div className="w-full max-w-xl bg-[#F7FBFA] border border-[#C8DFDD] rounded-2xl shadow-xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 p-6 pb-4 border-b border-[#DCEFEB]">
          <div>
            <h2 id="loc-modal-title" className="font-display text-2xl font-semibold text-[#263F46]">
              {t.locationModal.title}
            </h2>
            <p className="text-sm text-[#4C6870] mt-1">{t.locationModal.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={closeLocationModal}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#4C6870] hover:bg-[#DCEFEB] hover:text-[#263F46] cursor-pointer"
            aria-label={t.actions.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Quick search */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#4C6870] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.locationModal.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#C8DFDD] rounded-lg text-[#263F46] placeholder:text-[#4C6870]/70 focus:border-[#287C91]"
            />
            {query.trim().length > 0 && (
              <div className="mt-2 border border-[#C8DFDD] rounded-lg bg-white max-h-48 overflow-y-auto divide-y divide-[#DCEFEB]">
                {searchResults.length === 0 ? (
                  <p className="p-3 text-xs text-[#4C6870]">{t.locationModal.noMatches}</p>
                ) : (
                  searchResults.map((res, idx) => (
                    <button
                      key={`${res.locId}-${res.blockId ?? ''}-${res.villageId ?? ''}-${idx}`}
                      type="button"
                      onClick={() => {
                        setDraftStateCode(res.stateCode);
                        setDraftLocId(res.locId);
                        setDraftBlockId(res.blockId ?? '');
                        setDraftVillageId(res.villageId ?? '');
                        setQuery('');
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-[#DCEFEB]/55 transition-colors cursor-pointer"
                    >
                      <div className="text-sm font-medium text-[#263F46]">{res.label}</div>
                      <div className="text-xs text-[#4C6870]">{res.sub}</div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Quick-pick Delhi Administrative Zones */}
          <div className="space-y-1.5">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#287C91]">
              {language === 'hi' ? 'दिल्ली ज़ोन (जल बोर्ड सहित)' : 'Delhi Zones (with Jal Board Metrics)'}
            </span>
            <div className="flex flex-wrap gap-2">
              {INDIA_LOCATIONS.filter((l) => l.stateCode === 'DL').map((dl) => {
                const active = draftLocId === dl.id;
                const shortName =
                  dl.id === 'dl-dwarka'
                    ? language === 'hi'
                      ? 'द्वारका'
                      : 'Dwarka'
                    : dl.district[language];
                return (
                  <button
                    key={dl.id}
                    type="button"
                    onClick={() => {
                      setDraftStateCode('DL');
                      setDraftLocId(dl.id);
                      setDraftBlockId('');
                      setDraftVillageId('');
                      setQuery('');
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#287C91] text-[#F7FBFA] border-[#263F46]'
                        : 'bg-white text-[#263F46] border-[#C8DFDD] hover:bg-[#DCEFEB]'
                    }`}
                  >
                    {shortName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cascading dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="block text-xs font-medium text-[#4C6870] mb-1.5">
                {t.locationModal.stateLabel}
              </span>
              <select
                value={draftStateCode}
                onChange={(e) => handleStateChange(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#C8DFDD] rounded-lg text-[#263F46]"
              >
                {states.map((st) => (
                  <option key={st.code} value={st.code}>
                    {st[language]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#4C6870] mb-1.5">
                {draftStateCode === 'DL'
                  ? language === 'hi'
                    ? 'प्रशासनिक ज़ोन'
                    : 'Administrative Zone'
                  : t.locationModal.districtLabel}
              </span>
              <select
                value={draftLocId}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#C8DFDD] rounded-lg text-[#263F46]"
              >
                {districtsInState.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.district[language]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#4C6870] mb-1.5">
                {draftStateCode === 'DL'
                  ? language === 'hi'
                    ? 'उप-क्षेत्र / बेल्ट'
                    : 'Sub-zone / Belt'
                  : t.locationModal.blockLabel}
              </span>
              <select
                value={draftBlockId}
                onChange={(e) => {
                  setDraftBlockId(e.target.value);
                  setDraftVillageId('');
                }}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#C8DFDD] rounded-lg text-[#263F46]"
              >
                <option value="">{t.locationModal.optionalAllBlocks}</option>
                {currentDraftLoc.blocks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name[language]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#4C6870] mb-1.5">
                {draftStateCode === 'DL'
                  ? language === 'hi'
                    ? 'कॉलोनी / वार्ड / गाँव'
                    : 'Locality / Ward / Village'
                  : t.locationModal.villageLabel}
              </span>
              <select
                value={draftVillageId}
                disabled={!activeBlock}
                onChange={(e) => setDraftVillageId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#C8DFDD] rounded-lg text-[#263F46] disabled:bg-[#DCEFEB]/40 disabled:text-[#4C6870]"
              >
                <option value="">{t.locationModal.optionalAllVillages}</option>
                {activeBlock?.villages.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name[language]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Geolocation & Pick on map */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleGeoDetect}
              disabled={detecting}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#C8DFDD] bg-[#DCEFEB]/50 text-[#263F46] hover:bg-[#DCEFEB] transition-colors cursor-pointer disabled:opacity-60"
            >
              <Compass className="w-3.5 h-3.5 text-[#287C91]" />
              <span>{t.actions.useCurrentLocation}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                closeLocationModal();
                navigate('map');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#C8DFDD] bg-white text-[#263F46] hover:bg-[#DCEFEB]/40 transition-colors cursor-pointer"
            >
              <MapIcon className="w-3.5 h-3.5 text-[#287C91]" />
              <span>{t.actions.pickOnMap}</span>
            </button>
          </div>

          {geoMessage && <p className="text-xs text-[#287C91]">{geoMessage}</p>}

          <div className="pt-3 border-t border-[#DCEFEB] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={closeLocationModal}
              className="px-4 py-2.5 text-sm font-medium text-[#4C6870] hover:text-[#263F46] cursor-pointer"
            >
              {t.actions.close}
            </button>
            <button
              type="button"
              onClick={handleAnalyse}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#287C91] hover:bg-[#1F6273] text-[#F7FBFA] transition-colors cursor-pointer"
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
