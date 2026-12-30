import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  Compass,
  Loader2,
  Plus,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  AIPlanPhase,
  AIPlanStep,
  AIWaterPlan,
  SolutionActor,
  SolutionHorizon,
  SolutionStatus,
} from '../types/water';
import { getCachedAIPlan, saveCachedAIPlan } from '../utils/offlineCache';
import { ListenButton } from '../components/VoiceControls';
import { SketchArrow, SketchSquiggle, SwimmingFishLane } from '../components/SketchMotifs';

type RoleOption = 'household' | 'farmer' | 'panchayat' | 'community';
type BudgetOption = 'minimal' | 'low' | 'medium';

export const MySolutionsPage: React.FC = () => {
  const {
    t,
    language,
    location,
    locationDisplayName,
    analysis,
    recommendations,
    getSavedRecord,
    toggleSaveSolution,
    updateSolutionStatus,
    savedSolutions,
    addProgressEntry,
    navigate,
    isOffline,
  } = useApp();

  // AI Planner state
  const [rolePreset, setRolePreset] = useState<RoleOption>('household');
  const [budgetTier, setBudgetTier] = useState<BudgetOption>('low');
  const [situation, setSituation] = useState('');
  const [aiPlan, setAiPlan] = useState<AIWaterPlan | null>(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [addedSteps, setAddedSteps] = useState<Record<string, boolean>>({});

  // Baseline solutions filter state
  const [horizonFilter, setHorizonFilter] = useState<'all' | SolutionHorizon>('all');
  const [actorFilter, setActorFilter] = useState<'all' | SolutionActor>('all');

  useEffect(() => {
    const cached = getCachedAIPlan(location.id, language);
    setAiPlan(cached);
    setPlanError(null);
    setAddedSteps({});
  }, [location.id, language]);

  const roleOptions: Array<{ id: RoleOption; label: { en: string; hi: string } }> = [
    { id: 'household', label: { en: 'Household', hi: 'परिवार / घर' } },
    { id: 'farmer', label: { en: 'Farmer', hi: 'किसान' } },
    { id: 'panchayat', label: { en: 'Gram Panchayat', hi: 'ग्राम पंचायत' } },
    { id: 'community', label: { en: 'Community / School', hi: 'समुदाय / स्कूल' } },
  ];

  const budgetOptions: Array<{ id: BudgetOption; label: { en: string; hi: string } }> = [
    { id: 'minimal', label: { en: 'Free / Minimal', hi: 'निःशुल्क / बहुत कम' } },
    { id: 'low', label: { en: 'Low Budget', hi: 'कम बजट' } },
    { id: 'medium', label: { en: 'Medium / Shared', hi: 'मध्यम / साझा' } },
  ];

  const quickPrompts =
    language === 'hi'
      ? [
          'गर्मियों में बोरवेल का पानी कम हो जाता है',
          'पक्की छत है, बारिश का पानी सहेजना है',
          '2 एकड़ खेती के लिए कम पानी के उपाय',
          'मानसून से पहले गाँव के तालाब की योजना',
        ]
      : [
          'Our borewell drops every April–May',
          'Concrete roof — want to harvest monsoon rain',
          'Small farm looking to cut pumping stress',
          'Village pond cleanup before monsoon',
        ];

  const handleGeneratePlan = async () => {
    if (isOffline) {
      const cached = getCachedAIPlan(location.id, language);
      if (cached) {
        setAiPlan(cached);
        setPlanError(
          language === 'hi'
            ? 'ऑफ़लाइन मोड सक्रिय है — आपकी पिछली सहेजी गई योजना दिखाई जा रही है।'
            : 'Offline mode is on — showing your previously saved plan for this district.'
        );
      } else {
        setPlanError(
          language === 'hi'
            ? 'नई AI योजना बनाने के लिए ऑनलाइन जाएँ। नीचे दी गई मार्गदर्शिका ऑफ़लाइन उपलब्ध है।'
            : 'Switch online to generate a fresh AI plan. The district guide below remains available offline.'
        );
      }
      return;
    }

    setPlanLoading(true);
    setPlanError(null);
    setAddedSteps({});

    try {
      const resp = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locationName: locationDisplayName,
          language,
          rolePreset,
          budgetTier,
          situation: situation.trim(),
          waterContext: {
            ...analysis.factsForExplainer,
            agroClimaticZone: location.agroClimaticZone.en,
            geology: location.geology,
            terrain: location.terrain,
            monsoonSharePct: location.rainfall.monsoonSharePct,
            variability: location.rainfall.variabilityIndex,
            dominantCrops: location.demand.dominantCrops.en,
            nearbySurfaceWater: location.surfaceWater.map((s) => `${s.name.en} (${s.type}, ~${s.approxDistanceKm}km)`),
            rechargePotential: location.groundwater.rechargePotential,
            seasonalSwingM: location.groundwater.seasonalSwingM,
          },
          baselineSolutions: recommendations.map((r) => `${r.title.en} (${r.horizon})`),
        }),
      });
      const json = (await resp.json()) as AIWaterPlan & { error?: string };
      if (!resp.ok || !Array.isArray(json.priorityOrder)) {
        setPlanError(
          json.error ??
            (language === 'hi'
              ? 'अभी योजना नहीं बन सकी। कृपया दोबारा प्रयास करें।'
              : 'Could not generate your custom plan right now. Please try again.')
        );
        return;
      }
      setAiPlan(json);
      saveCachedAIPlan(location.id, language, json);
    } catch {
      const cached = getCachedAIPlan(location.id, language);
      if (cached) {
        setAiPlan(cached);
        setPlanError(
          language === 'hi'
            ? 'कनेक्शन नहीं मिला — पिछली सहेजी गई योजना दिखाई जा रही है।'
            : 'Connection lost — showing your last saved plan.'
        );
      } else {
        setPlanError(
          language === 'hi'
            ? 'सर्वर से संपर्क नहीं हो सका। कृपया नीचे दिए गए सुझाव देखें।'
            : 'Could not reach the planning service. You can still use the tailored guide below.'
        );
      }
    } finally {
      setPlanLoading(false);
    }
  };

  const handleSaveStepToProgress = (step: AIPlanStep, idx: number) => {
    addProgressEntry({
      locationId: location.id,
      locationLabel: locationDisplayName,
      category:
        rolePreset === 'farmer'
          ? 'water_conservation'
          : step.title.toLowerCase().includes('pond')
            ? 'pond_restoration'
            : step.title.toLowerCase().includes('rain') || step.title.toLowerCase().includes('roof')
              ? 'rainwater_harvesting'
              : 'community_participation',
      title: step.title,
      status: 'planned',
      verification: 'user_reported',
      evidenceNote: language === 'hi' ? 'NIRA AI योजना से जोड़ा गया' : 'Planned with NIRA AI',
      reportedObservation: step.action,
      date: new Date().toISOString().slice(0, 10),
    });
    setAddedSteps((prev) => ({ ...prev, [`${idx}`]: true }));
  };

  const phaseMeta = (phase: AIPlanPhase) => {
    if (phase === 'this_week') {
      return {
        label: language === 'hi' ? 'इस सप्ताह' : 'This Week',
        bg: 'bg-[#9DBB9A]/35 text-[#263F46] border-[#4E724C]',
      };
    }
    if (phase === 'before_monsoon') {
      return {
        label: language === 'hi' ? 'मानसून से पहले' : 'Before Monsoon',
        bg: 'bg-[#DCEFEB] text-[#1F6273] border-[#287C91]',
      };
    }
    return {
      label: language === 'hi' ? 'दीर्घकालिक' : 'Long-Term',
      bg: 'bg-[#E9B982]/35 text-[#263F46] border-[#9A5F24]',
    };
  };

  const filtered = useMemo(() => {
    return recommendations.filter((rec) => {
      if (horizonFilter !== 'all' && rec.horizon !== horizonFilter) return false;
      if (actorFilter !== 'all' && !rec.actors.includes(actorFilter)) return false;
      return true;
    });
  }, [recommendations, horizonFilter, actorFilter]);

  const counts = useMemo(
    () => ({
      immediate: recommendations.filter((r) => r.horizon === 'immediate').length,
      medium: recommendations.filter((r) => r.horizon === 'medium').length,
      long: recommendations.filter((r) => r.horizon === 'long').length,
      savedHere: savedSolutions.filter((s) => s.locationId === location.id).length,
    }),
    [recommendations, savedSolutions, location.id]
  );

  const horizonOptions: Array<{ value: 'all' | SolutionHorizon; label: string }> = [
    { value: 'all', label: t.solutions.horizons.all },
    { value: 'immediate', label: t.solutions.horizons.immediate },
    { value: 'medium', label: t.solutions.horizons.medium },
    { value: 'long', label: t.solutions.horizons.long },
  ];

  const actorOptions: Array<{ value: 'all' | SolutionActor; label: string }> = [
    { value: 'all', label: t.solutions.actors.all },
    { value: 'individual', label: t.solutions.actors.individual },
    { value: 'farmer', label: t.solutions.actors.farmer },
    { value: 'community', label: t.solutions.actors.community },
    { value: 'panchayat', label: t.solutions.actors.panchayat },
    { value: 'government', label: t.solutions.actors.government },
  ];

  const horizonHeading = (h: SolutionHorizon) =>
    h === 'immediate'
      ? t.solutions.horizons.immediate
      : h === 'medium'
        ? t.solutions.horizons.medium
        : t.solutions.horizons.long;

  const aiPlanSpeechText = aiPlan
    ? `${aiPlan.planTitle}. ${aiPlan.strategySummary} ${aiPlan.priorityOrder
        .map((s, i) => `${i + 1}. ${s.title}. ${s.action}`)
        .join(' ')}`
    : '';

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-10">
      {/* Header */}
      <div className="space-y-2 pb-6 border-b-[1.8px] border-dashed border-[#9DBB9A] max-w-2xl">
        <p className="font-hand text-lg text-[#287C91]">{locationDisplayName}</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#263F46]">
          {language === 'hi' ? 'आपकी जल कार्ययोजना' : 'Your Water Action Plan'}
        </h1>
        <p className="text-sm sm:text-base text-[#4C6870] leading-relaxed">
          {language === 'hi'
            ? 'अपनी ज़रूरत बताएँ—NIRA आपके ज़िले की बारिश, भूजल और मिट्टी के आधार पर बेहतरीन क्रमबद्ध योजना बनाएगा।'
            : 'Tell NIRA a little about your situation to build a step-by-step plan grounded in your district’s rainfall, soil, and groundwater stress.'}
        </p>
      </div>

      {/* 1. Interactive NIRA AI Water Planner */}
      <section className="sketch-card-aqua p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[#287C91]">
              <Sparkles className="w-5 h-5" />
              <h2 className="font-display text-2xl font-bold text-[#263F46]">
                {language === 'hi' ? 'NIRA AI प्लानर' : 'NIRA AI Planner'}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#4C6870]">
              {language === 'hi'
                ? 'भूमिका और बजट चुनें, फिर अपना लक्ष्य लिखें।'
                : 'Pick your role and budget, add your situation, and generate a custom action sequence.'}
            </p>
          </div>
          <SketchArrow direction="down-right" className="hidden sm:block" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Role selector */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-[#263F46]">
              {language === 'hi' ? 'आप किसके लिए योजना बना रहे हैं?' : 'Who is this plan for?'}
            </div>
            <div className="flex flex-wrap gap-2">
              {roleOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRolePreset(opt.id)}
                  className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    rolePreset === opt.id ? 'sketch-btn-primary' : 'sketch-btn-secondary'
                  }`}
                >
                  {opt.label[language]}
                </button>
              ))}
            </div>
          </div>

          {/* Budget selector */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-[#263F46]">
              {language === 'hi' ? 'अनुमानित बजट स्तर' : 'Comfort budget tier'}
            </div>
            <div className="flex flex-wrap gap-2">
              {budgetOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBudgetTier(opt.id)}
                  className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    budgetTier === opt.id ? 'sketch-btn-primary' : 'sketch-btn-secondary'
                  }`}
                >
                  {opt.label[language]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Situation input + quick example chips */}
        <div className="space-y-2.5">
          <label className="block">
            <span className="block text-xs font-bold text-[#263F46] mb-1.5">
              {language === 'hi'
                ? 'अपनी स्थिति या लक्ष्य बताएँ (वैकल्पिक)'
                : 'Describe your situation or goal (optional)'}
            </span>
            <textarea
              rows={2}
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
              placeholder={
                language === 'hi'
                  ? 'जैसे: मेरे पास 2 एकड़ खेत है और अप्रैल में बोरवेल का पानी कम हो जाता है...'
                  : 'e.g. We have a flat roof for 5 people and rely on tankers during peak summer...'
              }
              className="w-full px-4 py-3 text-sm text-[#263F46] placeholder:text-[#4C6870]/70 sketch-input"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setSituation(chip)}
                className="text-[11px] font-medium px-2.5 py-1 rounded-full border border-dashed border-[#287C91] text-[#287C91] bg-[#F7FBFA] hover:bg-[#DCEFEB] transition-colors cursor-pointer"
              >
                + {chip}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <button
            type="button"
            onClick={handleGeneratePlan}
            disabled={planLoading}
            className="inline-flex items-center gap-2 px-6 py-3 sketch-btn-primary text-sm font-bold cursor-pointer disabled:opacity-65"
          >
            {planLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Compass className="w-4 h-4" />
            )}
            <span>
              {planLoading
                ? language === 'hi'
                  ? 'योजना बन रही है...'
                  : 'Building your plan...'
                : language === 'hi'
                  ? 'मेरी कस्टम AI योजना बनाएँ'
                  : 'Build Custom AI Plan'}
            </span>
          </button>

          {planError && <p className="text-xs font-medium text-[#9A5F24]">{planError}</p>}
        </div>

        {/* Rendered AI Plan Output */}
        {aiPlan && (
          <div className="pt-6 border-t-[1.8px] border-dashed border-[#287C91]/50 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <span className="font-hand text-base text-[#287C91]">
                  {language === 'hi'
                    ? `${location.district.hi} के लिए तैयार योजना`
                    : `Tailored for ${location.district.en}`}
                </span>
                <h3 className="font-display text-2xl font-bold text-[#263F46]">
                  {aiPlan.planTitle}
                </h3>
                <p className="text-sm text-[#4C6870] leading-relaxed">{aiPlan.strategySummary}</p>
              </div>
              <ListenButton
                id={`ai-plan-${location.id}`}
                title={aiPlan.planTitle}
                text={aiPlanSpeechText}
              />
            </div>

            <div className="space-y-4">
              {aiPlan.priorityOrder.map((step, idx) => {
                const phase = phaseMeta(step.phase);
                const added = addedSteps[`${idx}`];
                return (
                  <div key={`${step.title}-${idx}`} className="sketch-card-soft p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-hand text-lg font-bold text-[#287C91] tabular-nums">
                            0{idx + 1}.
                          </span>
                          <span
                            className={`px-2 py-0.5 text-[11px] font-bold rounded-md border ${phase.bg}`}
                          >
                            {phase.label}
                          </span>
                          <span className="text-[#4C6870] font-medium">{step.costTier}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#4C6870]">{step.whoDoesIt}</span>
                        </div>
                        <h4 className="font-display text-lg font-bold text-[#263F46]">
                          {step.title}
                        </h4>
                      </div>

                      <button
                        type="button"
                        disabled={added}
                        onClick={() => handleSaveStepToProgress(step, idx)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          added
                            ? 'rounded-lg bg-[#9DBB9A]/30 border border-[#4E724C] text-[#263F46]'
                            : 'sketch-btn-secondary'
                        }`}
                      >
                        {added ? <Check className="w-3.5 h-3.5 text-[#4E724C]" /> : <Plus className="w-3.5 h-3.5 text-[#287C91]" />}
                        <span>
                          {added
                            ? language === 'hi'
                              ? 'प्रगति में जोड़ा'
                              : 'Added'
                            : language === 'hi'
                              ? 'प्रगति में जोड़ें'
                              : 'Track Step'}
                        </span>
                      </button>
                    </div>

                    <p className="text-sm text-[#263F46] leading-relaxed">{step.action}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2.5 border-t border-dashed border-[#C8DFDD] text-xs text-[#4C6870]">
                      <p>
                        <strong className="text-[#263F46]">
                          {language === 'hi' ? 'यहाँ क्यों उपयुक्त: ' : 'Why it fits: '}
                        </strong>
                        {step.whyItFits}
                      </p>
                      <p>
                        <strong className="text-[#263F46]">
                          {language === 'hi' ? 'उपयोगी टिप: ' : 'Practical tip: '}
                        </strong>
                        {step.impactTip}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl border-[1.5px] border-dashed border-[#9A5F24] bg-[#FFF8EE] p-4 space-y-1 text-[#263F46]">
                <div className="font-bold text-[#9A5F24]">
                  {language === 'hi' ? 'ध्यान रखने योग्य बात' : 'Local watchout'}
                </div>
                <p className="leading-relaxed text-[#4C6870]">{aiPlan.watchout}</p>
              </div>
              <div className="rounded-xl border-[1.5px] border-dashed border-[#287C91] bg-[#F7FBFA] p-4 space-y-1 text-[#263F46]">
                <div className="font-bold text-[#287C91]">
                  {language === 'hi' ? 'विशेषज्ञ या पंचायत सलाह कब लें' : 'When to consult an expert'}
                </div>
                <p className="leading-relaxed text-[#4C6870]">{aiPlan.whenToAskExpert}</p>
              </div>
            </div>
          </div>
        )}
      </section>

      <SwimmingFishLane />

      {/* 2. District Reference Solution Guide */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold text-[#263F46]">
            {language === 'hi'
              ? `${location.district.hi} के लिए प्रमुख सुझाव`
              : `Regional guide for ${location.district.en}`}
          </h2>
          <SketchSquiggle className="max-w-[160px] text-[#A8C9E2]" />
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {[
            {
              label: language === 'hi' ? 'तत्काल कदम' : 'Immediate',
              val: counts.immediate,
              tone: 'text-[#4E724C]',
              onClick: () => setHorizonFilter('immediate'),
            },
            {
              label: language === 'hi' ? 'मध्यम अवधि' : 'Medium-Term',
              val: counts.medium,
              tone: 'text-[#287C91]',
              onClick: () => setHorizonFilter('medium'),
            },
            {
              label: language === 'hi' ? 'दीर्घकालिक' : 'Long-Term',
              val: counts.long,
              tone: 'text-[#263F46]',
              onClick: () => setHorizonFilter('long'),
            },
            {
              label: language === 'hi' ? 'योजना में सहेजे' : 'Saved in plan',
              val: counts.savedHere,
              tone: 'text-[#9A5F24]',
              onClick: () => navigate('progress'),
            },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className="text-left sketch-card-soft hover:bg-[#EDF6F4] px-4 py-3.5 transition-colors cursor-pointer"
            >
              <div className="text-xs text-[#4C6870]">{item.label}</div>
              <div className={`font-display text-2xl font-bold tabular-nums mt-0.5 ${item.tone}`}>
                {item.val}
              </div>
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {horizonOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setHorizonFilter(opt.value)}
                className={`px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  horizonFilter === opt.value ? 'sketch-btn-primary' : 'sketch-btn-secondary'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs text-[#4C6870] font-medium">
            <span className="shrink-0">{t.solutions.actorLabel}:</span>
            <select
              value={actorFilter}
              onChange={(e) => setActorFilter(e.target.value as 'all' | SolutionActor)}
              className="px-3 py-2 text-xs text-[#263F46] sketch-input cursor-pointer"
            >
              {actorOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Cards */}
        {filtered.length === 0 ? (
          <div className="sketch-card p-10 text-center space-y-3">
            <p className="text-sm text-[#4C6870]">{t.solutions.noMatch}</p>
            <button
              type="button"
              onClick={() => {
                setHorizonFilter('all');
                setActorFilter('all');
              }}
              className="px-4 py-2 text-xs font-bold sketch-btn-primary cursor-pointer"
            >
              {t.actions.clearFilters}
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {filtered.map((rec) => {
              const savedRecord = getSavedRecord(rec.id);
              const isSaved = Boolean(savedRecord);
              const speechText = `${rec.title[language]}. ${rec.simpleExplanation[language]} ${t.solutions.fields.whyHere}: ${rec.whyRelevantHere[language]}. ${t.solutions.fields.benefit}: ${rec.expectedBenefit[language]}`;

              return (
                <article key={rec.id} className="sketch-card p-6 sm:p-7 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#4C6870]">
                        <span className="font-bold text-[#287C91]">
                          {horizonHeading(rec.horizon)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{rec.actors.map((a) => t.solutions.actors[a]).join(', ')}</span>
                        <span aria-hidden="true">·</span>
                        <span>{rec.difficultyLabel[language]}</span>
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#263F46]">
                        {rec.title[language]}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <ListenButton
                        id={`rec-${rec.id}`}
                        title={rec.title[language]}
                        text={speechText}
                      />
                      <button
                        type="button"
                        onClick={() => toggleSaveSolution(rec.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                          isSaved
                            ? 'rounded-xl border-[1.6px] border-[#4E724C] bg-[#9DBB9A]/25 text-[#263F46]'
                            : 'sketch-btn-secondary'
                        }`}
                      >
                        {isSaved ? (
                          <BookmarkCheck className="w-3.5 h-3.5 text-[#4E724C]" />
                        ) : (
                          <Bookmark className="w-3.5 h-3.5 text-[#287C91]" />
                        )}
                        <span>{isSaved ? t.actions.saved : t.actions.save}</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-[#4C6870] leading-relaxed max-w-4xl">
                    {rec.simpleExplanation[language]}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-dashed border-[#C8DFDD] text-xs">
                    <div className="space-y-1">
                      <div className="font-bold text-[#263F46]">{t.solutions.fields.whyHere}</div>
                      <p className="text-[#4C6870] leading-relaxed">{rec.whyRelevantHere[language]}</p>
                    </div>
                    <div className="space-y-1">
                      <div className="font-bold text-[#263F46]">{t.solutions.fields.benefit}</div>
                      <p className="text-[#4C6870] leading-relaxed">{rec.expectedBenefit[language]}</p>
                    </div>
                  </div>

                  {rec.requiresEngineeringOrPermit && (
                    <div className="flex items-start gap-2.5 text-xs text-[#9A5F24] bg-[#FFF8EE] border-[1.5px] border-dashed border-[#9A5F24] rounded-xl px-3.5 py-2.5">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">{t.solutions.fields.engineeringTag}. </span>
                        {rec.engineeringNote && <span>{rec.engineeringNote[language]}</span>}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pt-3 border-t border-dashed border-[#C8DFDD]">
                    <details className="group flex-1">
                      <summary className="inline-flex items-center gap-1.5 text-xs font-bold text-[#287C91] hover:text-[#1F6273] cursor-pointer list-none">
                        <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
                        <span>
                          {language === 'hi'
                            ? 'योजना विवरण (लागत, समय, संसाधन)'
                            : 'Plan details (cost, timeline, resources)'}
                        </span>
                      </summary>
                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs bg-[#F7FBFA] border border-dashed border-[#9DBB9A] rounded-xl p-4">
                        <div className="space-y-1">
                          <div className="font-bold text-[#263F46]">{t.solutions.fields.problem}</div>
                          <p className="text-[#4C6870] leading-relaxed">{rec.problemAddressed[language]}</p>
                        </div>
                        <div className="space-y-1">
                          <div className="font-bold text-[#263F46]">{t.solutions.fields.investment}</div>
                          <p className="text-[#4C6870] leading-relaxed">{rec.investmentCategory[language]}</p>
                        </div>
                        <div className="space-y-1">
                          <div className="font-bold text-[#263F46]">{t.solutions.fields.timeline}</div>
                          <p className="text-[#4C6870] leading-relaxed">{rec.timeline[language]}</p>
                        </div>
                        <div className="space-y-1">
                          <div className="font-bold text-[#263F46]">{t.solutions.fields.responsible}</div>
                          <p className="text-[#4C6870] leading-relaxed">{rec.responsibleParty[language]}</p>
                        </div>
                        <div className="space-y-1">
                          <div className="font-bold text-[#263F46]">{t.solutions.fields.resources}</div>
                          <p className="text-[#4C6870] leading-relaxed">{rec.resourcesRequired[language]}</p>
                        </div>
                        <div className="space-y-1">
                          <div className="font-bold text-[#263F46]">{t.solutions.fields.basis}</div>
                          <p className="text-[#4C6870] leading-relaxed">{rec.triggerRule[language]}</p>
                        </div>
                      </div>
                    </details>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {(['saved', 'planned', 'in_progress', 'completed'] as SolutionStatus[]).map(
                        (st) => {
                          const active = savedRecord?.status === st;
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => updateSolutionStatus(rec.id, st)}
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
                                active
                                  ? 'bg-[#287C91] border-[#263F46] text-[#F7FBFA]'
                                  : 'bg-[#F7FBFA] text-[#4C6870] border-[#C8DFDD] hover:bg-[#DCEFEB]'
                              }`}
                            >
                              {t.solutions.statuses[st]}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom bridge to My Progress */}
      <div className="sketch-card-aqua p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <h3 className="font-display text-xl font-bold text-[#263F46]">
            {language === 'hi' ? 'अपनी योजना की प्रगति पर नज़र रखें' : 'Track your saved plan'}
          </h3>
          <p className="text-xs sm:text-sm text-[#4C6870] leading-relaxed">
            {t.solutions.disclaimer}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('progress')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 sketch-btn-primary text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{language === 'hi' ? 'प्रगति देखें' : 'Open My Progress'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
