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
  Check,
  ChevronDown,
  CloudRain,
  Download,
  Droplets,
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

      {/* E. OVERALL WATER SITUATION (first for quick human understanding) */}
      <section className="sketch-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <h2 className="font-display text-2xl font-semibold text-[#263F46]">
              {t.myWater.overallTitle}
            </h2>
            <p className="text-base font-medium text-[#287C91]">{analysis.headline[language]}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ListenButton
              id={`overall-${location.id}`}
              title={t.myWater.overallTitle}
              text={summaryListenText}
            />
          </div>
        </div>

        <p className="text-sm sm:text-base text-[#4C6870] leading-relaxed max-w-4xl">
          {analysis.overviewParagraph[language]}
        </p>

        {/* 6 Clear Dimensions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5 pt-4 border-t border-[#DCEFEB]">
          {analysis.dimensions.map((dim) => {
            const tone =
              dim.level === 'low'
                ? 'text-[#4E724C]'
                : dim.level === 'moderate'
                  ? 'text-[#287C91]'
                  : 'text-[#9A5F24]';
            return (
              <div key={dim.key} className="space-y-1">
                <div className="text-xs text-[#4C6870]">{dim.label[language]}</div>
                <div className={`text-sm font-semibold ${tone}`}>{dim.levelText[language]}</div>
                <p className="text-xs text-[#4C6870] leading-relaxed">{dim.note[language]}</p>
              </div>
            );
          })}
        </div>

        {/* Opportunities & Watchouts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-[#DCEFEB]">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[#263F46]">{t.myWater.opportunitiesTitle}</h3>
            <ul className="space-y-1.5 text-xs sm:text-sm text-[#4C6870] leading-relaxed list-disc pl-5">
              {analysis.opportunities.map((op, i) => (
                <li key={i}>{op[language]}</li>
              ))}
            </ul>
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[#263F46]">{t.myWater.watchoutsTitle}</h3>
            <ul className="space-y-1.5 text-xs sm:text-sm text-[#4C6870] leading-relaxed list-disc pl-5">
              {analysis.watchouts.map((w, i) => (
                <li key={i}>{w[language]}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Optional Grounded AI Plain-Language Explainer */}
        <div className="pt-5 border-t border-[#DCEFEB] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#263F46]">{t.myWater.aiSummaryTitle}</h3>
              <p className="text-xs text-[#4C6870]">{t.myWater.aiSummaryNote}</p>
            </div>
            <button
              type="button"
              onClick={handleRequestSimpleSummary}
              disabled={aiLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#287C91] text-[#287C91] hover:bg-[#DCEFEB]/60 transition-colors cursor-pointer disabled:opacity-60"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{aiLoading ? t.actions.loading : t.actions.askSimpleSummary}</span>
            </button>
          </div>
          {aiError && <p className="text-xs text-[#9A5F24]">{aiError}</p>}
          {aiText && (
            <div className="bg-[#DCEFEB]/45 border border-[#C8DFDD] rounded-xl p-4 space-y-2.5">
              <div className="text-sm text-[#263F46] leading-relaxed whitespace-pre-line">{aiText}</div>
              <div className="flex justify-end">
                <ListenButton id={`ai-sum-${location.id}`} title={t.myWater.aiSummaryTitle} text={aiText} />
              </div>
            </div>
          )}
        </div>

        {/* Rule traceability */}
        <details className="pt-2">
          <summary className="text-xs font-medium text-[#287C91] cursor-pointer hover:underline">
            {t.myWater.traceTitle}
          </summary>
          <ul className="mt-2.5 space-y-1 text-xs text-[#4C6870] pl-4 list-disc">
            {analysis.ruleTrace.map((line, i) => (
              <li key={i}>{line[language]}</li>
            ))}
          </ul>
        </details>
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
