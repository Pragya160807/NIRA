import React, { useEffect, useState } from 'react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  BookOpen,
  Building2,
  Check,
  ChevronDown,
  CloudRain,
  Download,
  Droplets,
  Phone,
  RefreshCw,
  Waves,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatGeologyLabel, formatStressLabel } from '../engine/waterAnalysis';
import { LiveRainfallPayload } from '../types/water';
import {
  getCachedProfile,
  listCachedProfiles,
  markProfileSavedOffline,
  prewarmOfflineBundle,
  saveCachedAiSummary,
  saveCachedRainfall,
} from '../utils/offlineCache';
import { SKETCH_ASSETS } from '../components/SketchMotifs';
import { DataProvenanceNote } from '../components/DataProvenanceNote';
import { DjbTankerTracker } from '../components/DjbTankerTracker';
import { RooftopRwhCalculator } from '../components/RooftopRwhCalculator';
import { ListenButton } from '../components/VoiceControls';

export const MyWaterPage: React.FC = () => {
  const {
    t,
    language,
    location,
    locationDisplayName,
    analysis,
    openLocationModal,
    navigate,
    isOffline,
  } = useApp();

  const [liveData, setLiveData] = useState<LiveRainfallPayload | null>(null);
  const [liveLoading, setLiveLoading] = useState(false);
  const [usingCachedLive, setUsingCachedLive] = useState(false);
  const [offlineSaved, setOfflineSaved] = useState(false);
  const [savingOffline, setSavingOffline] = useState(false);
  const [cachedCount, setCachedCount] = useState(0);

  const [aiText, setAiText] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Interactive placard accordion states (calm by default, expand on tap)
  const [openOverview, setOpenOverview] = useState(false);
  const [openDims, setOpenDims] = useState<Record<string, boolean>>({});
  const [openSection, setOpenSection] = useState<Record<string, boolean>>({
    opportunities: false,
    watchouts: false,
    trace: false,
  });

  const toggleDim = (key: string) =>
    setOpenDims((prev) => ({ ...prev, [key]: !prev[key] }));

  const toggleSection = (key: string) =>
    setOpenSection((prev) => ({ ...prev, [key]: !prev[key] }));

  const allDimsOpen =
    analysis.dimensions.length > 0 &&
    analysis.dimensions.every((d) => Boolean(openDims[d.key]));

  const toggleAllDims = () => {
    if (allDimsOpen) {
      setOpenDims({});
    } else {
      const next: Record<string, boolean> = {};
      analysis.dimensions.forEach((d) => {
        next[d.key] = true;
      });
      setOpenDims(next);
    }
  };

  const refreshCachedMeta = (locId: string) => {
    const existing = getCachedProfile(locId);
    setOfflineSaved(Boolean(existing?.explicitlySavedOffline));
    setCachedCount(listCachedProfiles().length);
  };

  const fetchLiveRainfall = async (locId: string, lat: number, lng: number) => {
    setLiveLoading(true);
    setUsingCachedLive(false);
    const cached = getCachedProfile(locId);

    if (isOffline) {
      if (cached?.liveRainfall?.status === 'live') {
        setLiveData(cached.liveRainfall);
        setUsingCachedLive(true);
      } else {
        setLiveData({
          status: 'unavailable',
          source: 'Open-Meteo Public Weather API',
          message:
            language === 'hi'
              ? 'ऑफ़लाइन मोड सक्रिय है। इस क्षेत्र के लिए सहेजे गए संदर्भ आँकड़े दिखाए जा रहे हैं।'
              : 'Offline mode is on. Showing cached reference figures for this region.',
        });
      }
      setLiveLoading(false);
      return;
    }

    try {
      const resp = await fetch(`/api/rainfall?lat=${lat}&lng=${lng}`);
      const data = (await resp.json()) as LiveRainfallPayload;
      if (data.status === 'live') {
        setLiveData(data);
        saveCachedRainfall(locId, data);
        setUsingCachedLive(false);
        setCachedCount(listCachedProfiles().length);
      } else if (cached?.liveRainfall?.status === 'live') {
        setLiveData(cached.liveRainfall);
        setUsingCachedLive(true);
      } else {
        setLiveData(data);
      }
    } catch {
      if (cached?.liveRainfall?.status === 'live') {
        setLiveData(cached.liveRainfall);
        setUsingCachedLive(true);
      } else {
        setLiveData({
          status: 'unavailable',
          source: 'Open-Meteo Public Weather API',
          message:
            language === 'hi'
              ? 'लाइव मौसम डेटा अभी उपलब्ध नहीं है। नीचे संदर्भ प्रदर्शन आँकड़े दिखाए जा रहे हैं।'
              : 'Live rainfall feed is temporarily unavailable. Reference demonstration data is shown below.',
        });
      }
    } finally {
      setLiveLoading(false);
    }
  };

  useEffect(() => {
    const cached = getCachedProfile(location.id);
    setAiText(cached?.aiSummary?.[language] ?? null);
    setAiError(null);
    setOpenOverview(false);
    setOpenDims({});
    setOpenSection({ opportunities: false, watchouts: false, trace: false });
    refreshCachedMeta(location.id);
    fetchLiveRainfall(location.id, location.lat, location.lng);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.id, language, isOffline]);

  const handleSaveForOffline = async () => {
    setSavingOffline(true);
    try {
      await prewarmOfflineBundle(location.lat, location.lng, Object.values(SKETCH_ASSETS));
      markProfileSavedOffline(location.id);
      setOfflineSaved(true);
      setCachedCount(listCachedProfiles().length);
    } finally {
      setSavingOffline(false);
    }
  };

  const handleRequestSimpleSummary = async () => {
    if (isOffline) {
      const cached = getCachedProfile(location.id)?.aiSummary?.[language];
      if (cached) {
        setAiText(cached);
        setAiError(
          language === 'hi'
            ? 'ऑफ़लाइन मोड — पहले सहेजी गई व्याख्या दिखाई जा रही है।'
            : 'Offline mode — showing your previously saved plain-language summary.'
        );
      } else {
        setAiError(
          language === 'hi'
            ? 'ऑफ़लाइन मोड सक्रिय है। नया सारांश बनाने के लिए ऑनलाइन लौटें।'
            : 'Offline mode is active. Switch online to generate a fresh summary.'
        );
      }
      return;
    }
    setAiLoading(true);
    setAiError(null);
    try {
      const resp = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locationName: locationDisplayName,
          language,
          facts: analysis.factsForExplainer,
        }),
      });
      const json = (await resp.json()) as { explanation?: string; error?: string };
      if (!resp.ok || !json.explanation) {
        setAiError(
          json.error ??
            (language === 'hi'
              ? 'सरल व्याख्या अभी उपलब्ध नहीं है।'
              : 'Simplified explanation could not be generated right now.')
        );
      } else {
        setAiText(json.explanation);
        saveCachedAiSummary(location.id, language, json.explanation);
        setCachedCount(listCachedProfiles().length);
      }
    } catch {
      const cached = getCachedProfile(location.id)?.aiSummary?.[language];
      if (cached) {
        setAiText(cached);
        setAiError(
          language === 'hi'
            ? 'ऑफ़लाइन होने के कारण पहले सहेजी गई व्याख्या दिखाई जा रही है।'
            : 'Offline — showing your previously saved plain-language summary.'
        );
      } else {
        setAiError(
          language === 'hi'
            ? 'सर्वर से संपर्क नहीं हो सका। कृपया नियम-आधारित सारांश पढ़ें।'
            : 'Could not reach the explanation service. Please read the rule-based summary above.'
        );
      }
    } finally {
      setAiLoading(false);
    }
  };

  const monthlyData = location.rainfall.monthly.map((m) => ({
    label: language === 'hi' ? m.monthHi : m.month,
    avgMm: m.avgMm,
    recentMm: m.recentMm,
  }));

  const demandPieData = [
    { name: t.myWater.agriculture, value: location.demand.agricultureSharePct, color: '#9DBB9A' },
    { name: t.myWater.domestic, value: location.demand.domesticSharePct, color: '#287C91' },
    { name: t.myWater.industrial, value: location.demand.industrialSharePct, color: '#E9B982' },
  ];

  const stressLabel = formatStressLabel(location.groundwater.stressCategory)[language];
  const stressTextColor =
    location.groundwater.stressCategory === 'safe'
      ? 'text-[#4E724C]'
      : location.groundwater.stressCategory === 'semi-critical'
        ? 'text-[#287C91]'
        : 'text-[#9A5F24]';

  const summaryListenText = `${locationDisplayName}. ${analysis.headline[language]} ${analysis.overviewParagraph[language]}`;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8">
      {/* Location Context Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#C8DFDD]">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#287C91]">
            {t.myWater.title} · {location.agroClimaticZone[language]}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#263F46]">
            {locationDisplayName}
          </h1>
          <p className="text-xs text-[#4C6870] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{location.basin[language]}</span>
            <span aria-hidden="true">·</span>
            <span>{formatGeologyLabel(location.geology)[language]}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {location.lat.toFixed(2)}°N, {location.lng.toFixed(2)}°E
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleSaveForOffline}
            disabled={savingOffline}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              offlineSaved
                ? 'rounded-xl border-[1.7px] border-[#4E724C] bg-[#9DBB9A]/25 text-[#263F46]'
                : 'sketch-btn-secondary'
            }`}
          >
            {offlineSaved ? (
              <Check className="w-3.5 h-3.5 text-[#4E724C]" />
            ) : (
              <Download className="w-3.5 h-3.5 text-[#287C91]" />
            )}
            <span>
              {savingOffline
                ? t.actions.loading
                : offlineSaved
                  ? language === 'hi'
                    ? 'ऑफ़लाइन सहेजा गया'
                    : 'Saved Offline'
                  : language === 'hi'
                    ? 'ऑफ़लाइन सहेजें'
                    : 'Save Offline'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => navigate('solutions')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold sketch-btn-primary cursor-pointer"
          >
            <span>{language === 'hi' ? 'कार्ययोजना देखें' : 'Build Action Plan'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Concise resolution & offline context line */}
      <div className="text-xs text-[#4C6870] leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-2 -mt-3">
        <span>{t.myWater.resolutionNotice}</span>
        {cachedCount > 0 && (
          <button
            type="button"
            onClick={openLocationModal}
            className="text-[#287C91] hover:underline whitespace-nowrap shrink-0 tabular-nums self-start sm:self-auto cursor-pointer"
          >
            {language === 'hi'
              ? `${cachedCount} क्षेत्र ऑफ़लाइन कैश में · बदलें`
              : `${cachedCount} cached offline · Change area`}
          </button>
        )}
      </div>

      {/* E. OVERALL WATER SITUATION — calm interactive placards with downward arrows */}
      <section className="space-y-4">
        {/* Top summary banner */}
        <div className="sketch-card p-6 sm:p-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <h2 className="font-display text-2xl sm:text-[26px] font-bold text-[#263F46]">
                {t.myWater.overallTitle}
              </h2>
              <p className="text-sm sm:text-base font-medium text-[#287C91] leading-snug">
                {analysis.headline[language]}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <ListenButton
                id={`overall-${location.id}`}
                title={t.myWater.overallTitle}
                text={summaryListenText}
              />
            </div>
          </div>

          {/* Collapsible full overview paragraph */}
          <div className="pt-3 border-t border-dashed border-[#C8DFDD]">
            <button
              type="button"
              onClick={() => setOpenOverview((v) => !v)}
              aria-expanded={openOverview}
              className="w-full flex items-center justify-between gap-3 text-left py-1 cursor-pointer group"
            >
              <span className="text-xs sm:text-sm font-semibold text-[#263F46] group-hover:text-[#287C91] transition-colors">
                {openOverview
                  ? language === 'hi'
                    ? 'विस्तृत सारांश छिपाएँ'
                    : 'Hide full overview'
                  : language === 'hi'
                    ? 'विस्तृत सारांश पढ़ने के लिए खोलें'
                    : 'Read full overview'}
              </span>
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#DCEFEB]/70 border border-[#C8DFDD] text-[#287C91] shrink-0">
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openOverview ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </button>
            {openOverview && (
              <p className="mt-3 text-sm sm:text-[15px] text-[#4C6870] leading-relaxed max-w-4xl">
                {analysis.overviewParagraph[language]}
              </p>
            )}
          </div>
        </div>

        {/* Section header + Expand/Collapse all control for indicator placards */}
        <div className="flex items-center justify-between gap-3 px-1 pt-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#4C6870]">
            {language === 'hi'
              ? 'मुख्य संकेतक (विवरण देखने हेतु टैप करें)'
              : 'Key Indicators — tap any card to expand'}
          </p>
          <button
            type="button"
            onClick={toggleAllDims}
            className="text-xs font-semibold text-[#287C91] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            {allDimsOpen
              ? language === 'hi'
                ? 'सभी बंद करें'
                : 'Collapse all'
              : language === 'hi'
                ? 'सभी खोलें'
                : 'Expand all'}
          </button>
        </div>

        {/* 6 Interactive Expandable Placards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 items-start">
          {analysis.dimensions.map((dim) => {
            const isOpen = Boolean(openDims[dim.key]);
            const badgeCls =
              dim.level === 'low'
                ? 'bg-[#9DBB9A]/25 text-[#263F46] border-[#4E724C]/45'
                : dim.level === 'moderate'
                  ? 'bg-[#DCEFEB] text-[#1F6273] border-[#287C91]/45'
                  : 'bg-[#E9B982]/35 text-[#9A5F24] border-[#9A5F24]/45';
            const dotCls =
              dim.level === 'low'
                ? 'bg-[#4E724C]'
                : dim.level === 'moderate'
                  ? 'bg-[#287C91]'
                  : 'bg-[#9A5F24]';
            return (
              <div
                key={dim.key}
                className={`transition-colors ${
                  isOpen ? 'sketch-card-aqua' : 'sketch-card-soft hover:bg-[#EDF6F4]/50'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleDim(dim.key)}
                  aria-expanded={isOpen}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="text-xs font-semibold text-[#4C6870] truncate">
                      {dim.label[language]}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-bold rounded-full border ${badgeCls}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotCls}`} />
                      <span>{dim.levelText[language]}</span>
                    </span>
                  </div>
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white border border-[#C8DFDD] text-[#287C91] shrink-0">
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-2.5 border-t border-dashed border-[#C8DFDD] space-y-2">
                    <p className="text-xs sm:text-[13px] text-[#263F46] leading-relaxed">
                      {dim.note[language]}
                    </p>
                    <p className="text-[11px] text-[#4C6870] leading-snug">
                      {dim.ruleBasis[language]}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Clean Collapsible Placards: Opportunities & Watchouts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-start">
          {/* Opportunities placard */}
          <div className="sketch-card-soft">
            <button
              type="button"
              onClick={() => toggleSection('opportunities')}
              aria-expanded={Boolean(openSection.opportunities)}
              className="w-full p-4 sm:px-5 flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4E724C] shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#263F46] truncate">
                    {t.myWater.opportunitiesTitle}
                  </h3>
                  <p className="text-[11px] text-[#4C6870]">
                    {analysis.opportunities.length}{' '}
                    {language === 'hi' ? 'व्यावहारिक अवसर' : 'key takeaways'}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#DCEFEB]/60 border border-[#C8DFDD] text-[#287C91] shrink-0">
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openSection.opportunities ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </button>
            {openSection.opportunities && (
              <ul className="px-5 pb-4 pt-3 border-t border-dashed border-[#C8DFDD] space-y-2 text-xs sm:text-sm text-[#4C6870] leading-relaxed list-disc pl-9">
                {analysis.opportunities.map((op, i) => (
                  <li key={i}>{op[language]}</li>
                ))}
              </ul>
            )}
          </div>

          {/* Watchouts placard */}
          <div className="sketch-card-soft">
            <button
              type="button"
              onClick={() => toggleSection('watchouts')}
              aria-expanded={Boolean(openSection.watchouts)}
              className="w-full p-4 sm:px-5 flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#9A5F24] shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#263F46] truncate">
                    {t.myWater.watchoutsTitle}
                  </h3>
                  <p className="text-[11px] text-[#4C6870]">
                    {analysis.watchouts.length}{' '}
                    {language === 'hi' ? 'सावधानियाँ' : 'important notes'}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#E9B982]/25 border border-[#E9B982] text-[#9A5F24] shrink-0">
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openSection.watchouts ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </button>
            {openSection.watchouts && (
              <ul className="px-5 pb-4 pt-3 border-t border-dashed border-[#C8DFDD] space-y-2 text-xs sm:text-sm text-[#4C6870] leading-relaxed list-disc pl-9">
                {analysis.watchouts.map((w, i) => (
                  <li key={i}>{w[language]}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Clean Plain-Language Summary (AI) + Reasoning Trace Placards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-start">
          {/* AI Explainer Placard */}
          <div className="sketch-card-soft p-4 sm:px-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#263F46]">{t.myWater.aiSummaryTitle}</h3>
                <p className="text-[11px] text-[#4C6870]">{t.myWater.aiSummaryNote}</p>
              </div>
              <button
                type="button"
                onClick={handleRequestSimpleSummary}
                disabled={aiLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#287C91] text-[#287C91] hover:bg-[#DCEFEB]/60 transition-colors cursor-pointer disabled:opacity-60 shrink-0"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{aiLoading ? t.actions.loading : t.actions.askSimpleSummary}</span>
              </button>
            </div>
            {aiError && <p className="text-xs text-[#9A5F24]">{aiError}</p>}
            {aiText && (
              <div className="bg-[#DCEFEB]/45 border border-[#C8DFDD] rounded-xl p-3.5 space-y-2">
                <div className="text-xs sm:text-sm text-[#263F46] leading-relaxed whitespace-pre-line">
                  {aiText}
                </div>
                <div className="flex justify-end">
                  <ListenButton
                    id={`ai-sum-${location.id}`}
                    title={t.myWater.aiSummaryTitle}
                    text={aiText}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Reasoning Trace Placard */}
          <div className="sketch-card-soft">
            <button
              type="button"
              onClick={() => toggleSection('trace')}
              aria-expanded={Boolean(openSection.trace)}
              className="w-full p-4 sm:px-5 flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#263F46]">{t.myWater.traceTitle}</h3>
                <p className="text-[11px] text-[#4C6870]">
                  {language === 'hi'
                    ? 'नियम और आधार देखने के लिए खोलें'
                    : 'Tap to inspect the rules behind this summary'}
                </p>
              </div>
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#DCEFEB]/60 border border-[#C8DFDD] text-[#287C91] shrink-0">
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openSection.trace ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </button>
            {openSection.trace && (
              <ul className="px-5 pb-4 pt-3 border-t border-dashed border-[#C8DFDD] space-y-1.5 text-xs text-[#4C6870] pl-9 list-disc leading-relaxed">
                {analysis.ruleTrace.map((line, i) => (
                  <li key={i}>{line[language]}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* A. RAINFALL CARD */}
      <section className="sketch-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#287C91]">
              <CloudRain className="w-5 h-5" strokeWidth={1.7} />
              <h2 className="font-display text-2xl font-semibold text-[#263F46]">
                {t.myWater.rainfallTitle}
              </h2>
            </div>
            <p className="text-sm text-[#4C6870]">{t.myWater.rainfallSub}</p>
          </div>
          <ListenButton
            id={`rain-${location.id}`}
            title={t.myWater.rainfallTitle}
            text={`${location.district[language]}: ${t.myWater.normalAnnual} ${location.rainfall.normalAnnualMm} mm. ${t.myWater.monsoonShare} ${location.rainfall.monsoonSharePct}%. ${location.rainfall.unusualNote[language]}`}
          />
        </div>

        {/* Key rainfall figures */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 py-4 border-y border-[#DCEFEB]">
          <div>
            <div className="text-xs text-[#4C6870]">{t.myWater.normalAnnual}</div>
            <div className="font-display text-2xl font-semibold text-[#263F46] tabular-nums mt-0.5">
              {location.rainfall.normalAnnualMm} <span className="text-sm font-sans font-normal">mm</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-[#4C6870]">{t.myWater.monsoonShare}</div>
            <div className="font-display text-2xl font-semibold text-[#287C91] tabular-nums mt-0.5">
              {location.rainfall.monsoonSharePct}%
            </div>
          </div>
          <div>
            <div className="text-xs text-[#4C6870]">{t.myWater.variability}</div>
            <div className="font-display text-xl font-semibold text-[#263F46] capitalize mt-1">
              {location.rainfall.variabilityIndex === 'high'
                ? language === 'hi'
                  ? 'अधिक'
                  : 'High'
                : location.rainfall.variabilityIndex === 'moderate'
                  ? language === 'hi'
                    ? 'मध्यम'
                    : 'Moderate'
                  : language === 'hi'
                    ? 'कम'
                    : 'Low'}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#4C6870]">{t.myWater.past30Days}</div>
            <div className="font-display text-2xl font-semibold text-[#4E724C] tabular-nums mt-0.5">
              {liveLoading
                ? '—'
                : liveData?.status === 'live'
                  ? `${liveData.past30TotalMm} mm`
                  : 'N/A'}
            </div>
          </div>
        </div>

        {/* Live Open-Meteo Strip */}
        <div className="bg-[#DCEFEB]/35 border border-[#C8DFDD] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#263F46]">{t.myWater.liveSectionTitle}</h3>
              <DataProvenanceNote
                type={liveData?.status === 'live' ? 'live' : 'demo'}
                text={
                  liveData?.status === 'live'
                    ? `${liveData.source} · ${liveData.resolution}${
                        usingCachedLive && liveData.fetchedAt
                          ? ` · ${
                              language === 'hi' ? 'सहेजा गया संस्करण' : 'Cached snapshot'
                            } (${liveData.fetchedAt.slice(0, 10)})`
                          : ''
                      }`
                    : liveData?.message ?? 'Connecting to Open-Meteo...'
                }
              />
            </div>
            <button
              type="button"
              onClick={() => fetchLiveRainfall(location.id, location.lat, location.lng)}
              disabled={liveLoading}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-[#287C91] hover:bg-white rounded-md border border-[#C8DFDD] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${liveLoading ? 'animate-spin' : ''}`} />
              <span>{t.actions.retry}</span>
            </button>
          </div>

          {liveData?.status === 'live' && liveData.forecast7Days && (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
              {liveData.forecast7Days.map((day) => (
                <div
                  key={day.date}
                  className="bg-[#F7FBFA] border border-[#DCEFEB] rounded-lg px-3 py-2.5 text-center"
                >
                  <div className="text-[11px] font-mono text-[#4C6870] tabular-nums">
                    {day.date.slice(5)}
                  </div>
                  <div className="text-sm font-semibold text-[#287C91] tabular-nums mt-0.5">
                    {day.precipitationMm} mm
                  </div>
                  <div className="text-[11px] text-[#4C6870] tabular-nums">
                    {day.probabilityPct !== null ? `${day.probabilityPct}%` : '—'}
                    {day.maxTempC !== null ? ` · ${Math.round(day.maxTempC)}°` : ''}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Monthly & Annual Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-[#263F46]">{t.myWater.monthlyPattern}</h3>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCEFEB" />
                  <XAxis dataKey="label" tick={{ fill: '#4C6870', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#4C6870', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#F7FBFA',
                      borderColor: '#C8DFDD',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="avgMm"
                    name={language === 'hi' ? 'सामान्य (मिमी)' : 'Normal (mm)'}
                    fill="#A8C9E2"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="recentMm"
                    name={language === 'hi' ? 'हाल का संदर्भ (मिमी)' : 'Recent ref. (mm)'}
                    fill="#287C91"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-[#263F46]">{t.myWater.annualTrend}</h3>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={location.rainfall.annualTrend}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCEFEB" />
                  <XAxis dataKey="year" tick={{ fill: '#4C6870', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#4C6870', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#F7FBFA',
                      borderColor: '#C8DFDD',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="totalMm"
                    name={language === 'hi' ? 'वार्षिक (मिमी)' : 'Annual (mm)'}
                    fill="#DCEFEB"
                    stroke="#287C91"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="normalMm"
                    name={language === 'hi' ? 'सामान्य रेखा' : 'Normal baseline'}
                    stroke="#9DBB9A"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#4C6870] leading-relaxed">
          {location.rainfall.unusualNote[language]}
        </p>
        <DataProvenanceNote
          type="demo"
          text={`${location.dataProvenance[1].sourceName[language]} · ${location.dataProvenance[1].observationPeriod}`}
        />
      </section>

      {/* B. GROUNDWATER CARD */}
      <section className="sketch-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#287C91]">
              <Droplets className="w-5 h-5" strokeWidth={1.7} />
              <h2 className="font-display text-2xl font-semibold text-[#263F46]">
                {t.myWater.groundwaterTitle}
              </h2>
            </div>
            <p className="text-sm text-[#4C6870]">{t.myWater.groundwaterSub}</p>
          </div>
          <ListenButton
            id={`gw-${location.id}`}
            title={t.myWater.groundwaterTitle}
            text={`${t.myWater.stressLevel}: ${stressLabel}. ${t.myWater.extractionStage}: ${location.groundwater.extractionStagePct}%. ${location.groundwater.coverageNote[language]}`}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 py-4 border-y border-[#DCEFEB]">
          <div>
            <div className="text-xs text-[#4C6870]">{t.myWater.stressLevel}</div>
            <div className={`font-display text-xl font-semibold mt-1 ${stressTextColor}`}>
              {stressLabel}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#4C6870]">{t.myWater.extractionStage}</div>
            <div className="font-display text-2xl font-semibold text-[#263F46] tabular-nums mt-0.5">
              {location.groundwater.extractionStagePct}%
            </div>
          </div>
          <div>
            <div className="text-xs text-[#4C6870]">{t.myWater.seasonalSwing}</div>
            <div className="font-display text-2xl font-semibold text-[#287C91] tabular-nums mt-0.5">
              {location.groundwater.seasonalSwingM} m
            </div>
          </div>
          <div>
            <div className="text-xs text-[#4C6870]">{t.myWater.rechargePotential}</div>
            <div className="font-display text-xl font-semibold text-[#263F46] capitalize mt-1">
              {location.groundwater.rechargePotential === 'high'
                ? language === 'hi'
                  ? 'अच्छी'
                  : 'High'
                : location.groundwater.rechargePotential === 'moderate'
                  ? language === 'hi'
                    ? 'मध्यम'
                    : 'Moderate'
                  : language === 'hi'
                    ? 'कम'
                    : 'Low'}
            </div>
          </div>
        </div>

        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={location.groundwater.history}
              margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#DCEFEB" />
              <XAxis dataKey="year" tick={{ fill: '#4C6870', fontSize: 11 }} />
              <YAxis
                reversed
                tick={{ fill: '#4C6870', fontSize: 11 }}
                unit=" m"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#F7FBFA',
                  borderColor: '#C8DFDD',
                  borderRadius: '10px',
                  fontSize: '12px',
                }}
              />
              <Line
                type="monotone"
                dataKey="preMonsoonM"
                name={t.myWater.preMonsoon}
                stroke="#E9B982"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: '#E9B982' }}
              />
              <Line
                type="monotone"
                dataKey="postMonsoonM"
                name={t.myWater.postMonsoon}
                stroke="#287C91"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: '#287C91' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <DataProvenanceNote
          type="demo"
          text={`${location.groundwater.observationDate} · ${location.groundwater.coverageNote[language]}`}
        />
      </section>

      {/* Delhi Jal Board Zone Metrics (shown only for Delhi NCT zones) */}
      {location.jalBoardMetrics && (() => {
        const djb = location.jalBoardMetrics;
        const supplyRatio = Math.min(100, Math.round((djb.waterSupplyMld / djb.demandMld) * 100));
        const shortfallMld = Math.max(0, djb.demandMld - djb.waterSupplyMld);
        const tankerLabel =
          djb.tankerDependence === 'high'
            ? language === 'hi'
              ? 'अधिक'
              : 'High'
            : djb.tankerDependence === 'moderate'
              ? language === 'hi'
                ? 'मध्यम'
                : 'Moderate'
              : language === 'hi'
                ? 'कम'
                : 'Low';
        const tankerTone =
          djb.tankerDependence === 'high'
            ? 'text-[#9A5F24] bg-[#E9B982]/30 border-[#9A5F24]/50'
            : djb.tankerDependence === 'moderate'
              ? 'text-[#1F6273] bg-[#DCEFEB] border-[#287C91]/50'
              : 'text-[#4E724C] bg-[#9DBB9A]/25 border-[#4E724C]/50';

        return (
          <section className="sketch-card-aqua p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[#287C91]">
                  <Building2 className="w-5 h-5" strokeWidth={1.9} />
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#263F46]">
                    {language === 'hi' ? 'दिल्ली जल बोर्ड (DJB) ज़ोन संकेतक' : 'Delhi Jal Board (DJB) Zone Metrics'}
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-[#4C6870]">{djb.zoneLabel[language]}</p>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border-[1.6px] border-[#263F46] text-xs font-bold text-[#263F46] tabular-nums">
                <Phone className="w-3.5 h-3.5 text-[#287C91]" />
                <span>{language === 'hi' ? `DJB हेल्पलाइन: ${djb.helpline}` : `DJB Helpline: ${djb.helpline}`}</span>
              </div>
            </div>

            {/* Key KPI strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="sketch-card-soft p-3.5 space-y-1">
                <div className="text-[11px] text-[#4C6870]">
                  {language === 'hi' ? 'जलापूर्ति बनाम माँग' : 'Supply vs Demand'}
                </div>
                <div className="font-display text-lg font-bold text-[#263F46] tabular-nums">
                  {djb.waterSupplyMld} / {djb.demandMld} <span className="text-xs font-medium text-[#4C6870]">MLD</span>
                </div>
                <div className="text-[11px] text-[#9A5F24] font-medium tabular-nums">
                  {shortfallMld > 0
                    ? language === 'hi'
                      ? `~${shortfallMld} MLD अंतर`
                      : `~${shortfallMld} MLD gap`
                    : language === 'hi'
                      ? 'संतुलित'
                      : 'Balanced'}
                </div>
              </div>

              <div className="sketch-card-soft p-3.5 space-y-1">
                <div className="text-[11px] text-[#4C6870]">
                  {language === 'hi' ? 'पाइपलाइन कवरेज' : 'Piped Coverage'}
                </div>
                <div className="font-display text-lg font-bold text-[#287C91] tabular-nums">
                  {djb.pipedCoveragePct}%
                </div>
                <div className="text-[11px] text-[#4C6870]">
                  {language === 'hi' ? 'आनुमानिक ज़ोन औसत' : 'Est. zone network'}
                </div>
              </div>

              <div className="sketch-card-soft p-3.5 space-y-1">
                <div className="text-[11px] text-[#4C6870]">
                  {language === 'hi' ? 'रिसाव / अप्राप्त जल (NRW)' : 'Leakage / NRW'}
                </div>
                <div className="font-display text-lg font-bold text-[#9A5F24] tabular-nums">
                  ~{djb.unaccountedWaterPct}%
                </div>
                <div className="text-[11px] text-[#4C6870]">
                  {language === 'hi' ? 'बचत की मुख्य संभावना' : 'Key saving lever'}
                </div>
              </div>

              <div className="sketch-card-soft p-3.5 space-y-1">
                <div className="text-[11px] text-[#4C6870]">
                  {language === 'hi' ? 'टैंकर निर्भरता' : 'Tanker Dependence'}
                </div>
                <div className="pt-0.5">
                  <span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-full border ${tankerTone}`}>
                    {tankerLabel}
                  </span>
                </div>
                <div className="text-[11px] text-[#4C6870]">
                  {language === 'hi' ? 'गर्मियों के चरम में' : 'Peak summer pattern'}
                </div>
              </div>
            </div>

            {/* Supply vs Demand bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#4C6870]">
                <span className="font-medium text-[#263F46]">
                  {language === 'hi' ? 'दैनिक आवश्यकता की पूर्ति' : 'Share of daily demand met by supply'}
                </span>
                <span className="font-mono font-semibold text-[#287C91] tabular-nums">{supplyRatio}%</span>
              </div>
              <div className="h-3.5 w-full rounded-full bg-white border-[1.6px] border-[#263F46] overflow-hidden">
                <div
                  className="h-full bg-[#287C91] transition-all duration-500"
                  style={{ width: `${supplyRatio}%` }}
                />
              </div>
            </div>

            {/* Operational notes grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed text-[#4C6870] pt-1">
              <div className="sketch-card-soft p-4 space-y-2">
                <p>
                  <strong className="text-[#263F46]">
                    {language === 'hi' ? 'जल शोधन स्रोत:' : 'Treatment source:'}
                  </strong>{' '}
                  {djb.treatmentSource[language]}
                </p>
                <p>
                  <strong className="text-[#263F46]">
                    {language === 'hi' ? 'आपूर्ति समय:' : 'Supply schedule:'}
                  </strong>{' '}
                  {djb.supplySchedule[language]}
                </p>
                <p>
                  <strong className="text-[#9A5F24]">
                    {language === 'hi' ? 'मुख्य चुनौती:' : 'Primary challenge:'}
                  </strong>{' '}
                  {djb.primaryChallenge[language]}
                </p>
              </div>
              <div className="sketch-card-soft p-4 space-y-2">
                <p>
                  <strong className="text-[#263F46]">
                    {language === 'hi' ? 'एसटीपी शोधित जल उपयोग:' : 'STP treated reuse:'}
                  </strong>{' '}
                  {djb.stpReuseNote[language]}
                </p>
                <p>
                  <strong className="text-[#4E724C]">
                    {language === 'hi' ? 'वर्षा जल संचयन (RWH):' : 'Rainwater harvesting priority:'}
                  </strong>{' '}
                  {djb.rwhMandateNote[language]}
                </p>
              </div>
            </div>

            <DataProvenanceNote
              type="demo"
              text={
                language === 'hi'
                  ? 'यह प्रदर्शन/संदर्भ हेतु अनुमानित दिल्ली जल बोर्ड (DJB) ज़ोन संकेतक हैं। आधिकारिक समय व शिकायत हेतु हेल्पलाइन 1916 या djb.gov.in देखें।'
                  : 'Indicative DJB-style zone benchmarks modeled for urban water planning. Confirm live ward schedules or register leaks via DJB Helpline 1916.'
              }
            />
          </section>
        );
      })()}

      {/* Dedicated DJB Tanker & Piped Supply Schedule Tracker */}
      {location.stateCode === 'DL' && (
        <DjbTankerTracker language={language} activeZoneId={location.id} />
      )}

      {/* Interactive Rooftop Rainwater Harvesting Calculator */}
      <RooftopRwhCalculator activeLocation={location} />

      {/* C. SURFACE WATER & D. WATER DEMAND */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* C. Surface Water */}
        <section className="lg:col-span-6 sketch-card p-6 sm:p-7 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#287C91]">
                <Waves className="w-5 h-5" strokeWidth={1.7} />
                <h2 className="font-display text-xl font-semibold text-[#263F46]">
                  {t.myWater.surfaceTitle}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#4C6870]">{t.myWater.surfaceSub}</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('map')}
              className="text-xs font-medium text-[#287C91] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.actions.viewOnMap}
            </button>
          </div>

          <div className="divide-y divide-[#DCEFEB] flex-1">
            {location.surfaceWater.map((sw) => (
              <div key={sw.id} className="py-3.5 first:pt-0 space-y-1">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-sm font-semibold text-[#263F46]">{sw.name[language]}</h3>
                  <span className="text-xs font-mono text-[#287C91] tabular-nums shrink-0">
                    ~{sw.approxDistanceKm} km
                  </span>
                </div>
                <p className="text-xs text-[#4C6870] capitalize">
                  {sw.type} · {t.myWater.approxDist}
                </p>
                <p className="text-xs text-[#4C6870] leading-relaxed">
                  {sw.seasonalNote[language]}
                </p>
              </div>
            ))}
          </div>

          <DataProvenanceNote
            type="demo"
            text={location.dataProvenance[3].resolution[language]}
          />
        </section>

        {/* D. Water Demand */}
        <section className="lg:col-span-6 sketch-card p-6 sm:p-7 flex flex-col gap-5">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-[#263F46]">
              {t.myWater.demandTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#4C6870]">{t.myWater.demandSub}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="h-[180px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={demandPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={44}
                    outerRadius={72}
                    paddingAngle={2}
                  >
                    {demandPieData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => `${val}%`}
                    contentStyle={{
                      backgroundColor: '#F7FBFA',
                      borderColor: '#C8DFDD',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3 text-xs sm:text-sm">
              <div>
                <div className="text-xs text-[#4C6870]">{t.myWater.population}</div>
                <div className="font-display text-xl font-semibold text-[#263F46] tabular-nums">
                  ~{location.demand.approxPopulationLakhs} {t.myWater.lakhs}
                </div>
              </div>
              <div className="space-y-1.5">
                {demandPieData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-2 text-[#4C6870]">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{item.name}</span>
                    </span>
                    <span className="font-semibold text-[#263F46] tabular-nums">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2 text-xs text-[#4C6870] leading-relaxed pt-3 border-t border-[#DCEFEB] flex-1">
            <p>
              <strong className="text-[#263F46]">{t.myWater.dominantCrops}:</strong>{' '}
              {location.demand.dominantCrops[language]}
            </p>
            <p>{location.demand.irrigationNote[language]}</p>
            <p>{location.demand.municipalNote[language]}</p>
          </div>

          <DataProvenanceNote
            type="demo"
            text={location.dataProvenance[3].limitations[language]}
          />
        </section>
      </div>

      {/* Collapsible Data Sources & Transparency Registry */}
      <details className="group sketch-card-soft p-5 sm:p-6">
        <summary className="flex items-center justify-between gap-4 cursor-pointer list-none">
          <div>
            <h2 className="font-display text-lg font-bold text-[#263F46]">
              {t.myWater.sourcesTitle}
            </h2>
            <p className="text-xs text-[#4C6870] mt-0.5">{t.myWater.sourcesSubtitle}</p>
          </div>
          <ChevronDown className="w-4 h-4 text-[#287C91] shrink-0 transition-transform group-open:rotate-180" />
        </summary>

        <div className="mt-4 pt-4 border-t border-dashed border-[#9DBB9A] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#C8DFDD] text-[#263F46]">
                <th className="py-2.5 pr-4 font-semibold">Source</th>
                <th className="py-2.5 pr-4 font-semibold">Status</th>
                <th className="py-2.5 pr-4 font-semibold">Period</th>
                <th className="py-2.5 pr-4 font-semibold">Resolution</th>
                <th className="py-2.5 font-semibold">Limitations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCEFEB] text-[#4C6870]">
              {location.dataProvenance.map((ds) => (
                <tr key={ds.datasetKey} className="align-top">
                  <td className="py-3 pr-4 font-medium text-[#263F46] whitespace-nowrap">
                    {ds.sourceName[language]}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    <span
                      className={
                        ds.availability === 'live'
                          ? 'text-[#4E724C] font-medium'
                          : 'text-[#9A5F24] font-medium'
                      }
                    >
                      {ds.availability === 'live' ? t.myWater.liveTag : t.myWater.demoTag}
                    </span>
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap tabular-nums">
                    {ds.observationPeriod}
                  </td>
                  <td className="py-3 pr-4">{ds.resolution[language]}</td>
                  <td className="py-3 max-w-xs leading-relaxed">{ds.limitations[language]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      {/* Natural next-step bridge: Understand → Plan */}
      <div className="sketch-card-aqua p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-xl">
          <h3 className="font-display text-2xl font-bold text-[#263F46]">
            {language === 'hi'
              ? `${location.district.hi} के लिए कदम तैयार हैं`
              : `Your action plan for ${location.district.en} is ready`}
          </h3>
          <p className="text-sm text-[#4C6870]">
            {language === 'hi'
              ? 'इन आँकड़ों के आधार पर तुरंत शुरू करने लायक और दीर्घकालिक जल समाधान देखें।'
              : 'Move from local data to tailored immediate, medium-term, and long-term actions you can save and track.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('solutions')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 sketch-btn-primary text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{language === 'hi' ? 'कार्ययोजना खोलें' : 'Build Action Plan'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
