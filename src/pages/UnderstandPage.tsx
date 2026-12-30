import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatGeologyLabel, formatStressLabel } from '../engine/waterAnalysis';
import { SKETCH_ASSETS, SketchImage, WaveDivider } from '../components/SketchMotifs';
import { ListenButton } from '../components/VoiceControls';

export const UnderstandPage: React.FC = () => {
  const { t, language, location, locationDisplayName, navigate } = useApp();

  const topics = [
    {
      id: 'topic-gw',
      title: t.understand.topics.groundwater,
      sketch: SKETCH_ASSETS.aquifer,
      sketchAlt: 'Cross-section ink sketch of rain recharging underground water layers',
      body:
        language === 'hi'
          ? `ज़मीन के नीचे रेत और चट्टान की दरारों में जमा पानी किसी बैंक खाते जैसा है। जब हर साल मानसून से अंदर जाने वाले पानी से अधिक पानी बोरवेल से बाहर निकाला जाता है, तो स्तर धीरे-धीरे नीचे चला जाता है। ${location.district.hi} में संदर्भ निकासी स्तर लगभग ${location.groundwater.extractionStagePct}% (${formatStressLabel(location.groundwater.stressCategory).hi}) है।`
          : `Think of underground water like a savings account held inside sand and rock fractures. When borewells pump out more water each year than monsoon rain puts back in, the water table drops step by step. In ${location.district.en}, the reference extraction stage is roughly ${location.groundwater.extractionStagePct}% (${formatStressLabel(location.groundwater.stressCategory).en}).`,
    },
    {
      id: 'topic-rain',
      title: t.understand.topics.rainfall,
      sketch: SKETCH_ASSETS.hero,
      sketchAlt: 'Ink sketch of rain clouds feeding rivers, ponds, and fields',
      body:
        language === 'hi'
          ? `${location.district.hi} में सामान्यतः ${location.rainfall.normalAnnualMm} मिमी बारिश होती है और इसका लगभग ${location.rainfall.monsoonSharePct}% मानसून के कुछ महीनों में बरसता है। यदि बारिश एकसाथ तेज़ी से आए और ज़मीन को सोखने का समय न मिले, तो अधिकतर पानी नालों में बहकर निकल जाता है।`
          : `${location.district.en} receives about ${location.rainfall.normalAnnualMm} mm in a normal year, with roughly ${location.rainfall.monsoonSharePct}% arriving during the monsoon window. When rain arrives in fast heavy bursts without space to slow down, much of it runs off instead of soaking into soil and wells.`,
    },
    {
      id: 'topic-agri',
      title: t.understand.topics.agriculture,
      sketch: SKETCH_ASSETS.farm,
      sketchAlt: 'Ink sketch of drip irrigation, farm pond, and rooftop rainwater tank',
      body:
        language === 'hi'
          ? `खेती किसी भी क्षेत्र की जीवन-रेखा है और ${location.district.hi} की कुल संदर्भ जल माँग में कृषि का हिस्सा लगभग ${location.demand.agricultureSharePct}% है (${location.demand.dominantCrops.hi})। पानी के अनुकूल फ़सलें, मल्चिंग और ड्रिप/स्प्रिंकलर अपनाने से फसल की पैदावार बचाते हुए पंपिंग का दबाव कम किया जा सकता है।`
          : `Farming sustains livelihoods, and in ${location.district.en} agriculture accounts for roughly ${location.demand.agricultureSharePct}% of reference water demand (including ${location.demand.dominantCrops.en}). Matching irrigation timing, mulching, and drip/sprinkler tools to local rainfall eases pumping stress without hurting harvests.`,
    },
    {
      id: 'topic-seasonal',
      title: t.understand.topics.seasonal,
      sketch: null,
      sketchAlt: '',
      body:
        language === 'hi'
          ? `मानसून के तुरंत बाद कुएँ और तालाब भरे दिखते हैं, पर सर्दी और गर्मी के सूखे महीनों में वाष्पीकरण और लगातार उपयोग से स्तर गिरने लगता है। संदर्भ आंकड़ों में यहाँ मानसून से पहले व बाद के बीच लगभग ${location.groundwater.seasonalSwingM} मीटर का उतार-चढ़ाव दिखता है।`
          : `Wells and ponds look reassuring right after the monsoon, yet evaporation and steady pumping during long dry winters and summers pull levels down. Reference indicators here show a typical ${location.groundwater.seasonalSwingM} m swing between pre- and post-monsoon seasons.`,
    },
    {
      id: 'topic-surface',
      title: t.understand.topics.surface,
      sketch: SKETCH_ASSETS.pond,
      sketchAlt: 'Ink sketch of a restored traditional Indian village pond with trees and fish',
      body:
        language === 'hi'
          ? `तालाब, झीलें और नदियाँ सिर्फ़ देखने भर के लिए नहीं होतीं—वे बारिश के पानी को रोककर धीरे-धीरे ज़मीन के नीचे भेजती हैं। ${location.district.hi} में ${location.surfaceWater.map((s) => s.name.hi).slice(0, 2).join(' और ')} जैसे जल स्रोत स्थानीय जल संतुलन में अहम भूमिका निभाते हैं।`
          : `Rivers, lakes, and village ponds act like natural sponges—holding fast rain long enough to seep down into shallow wells. In ${location.district.en}, nearby sources such as ${location.surfaceWater.map((s) => s.name.en).slice(0, 2).join(' and ')} play a steady supporting role in local water security.`,
    },
    {
      id: 'topic-conservation',
      title: t.understand.topics.conservation,
      sketch: SKETCH_ASSETS.watershed,
      sketchAlt: 'Ink sketch of rolling Indian hills, contour trenches, and a small stone check dam',
      body:
        language === 'hi'
          ? `${location.district.hi} की भूमि संरचना '${formatGeologyLabel(location.geology).hi}' प्रकार की है। इसलिए हर जगह एक ही उपाय काम नहीं करता। कहीं तालाबों की सफाई, कहीं छत जल संचयन, तो कहीं ढलानों की सुरक्षा और पेयजल गुणवत्ता जाँच सबसे अधिक उपयोगी होती है।`
          : `Because ${location.district.en} sits on ${formatGeologyLabel(location.geology).en.toLowerCase()}, no single popular structure works everywhere. Depending on slope, rock, and rainfall, pond restoration, rooftop storage, drip irrigation, or spring protection each play a distinct role.`,
    },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-12">
      {/* Header */}
      <div className="space-y-2 pb-6 border-b border-[#C8DFDD] max-w-2xl">
        <p className="text-xs font-medium text-[#287C91]">{locationDisplayName}</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#263F46]">
          {t.understand.title}
        </h1>
        <p className="text-sm sm:text-base text-[#4C6870] leading-relaxed">
          {t.understand.subtitle}
        </p>
      </div>

      {/* Alternating Editorial Story Sections */}
      <div className="space-y-14">
        {topics.map((topic, idx) => {
          const isEven = idx % 2 === 0;
          return (
            <article
              key={topic.id}
              className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center ${
                idx > 0 ? 'pt-12 border-t border-[#DCEFEB]' : ''
              }`}
            >
              <div className={`space-y-4 ${topic.sketch ? 'lg:col-span-6' : 'lg:col-span-8'} ${!isEven && topic.sketch ? 'lg:order-2' : ''}`}>
                <div className="flex items-center gap-3 text-xs font-mono text-[#287C91] tabular-nums">
                  <span>0{idx + 1}</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#263F46]">
                  {topic.title}
                </h2>
                <p className="text-sm sm:text-base text-[#4C6870] leading-relaxed">{topic.body}</p>
                <div className="pt-1">
                  <ListenButton id={topic.id} title={topic.title} text={topic.body} />
                </div>
              </div>

              {topic.sketch ? (
                <div className={`lg:col-span-6 ${!isEven ? 'lg:order-1' : ''}`}>
                  <div className="sketch-card-aqua p-2">
                    <SketchImage
                      src={topic.sketch}
                      alt={topic.sketchAlt}
                      containerClassName="w-full aspect-[4/3] rounded-xl"
                    />
                  </div>
                </div>
              ) : (
                /* Clean hand-drawn SVG seasonal water balance diagram */
                <div className="lg:col-span-4">
                  <div className="sketch-card-aqua p-6 space-y-4">
                    <div className="text-xs font-medium text-[#263F46]">
                      {language === 'hi' ? 'मौसमी जल चक्र (सरल चित्र)' : 'Seasonal cycle (simple view)'}
                    </div>
                    <svg viewBox="0 0 280 120" className="w-full h-auto" aria-hidden="true">
                      <path
                        d="M15 88 C65 88, 95 28, 140 28 C185 28, 215 88, 265 88"
                        fill="none"
                        stroke="#287C91"
                        strokeWidth="2.4"
                      />
                      <path
                        d="M15 88 C65 88, 95 28, 140 28 C185 28, 215 88, 265 88 L265 100 L15 100 Z"
                        fill="#A8C9E2"
                        fillOpacity="0.28"
                      />
                      <circle cx="48" cy="78" r="4" fill="#E9B982" />
                      <circle cx="140" cy="28" r="4.5" fill="#287C91" />
                      <circle cx="232" cy="78" r="4" fill="#9DBB9A" />
                      <text x="16" y="114" fontSize="10" fill="#4C6870">
                        {language === 'hi' ? 'गर्मी (कम)' : 'Summer (low)'}
                      </text>
                      <text x="108" y="16" fontSize="10" fill="#287C91" fontWeight="600">
                        {language === 'hi' ? 'मानसून (भराव)' : 'Monsoon (peak)'}
                      </text>
                      <text x="200" y="114" fontSize="10" fill="#4C6870">
                        {language === 'hi' ? 'सर्दी (उपयोग)' : 'Winter (use)'}
                      </text>
                    </svg>
                    <p className="text-xs text-[#4C6870] tabular-nums">
                      {language === 'hi'
                        ? `संदर्भ उतार-चढ़ाव: लगभग ${location.groundwater.seasonalSwingM} मीटर`
                        : `Reference seasonal swing: ~${location.groundwater.seasonalSwingM} m`}
                    </p>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Next Step Bridge */}
      <div className="sketch-card-aqua p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <WaveDivider className="max-w-[140px]" />
          <h3 className="font-display text-2xl font-bold text-[#263F46]">
            {language === 'hi' ? 'अब व्यावहारिक समाधान देखें' : 'Ready to explore practical solutions?'}
          </h3>
          <p className="text-sm text-[#4C6870]">
            {language === 'hi'
              ? `${location.district.hi} की परिस्थितियों से जुड़े तत्काल, मध्यम और दीर्घकालिक सुझाव देखें और सुनें।`
              : `Review immediate, medium-term, and long-term actions matched to ${location.district.en}.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('my-water')}
            className="px-4 py-2.5 sketch-btn-secondary text-sm font-semibold whitespace-nowrap cursor-pointer"
          >
            {t.nav.myWater}
          </button>
          <button
            type="button"
            onClick={() => navigate('solutions')}
            className="inline-flex items-center gap-2 px-5 py-2.5 sketch-btn-primary text-sm font-bold whitespace-nowrap cursor-pointer"
          >
            <span>{language === 'hi' ? 'कार्ययोजना देखें' : 'Build Action Plan'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
