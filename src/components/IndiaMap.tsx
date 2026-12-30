import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  useMap,
} from '@vis.gl/react-google-maps';
import { MapPin, WifiOff } from 'lucide-react';
import {
  ALL_SURFACE_MARKERS,
  findNearestLocation,
  INDIA_LOCATIONS,
} from '../data/indiaLocations';
import { formatStressLabel } from '../engine/waterAnalysis';
import { Language, SurfaceWaterBody } from '../types/water';
import { useApp } from '../context/AppContext';

export type MapLayerKey = 'rainfall' | 'groundwater' | 'stress' | 'rivers' | 'dams' | 'agri';

interface IndiaMapProps {
  language: Language;
  selectedLocationId: string;
  activeLayers: Record<MapLayerKey, boolean>;
  onSelectLocation: (locId: string) => void;
  onAnalyseLocation?: (locId: string) => void;
  focusSelected?: number;
  resetTrigger?: number;
  compact?: boolean;
  heightClass?: string;
}

const INDIA_CENTER = { lat: 22.4, lng: 79.2 };
const INDIA_ZOOM = 5;
const COMPACT_ZOOM = 4.4;
const GOOGLE_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';

interface ActiveInfo {
  kind: 'district' | 'surface';
  id: string;
  position: google.maps.LatLngLiteral;
  surface?: SurfaceWaterBody & { locationId: string };
}

/**
 * Imperative multi-ring radial heatmap renderer using google.maps.Circle.
 * Avoids WebGL context issues on low-end devices and deprecated HeatmapLayer.
 */
const HeatmapCircleLayers: React.FC<{
  activeLayers: Record<MapLayerKey, boolean>;
  focusSelected: number;
  resetTrigger: number;
  selectedLocationId: string;
  compact: boolean;
}> = ({ activeLayers, focusSelected, resetTrigger, selectedLocationId, compact }) => {
  const map = useMap();
  const circlesRef = useRef<google.maps.Circle[]>([]);

  const showRainfall = activeLayers.rainfall;
  const showGroundwater = activeLayers.groundwater;
  const showStress = activeLayers.stress;
  const showAgri = activeLayers.agri;

  // Manage smooth concentric radial heatmap overlays
  useEffect(() => {
    if (!map) return;

    // Clear previous circles
    circlesRef.current.forEach((circle) => circle.setMap(null));
    circlesRef.current = [];

    const addHeatStack = (
      center: google.maps.LatLngLiteral,
      maxRadiusMeters: number,
      outerColor: string,
      coreColor: string,
      baseOpacity: number
    ) => {
      const rings = [
        { scale: 1.0, fill: outerColor, opacity: baseOpacity * 0.22 },
        { scale: 0.72, fill: outerColor, opacity: baseOpacity * 0.34 },
        { scale: 0.48, fill: coreColor, opacity: baseOpacity * 0.48 },
        { scale: 0.26, fill: coreColor, opacity: baseOpacity * 0.62 },
      ];
      rings.forEach((ring) => {
        const circle = new google.maps.Circle({
          map,
          center,
          radius: maxRadiusMeters * ring.scale,
          strokeWeight: 0,
          fillColor: ring.fill,
          fillOpacity: ring.opacity,
          clickable: false,
          zIndex: 1,
        });
        circlesRef.current.push(circle);
      });
    };

    const radiusFactor = (stateCode: string) => (stateCode === 'DL' ? 0.08 : 1);

    if (showRainfall) {
      INDIA_LOCATIONS.forEach((loc) => {
        const mm = loc.rainfall.normalAnnualMm;
        const maxRadius = (210000 + Math.min(mm, 2400) * 95) * radiusFactor(loc.stateCode);
        const outer = mm >= 1400 ? '#287C91' : mm >= 850 ? '#6EA8C8' : '#A8C9E2';
        const core = mm >= 1800 ? '#144B59' : mm >= 1000 ? '#1F6273' : mm >= 700 ? '#287C91' : '#6EA8C8';
        const opacity = mm >= 1800 ? 0.52 : mm >= 1000 ? 0.46 : 0.38;
        addHeatStack({ lat: loc.lat, lng: loc.lng }, maxRadius, outer, core, opacity);
      });
    }

    if (showGroundwater) {
      INDIA_LOCATIONS.forEach((loc) => {
        const cat = loc.groundwater.stressCategory;
        const outer =
          cat === 'safe'
            ? '#9DBB9A'
            : cat === 'semi-critical'
              ? '#78B4C9'
              : cat === 'critical'
                ? '#E9B982'
                : '#D98A6C';
        const core =
          cat === 'safe'
            ? '#4E724C'
            : cat === 'semi-critical'
              ? '#287C91'
              : cat === 'critical'
                ? '#C67F36'
                : '#A94F35';
        addHeatStack(
          { lat: loc.lat, lng: loc.lng },
          240000 * radiusFactor(loc.stateCode),
          outer,
          core,
          0.48
        );
      });
    }

    if (showStress) {
      INDIA_LOCATIONS.forEach((loc) => {
        const stage = loc.groundwater.extractionStagePct;
        const outer =
          stage >= 120 ? '#E38B6F' : stage >= 85 ? '#E9B982' : stage >= 65 ? '#F0D2A2' : '#9DBB9A';
        const core =
          stage >= 120 ? '#B5482E' : stage >= 85 ? '#C77832' : stage >= 65 ? '#C9984F' : '#5F875B';
        const maxRadius = (175000 + Math.min(stage, 180) * 1050) * radiusFactor(loc.stateCode);
        addHeatStack(
          { lat: loc.lat, lng: loc.lng },
          maxRadius,
          outer,
          core,
          stage >= 85 ? 0.56 : 0.4
        );
      });
    }

    if (showAgri) {
      INDIA_LOCATIONS.forEach((loc) => {
        const share = loc.demand.agricultureSharePct;
        const maxRadius = (155000 + share * 1850) * radiusFactor(loc.stateCode);
        addHeatStack({ lat: loc.lat, lng: loc.lng }, maxRadius, '#9DBB9A', '#4E724C', 0.42);
      });
    }

    return () => {
      circlesRef.current.forEach((circle) => circle.setMap(null));
      circlesRef.current = [];
    };
  }, [map, showRainfall, showGroundwater, showStress, showAgri]);

  // Smooth pan to selected location (closer zoom for Delhi administrative zones)
  useEffect(() => {
    if (!map || !focusSelected) return;
    const target = INDIA_LOCATIONS.find((l) => l.id === selectedLocationId);
    if (target) {
      map.panTo({ lat: target.lat, lng: target.lng });
      map.setZoom(target.stateCode === 'DL' ? 11 : 8);
    }
  }, [map, focusSelected, selectedLocationId]);

  // Reset back to full India view
  useEffect(() => {
    if (!map || !resetTrigger) return;
    map.panTo(INDIA_CENTER);
    map.setZoom(compact ? COMPACT_ZOOM : INDIA_ZOOM);
  }, [map, resetTrigger, compact]);

  return null;
};

const OfflineMapFallback: React.FC<{
  language: Language;
  selectedLocationId: string;
  onSelectLocation: (locId: string) => void;
  onAnalyseLocation?: (locId: string) => void;
  heightClass: string;
  missingKey?: boolean;
}> = ({
  language,
  selectedLocationId,
  onSelectLocation,
  onAnalyseLocation,
  heightClass,
  missingKey,
}) => {
  return (
    <div
      className={`w-full ${heightClass} rounded-xl border border-[#C8DFDD] bg-[#DCEFEB]/35 p-5 sm:p-6 flex flex-col justify-between overflow-y-auto`}
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <WifiOff className="w-5 h-5 text-[#9A5F24] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-display text-lg font-semibold text-[#263F46]">
              {missingKey
                ? language === 'hi'
                  ? 'मानचित्र अभी कॉन्फ़िगर नहीं है'
                  : 'Interactive map is unavailable'
                : language === 'hi'
                  ? 'ऑफ़लाइन क्षेत्रीय निर्देशिका'
                  : 'Offline regional directory'}
            </h3>
            <p className="text-xs text-[#4C6870] leading-relaxed">
              {missingKey
                ? language === 'hi'
                  ? 'आप नीचे से किसी भी क्षेत्र को चुनकर जल प्रोफ़ाइल और गाइड देख सकते हैं।'
                  : 'Select any region below to open its water profile and guides.'
                : language === 'hi'
                  ? 'इंटरनेट जुड़ने पर लाइव Google मानचित्र फिर से लोड होगा। तब तक नीचे से क्षेत्र चुनें।'
                  : 'Live Google Maps will resume once you are online. Select any region below to view saved profiles and guides.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {INDIA_LOCATIONS.map((loc) => {
            const active = loc.id === selectedLocationId;
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => {
                  onSelectLocation(loc.id);
                  if (onAnalyseLocation && active) onAnalyseLocation(loc.id);
                }}
                className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white border-[#287C91] shadow-xs'
                    : 'bg-[#F7FBFA]/90 border-[#C8DFDD] hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#263F46]">
                    <MapPin className="w-3.5 h-3.5 text-[#287C91] shrink-0" />
                    {loc.district[language]}
                  </span>
                  <span className="text-xs font-mono text-[#287C91] tabular-nums">
                    {loc.rainfall.normalAnnualMm} mm
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-[#4C6870]">
                  <span>{loc.state[language]}</span>
                  <span>{formatStressLabel(loc.groundwater.stressCategory)[language]}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const IndiaMap: React.FC<IndiaMapProps> = ({
  language,
  selectedLocationId,
  activeLayers,
  onSelectLocation,
  onAnalyseLocation,
  focusSelected = 0,
  resetTrigger = 0,
  compact = false,
  heightClass = 'h-[560px]',
}) => {
  const { isOffline } = useApp();
  const [initialLang] = useState<Language>(language);
  const [activeInfo, setActiveInfo] = useState<ActiveInfo | null>(null);

  const riverMarkers = useMemo(
    () =>
      ALL_SURFACE_MARKERS.filter((m) => m.type === 'river' || m.type === 'lake' || m.type === 'pond'),
    []
  );
  const damMarkers = useMemo(
    () => ALL_SURFACE_MARKERS.filter((m) => m.type === 'dam' || m.type === 'reservoir'),
    []
  );

  // Close info window when switching back to compact or toggling layers off
  useEffect(() => {
    if (compact) setActiveInfo(null);
  }, [compact]);

  if (isOffline || !GOOGLE_MAPS_API_KEY) {
    return (
      <OfflineMapFallback
        language={language}
        selectedLocationId={selectedLocationId}
        onSelectLocation={onSelectLocation}
        onAnalyseLocation={onAnalyseLocation}
        heightClass={heightClass}
        missingKey={!GOOGLE_MAPS_API_KEY}
      />
    );
  }

  const activeDistrict =
    activeInfo?.kind === 'district'
      ? INDIA_LOCATIONS.find((l) => l.id === activeInfo.id) ?? null
      : null;

  return (
    <div
      className={`w-full ${heightClass} rounded-xl border border-[#C8DFDD] overflow-hidden relative z-0 bg-[#DCEFEB]/40`}
      aria-label={language === 'hi' ? 'भारत का जल मानचित्र' : 'India water map'}
    >
      <APIProvider apiKey={GOOGLE_MAPS_API_KEY} language={initialLang} region="IN">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          defaultCenter={INDIA_CENTER}
          defaultZoom={compact ? COMPACT_ZOOM : INDIA_ZOOM}
          minZoom={4}
          maxZoom={14}
          gestureHandling={compact ? 'cooperative' : 'greedy'}
          disableDefaultUI={compact}
          zoomControl={!compact}
          mapTypeControl={!compact}
          streetViewControl={false}
          fullscreenControl={!compact}
          className="w-full h-full"
          onClick={(ev) => {
            if (compact) return;
            const latLng = ev.detail.latLng;
            if (!latLng) return;
            const { location: nearest } = findNearestLocation(latLng.lat, latLng.lng);
            onSelectLocation(nearest.id);
            setActiveInfo(null);
          }}
        >
          <HeatmapCircleLayers
            activeLayers={activeLayers}
            focusSelected={focusSelected}
            resetTrigger={resetTrigger}
            selectedLocationId={selectedLocationId}
            compact={compact}
          />

          {/* Rivers, lakes, and ponds */}
          {activeLayers.rivers &&
            riverMarkers.map((m) => (
              <AdvancedMarker
                key={`surface-${m.id}`}
                position={{ lat: m.lat, lng: m.lng }}
                title={m.name[language]}
                zIndex={10}
                onClick={() => {
                  onSelectLocation(m.locationId);
                  if (!compact) {
                    setActiveInfo({
                      kind: 'surface',
                      id: m.id,
                      position: { lat: m.lat, lng: m.lng },
                      surface: m,
                    });
                  }
                }}
              >
                <div className="w-5 h-5 rounded-full bg-[#F7FBFA] border-[1.8px] border-[#287C91] flex items-center justify-center shadow-md cursor-pointer">
                  <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M2 8C4.5 5.5 6.5 10.5 9 8C11.5 5.5 13 8.5 14 7.5"
                      stroke="#287C91"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </AdvancedMarker>
            ))}

          {/* Reservoirs & dams */}
          {activeLayers.dams &&
            damMarkers.map((m) => (
              <AdvancedMarker
                key={`dam-${m.id}`}
                position={{ lat: m.lat, lng: m.lng }}
                title={m.name[language]}
                zIndex={12}
                onClick={() => {
                  onSelectLocation(m.locationId);
                  if (!compact) {
                    setActiveInfo({
                      kind: 'surface',
                      id: m.id,
                      position: { lat: m.lat, lng: m.lng },
                      surface: m,
                    });
                  }
                }}
              >
                <div className="w-4 h-4 rotate-45 rounded-[3px] bg-[#287C91] border-2 border-[#F7FBFA] shadow-md cursor-pointer" />
              </AdvancedMarker>
            ))}

          {/* District interactive anchor markers */}
          {INDIA_LOCATIONS.map((loc) => {
            const isSelected = loc.id === selectedLocationId;
            return (
              <AdvancedMarker
                key={loc.id}
                position={{ lat: loc.lat, lng: loc.lng }}
                title={`${loc.district[language]}, ${loc.state[language]}`}
                zIndex={isSelected ? 100 : 30}
                onClick={() => {
                  onSelectLocation(loc.id);
                  if (!compact) {
                    setActiveInfo({
                      kind: 'district',
                      id: loc.id,
                      position: { lat: loc.lat, lng: loc.lng },
                    });
                  }
                }}
              >
                <div
                  className={`rounded-full transition-transform cursor-pointer ${
                    isSelected
                      ? 'w-5 h-5 bg-[#287C91] border-[3px] border-[#F7FBFA] ring-2 ring-[#1F6273] shadow-lg scale-110'
                      : 'w-3.5 h-3.5 bg-[#F7FBFA] border-[2.4px] border-[#263F46] shadow-md hover:scale-125'
                  }`}
                />
              </AdvancedMarker>
            );
          })}

          {/* Clean InfoWindow popup */}
          {!compact && activeInfo && activeDistrict && (
            <InfoWindow
              position={activeInfo.position}
              onCloseClick={() => setActiveInfo(null)}
              pixelOffset={[0, -14]}
            >
              <div className="min-w-[210px] p-1 font-sans text-[#263F46]">
                <div className="text-[11px] text-[#4C6870] mb-0.5">
                  {activeDistrict.state[language]}
                </div>
                <div className="font-semibold text-sm text-[#263F46] mb-2">
                  {activeDistrict.district[language]}
                </div>
                <div className="text-xs text-[#4C6870] space-y-1">
                  <div>
                    {language === 'hi' ? 'सामान्य वर्षा' : 'Normal rain'}:{' '}
                    <strong className="text-[#263F46] tabular-nums">
                      {activeDistrict.rainfall.normalAnnualMm} mm
                    </strong>
                  </div>
                  <div>
                    {language === 'hi' ? 'भूजल स्थिति' : 'Groundwater'}:{' '}
                    <strong className="text-[#263F46]">
                      {formatStressLabel(activeDistrict.groundwater.stressCategory)[language]}
                    </strong>
                  </div>
                  <div>
                    {language === 'hi' ? 'कृषि माँग' : 'Agriculture'}:{' '}
                    <strong className="text-[#263F46] tabular-nums">
                      {activeDistrict.demand.agricultureSharePct}%
                    </strong>
                  </div>
                </div>
                {onAnalyseLocation && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveInfo(null);
                      onAnalyseLocation(activeDistrict.id);
                    }}
                    className="mt-3 w-full py-1.5 px-3 rounded-lg bg-[#287C91] hover:bg-[#1F6273] text-[#F7FBFA] text-xs font-medium transition-colors cursor-pointer"
                  >
                    {language === 'hi' ? 'विश्लेषण खोलें →' : 'Analyse this area →'}
                  </button>
                )}
              </div>
            </InfoWindow>
          )}

          {!compact && activeInfo && activeInfo.kind === 'surface' && activeInfo.surface && (
            <InfoWindow
              position={activeInfo.position}
              onCloseClick={() => setActiveInfo(null)}
              pixelOffset={[0, -12]}
            >
              <div className="min-w-[190px] p-1 font-sans text-[#263F46]">
                <div className="text-[11px] font-semibold text-[#287C91] mb-0.5 capitalize">
                  {activeInfo.surface.type === 'river'
                    ? language === 'hi'
                      ? 'नदी'
                      : 'River'
                    : activeInfo.surface.type === 'lake'
                      ? language === 'hi'
                        ? 'झील'
                        : 'Lake'
                      : activeInfo.surface.type === 'pond'
                        ? language === 'hi'
                          ? 'तालाब'
                          : 'Pond / Tank'
                        : activeInfo.surface.type === 'dam'
                          ? language === 'hi'
                            ? 'बाँध'
                            : 'Dam'
                          : language === 'hi'
                            ? 'जलाशय'
                            : 'Reservoir'}
                </div>
                <div className="font-semibold text-sm text-[#263F46] mb-1">
                  {activeInfo.surface.name[language]}
                </div>
                <div className="text-xs text-[#4C6870] leading-relaxed">
                  {activeInfo.surface.seasonalNote[language]}
                </div>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </APIProvider>
    </div>
  );
};
