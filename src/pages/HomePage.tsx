import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  Compass,
  Droplets,
  MapPin,
  Search,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INDIA_LOCATIONS } from '../data/indiaLocations';
import { formatStressLabel } from '../engine/waterAnalysis';
import { IndiaMap } from '../components/IndiaMap';
import {
  SKETCH_ASSETS,
  SketchArrow,
  SketchImage,
  SketchSquiggle,
  SwimmingFishLane,
} from '../components/SketchMotifs';

export const HomePage: React.FC = () => {
  const {
    t,
    language,
    navigate,
    setSelectedLocation,
    location,
    recommendations,
    openLocationModal,
  } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const quickMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const list: Array<{ label: string; sub: string; locId: string; blockId?: string }> = [];
    for (const loc of INDIA_LOCATIONS) {
      if (
        loc.district.en.toLowerCase().includes(q) ||
        loc.district.hi.toLowerCase().includes(q) ||
        loc.state.en.toLowerCase().includes(q) ||
        loc.state.hi.toLowerCase().includes(q) ||
        (loc.jalBoardMetrics && ('jal board'.includes(q) || 'djb'.includes(q)))
      ) {
        list.push({
          label: `${loc.district[language]}, ${loc.state[language]}`,
          sub: loc.agroClimaticZone[language],
          locId: loc.id,
        });
      }
      for (const blk of loc.blocks) {
        if (blk.name.en.toLowerCase().includes(q) || blk.name.hi.toLowerCase().includes(q)) {
          list.push({
            label: `${blk.name[language]}, ${loc.district[language]}`,
            sub: loc.state[language],
            locId: loc.id,
            blockId: blk.id,
          });
        }
        for (const vil of blk.villages) {
          if (vil.name.en.toLowerCase().includes(q) || vil.name.hi.toLowerCase().includes(q)) {
            list.push({
              label: `${vil.name[language]} (${loc.district[language]})`,
              sub: `${blk.name[language]}, ${loc.state[language]}`,
              locId: loc.id,
              blockId: blk.id,
            });
          }
        }
      }
    }
    return list.slice(0, 8);
  }, [searchQuery, language]);

  const previewLayers = useMemo(
    () => ({
      rainfall: true,
      groundwater: false,
      stress: true,
      rivers: true,
      dams: true,
      agri: false,
    }),
    []
  );

  const immediateCount = recommendations.filter((r) => r.horizon === 'immediate').length;
  const mediumCount = recommendations.filter((r) => r.horizon === 'medium').length;
  const longCount = recommendations.filter((r) => r.horizon === 'long').length;

  const journeyCards = [
    {
      step: '01',
      icon: Droplets,
      title: language === 'hi' ? 'अपने पानी को जानें' : 'Understand your water',
      desc:
        language === 'hi'
          ? 'स्थानीय बारिश, भूजल गहराई, तालाब-नदियाँ और खेती की माँग को सरल भाषा में देखें।'
          : 'See local rainfall, groundwater trends, nearby ponds, and farm demand in plain language.',
      action: language === 'hi' ? 'विश्लेषण खोलें' : 'Open My Water',
      route: 'my-water' as const,
    },
    {
      step: '02',
      icon: Compass,
      title: language === 'hi' ? 'व्यावहारिक योजना बनाएँ' : 'Plan with NIRA AI',
      desc:
        language === 'hi'
          ? 'अपनी स्थिति बताकर NIRA से तत्काल, मध्यम और दीर्घकालिक कार्ययोजना पाएँ।'
          : 'Share your goal and get a custom step-by-step plan tailored to your district’s soil, rain, and stress.',
      action: language === 'hi' ? 'योजना बनाएँ' : 'Create My Plan',
      route: 'solutions' as const,
    },
    {
      step: '03',
      icon: BookmarkCheck,
      title: language === 'hi' ? 'प्रगति दर्ज रखें' : 'Track progress over time',
      desc:
        language === 'hi'
          ? 'चुने गए उपाय सहेजें, उन्हें सुनें और सामुदायिक कार्यों का साफ़ रिकॉर्ड रखें।'
          : 'Save chosen steps, listen in English or Hindi, and log real field updates.',
      action: language === 'hi' ? 'प्रगति देखें' : 'Open Progress',
      route: 'progress' as const,
    },
  ];

  return (
    <div>
      {/* 1. Calm sketchy Hero — single clear purpose & search action */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-10 lg:pt-14 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h1 className="font-display text-[clamp(2.2rem,4vw,3.35rem)] leading-[1.15] font-bold text-[#263F46] tracking-tight">
              {language === 'hi' ? (
                <>
                  <span className="block sm:inline">अपने पानी को समझें।</span>{' '}
                  <span className="relative inline-block whitespace-nowrap text-[#287C91] text-[clamp(1.55rem,7.2vw,2.2rem)] sm:text-[1em]">
                    सही योजना बनाएँ।
                    <SketchSquiggle className="absolute -bottom-2 left-0 text-[#9DBB9A]" />
                  </span>
                </>
              ) : (
                <>
                  <span className="block sm:inline">Know your water.</span>{' '}
                  <span className="relative inline-block whitespace-nowrap text-[#287C91] text-[clamp(1.3rem,6.6vw,2.2rem)] sm:text-[1em]">
                    Plan your next step.
                    <SketchSquiggle className="absolute -bottom-2 left-0 text-[#9DBB9A]" />
                  </span>
                </>
              )}
            </h1>
            <p className="text-base sm:text-lg text-[#4C6870] leading-relaxed max-w-lg">
              {language === 'hi'
                ? 'अपना ज़िला या प्रखंड चुनें—NIRA स्थानीय जल स्थिति समझाकर व्यावहारिक कार्ययोजना तैयार करता है।'
                : 'Enter your district or block and NIRA turns local water conditions into a clear, hand-tailored action plan.'}
            </p>

            {/* Sketchy search bar */}
            <div className="relative max-w-lg pt-1">
              <div className="flex items-center bg-white border-[2px] border-[#263F46] rounded-[14px_18px_13px_17px] shadow-[3.5px_3.5px_0_#C8DFDD] overflow-hidden">
                <Search className="w-4 h-4 text-[#287C91] ml-4 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setTimeout(() => setFocused(false), 180)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.home.searchPlaceholder}
                  aria-label={t.home.searchPlaceholder}
                  className="w-full px-3 py-3.5 text-sm text-[#263F46] placeholder:text-[#4C6870]/70 bg-transparent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (quickMatches[0]) {
                      setSelectedLocation({
                        locationId: quickMatches[0].locId,
                        blockId: quickMatches[0].blockId,
                      });
                    }
                    navigate('my-water');
                  }}
                  className="px-5 py-3.5 text-sm font-bold bg-[#287C91] hover:bg-[#1F6273] text-[#F7FBFA] border-l-[2px] border-[#263F46] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  {language === 'hi' ? 'शुरू करें' : 'Start Planning'}
                </button>
              </div>

              {focused && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-2 sketch-card-soft z-20 divide-y divide-dashed divide-[#C8DFDD] overflow-hidden">
                  {quickMatches.length === 0 ? (
                    <div className="px-4 py-3 text-xs text-[#4C6870]">{t.locationModal.noMatches}</div>
                  ) : (
                    quickMatches.map((m, idx) => (
                      <button
                        key={`${m.locId}-${m.blockId ?? ''}-${idx}`}
                        type="button"
                        onMouseDown={() => {
                          setSelectedLocation({ locationId: m.locId, blockId: m.blockId });
                          setSearchQuery('');
                          navigate('my-water');
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-[#DCEFEB]/65 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#263F46]">{m.label}</div>
                          <div className="text-xs text-[#4C6870]">{m.sub}</div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#287C91] shrink-0" />
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Quiet current-region link + playful hand-drawn arrow */}
            <div className="flex items-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={openLocationModal}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#4C6870] hover:text-[#287C91] transition-colors cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-[#287C91]" />
                <span>
                  {language === 'hi' ? 'वर्तमान क्षेत्र:' : 'Currently viewing:'}{' '}
                  <strong className="font-bold text-[#263F46]">
                    {location.district[language]}, {location.state[language]}
                  </strong>
                </span>
              </button>
              <SketchArrow direction="down-right" className="hidden sm:block opacity-85" />
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="sketch-card-aqua p-2.5 sm:p-3">
              <SketchImage
                src={SKETCH_ASSETS.hero}
                alt="Hand-drawn ink sketch of a calm Indian river, village well, pond, terraced fields, and rain cloud"
                containerClassName="w-full aspect-[16/10] sm:aspect-[16/9] rounded-xl"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Swimming hand-drawn fish lane separating Hero and Journey */}
      <SwimmingFishLane className="max-w-[1200px] mx-auto px-4" />

      {/* 2. Clear 3-Step Sketchy Journey with flowing animated arrows */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] gap-5 items-stretch">
          {journeyCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <React.Fragment key={card.step}>
                <button
                  type="button"
                  onClick={() => navigate(card.route)}
                  className="text-left group sketch-card hover:bg-[#EDF6F4] p-6 flex flex-col justify-between gap-5 transition-colors cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#DCEFEB] border-[1.6px] border-[#263F46]">
                        <Icon className="w-4 h-4 text-[#287C91]" strokeWidth={2} />
                      </span>
                      <span className="font-hand text-xl font-bold text-[#287C91] tabular-nums">
                        #{card.step}
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#263F46]">
                      {card.title}
                    </h2>
                    <p className="text-sm text-[#4C6870] leading-relaxed">{card.desc}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#287C91] group-hover:text-[#1F6273]">
                    <span>{card.action}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </button>
                {idx < 2 && (
                  <div className="hidden md:flex items-center justify-center">
                    <SketchArrow direction="right" className="w-11 h-6" />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </section>

      {/* 3. Current Region Planning Snapshot */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="sketch-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <p className="font-hand text-lg text-[#287C91]">
                {language === 'hi' ? 'चयनित क्षेत्र की कार्ययोजना' : 'Current planning snapshot'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#263F46]">
                {location.district[language]}, {location.state[language]}
              </h2>
              <p className="text-sm sm:text-base text-[#4C6870] leading-relaxed max-w-xl">
                {language === 'hi'
                  ? 'NIRA बारिश, भूजल दबाव, मिट्टी व खेती की माँग देखकर हर क्षेत्र के लिए अलग कदम सुझाता है।'
                  : 'Rather than generic advice, NIRA weighs local rainfall, groundwater stress, geology, and farm demand to organize practical steps by urgency.'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t-[1.6px] border-dashed border-[#9DBB9A]">
              <div>
                <div className="text-xs text-[#4C6870]">
                  {language === 'hi' ? 'सामान्य वर्षा' : 'Annual rain'}
                </div>
                <div className="font-display text-xl font-bold text-[#263F46] tabular-nums mt-0.5">
                  {location.rainfall.normalAnnualMm} mm
                </div>
              </div>
              <div>
                <div className="text-xs text-[#4C6870]">
                  {language === 'hi' ? 'भूजल स्थिति' : 'Groundwater'}
                </div>
                <div className="font-display text-lg font-bold text-[#287C91] mt-1">
                  {formatStressLabel(location.groundwater.stressCategory)[language]}
                </div>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <div className="text-xs text-[#4C6870]">
                  {language === 'hi' ? 'तैयार सुझाव' : 'Ready actions'}
                </div>
                <div className="font-display text-xl font-bold text-[#4E724C] tabular-nums mt-0.5">
                  {recommendations.length}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#4C6870]">
              <span>
                <strong className="text-[#263F46] tabular-nums">{immediateCount}</strong>{' '}
                {language === 'hi' ? 'तत्काल' : 'immediate'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="text-[#263F46] tabular-nums">{mediumCount}</strong>{' '}
                {language === 'hi' ? 'मध्यम अवधि' : 'medium-term'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="text-[#263F46] tabular-nums">{longCount}</strong>{' '}
                {language === 'hi' ? 'दीर्घकालिक' : 'long-term'}
              </span>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('solutions')}
                className="inline-flex items-center gap-2 px-5 py-2.5 sketch-btn-primary text-sm font-bold cursor-pointer"
              >
                <span>{language === 'hi' ? 'AI कार्ययोजना बनाएँ' : 'Open AI Action Plan'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('understand')}
                className="text-sm font-semibold text-[#4C6870] hover:text-[#287C91] underline decoration-dashed underline-offset-4 transition-colors cursor-pointer"
              >
                {t.actions.understandWhy}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="sketch-card-aqua p-2">
              <SketchImage
                src={SKETCH_ASSETS.aquifer}
                alt="Ink sketch showing rain filtering down through soil and trees into an underground aquifer"
                containerClassName="w-full aspect-[4/3] rounded-xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Regional Heatmap Preview (single clean map entry point) */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 order-2 lg:order-1">
            <div className="sketch-card p-2">
              <IndiaMap
                language={language}
                selectedLocationId={location.id}
                activeLayers={previewLayers}
                onSelectLocation={(id) => setSelectedLocation({ locationId: id })}
                compact
                heightClass="h-[340px] sm:h-[380px]"
              />
            </div>
          </div>

          <div className="lg:col-span-5 order-1 lg:order-2 space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#263F46]">
                {language === 'hi' ? 'क्षेत्रों की तुलना करें' : 'Compare regions across India'}
              </h2>
              <SketchSquiggle className="max-w-[150px] text-[#A8C9E2]" />
            </div>
            <p className="text-sm sm:text-base text-[#4C6870] leading-relaxed">
              {language === 'hi'
                ? 'मानचित्र पर वर्षा, भूजल दबाव, नदियों और कृषि माँग की परतें देखकर किसी भी क्षेत्र को चुनें।'
                : 'Switch between rainfall, groundwater stress, rivers, dams, and farm demand heatmaps to see how water differs by region.'}
            </p>
            <button
              type="button"
              onClick={() => navigate('map')}
              className="inline-flex items-center gap-2 px-5 py-2.5 sketch-btn-secondary text-sm font-bold cursor-pointer"
            >
              <span>{language === 'hi' ? 'पूरा मानचित्र खोलें' : 'Open Interactive Map'}</span>
              <ArrowRight className="w-4 h-4 text-[#287C91]" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
