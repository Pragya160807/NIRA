import {
  AnalysisSummaryItem,
  LocationProfile,
  LocalizedText,
  WaterAnalysisResult,
} from '../types/water';

export function formatStressLabel(category: LocationProfile['groundwater']['stressCategory']): LocalizedText {
  switch (category) {
    case 'safe':
      return { en: 'Safe', hi: 'सुरक्षित' };
    case 'semi-critical':
      return { en: 'Semi-critical', hi: 'अर्ध-गंभीर' };
    case 'critical':
      return { en: 'Critical', hi: 'गंभीर' };
    case 'over-exploited':
      return { en: 'Over-exploited', hi: 'अत्यधिक दोहित' };
  }
}

export function formatGeologyLabel(geology: LocationProfile['geology']): LocalizedText {
  switch (geology) {
    case 'alluvial':
      return { en: 'Alluvial soil & sand plains', hi: 'जलोढ़ मिट्टी व रेत का मैदान' };
    case 'hard-rock':
      return { en: 'Hard crystalline rock', hi: 'कठोर चट्टानी क्षेत्र' };
    case 'basalt':
      return { en: 'Deccan basalt rock', hi: 'बेसाल्ट चट्टानी पठार' };
    case 'arid-sandy':
      return { en: 'Semi-arid sandy & fractured zones', hi: 'अर्ध-शुष्क रेतीला व दरारयुक्त क्षेत्र' };
    case 'coastal':
      return { en: 'Coastal sediments', hi: 'तटीय क्षेत्र' };
    case 'laterite-hill':
      return { en: 'Laterite highland slopes', hi: 'लैटेराइट पहाड़ी ढलान' };
  }
}

/**
 * Transparent rule-based water analysis engine.
 * Every statement is calculated directly from the provided district reference dataset.
 */
export function analyseLocationWater(loc: LocationProfile): WaterAnalysisResult {
  const gwHist = loc.groundwater.history;
  const firstGw = gwHist[0];
  const lastGw = gwHist[gwHist.length - 1];
  const gwTrendChangeM = Number((lastGw.postMonsoonM - firstGw.postMonsoonM).toFixed(1));

  const ann = loc.rainfall.annualTrend;
  const recent3 = ann.slice(-3).reduce((s, p) => s + p.totalMm, 0) / 3;
  const rainTrendPct = Math.round(((recent3 - loc.rainfall.normalAnnualMm) / loc.rainfall.normalAnnualMm) * 100);

  // Rule 1: Groundwater stress
  const gwLevel: 'low' | 'moderate' | 'high' =
    loc.groundwater.stressCategory === 'safe'
      ? 'low'
      : loc.groundwater.stressCategory === 'semi-critical'
        ? 'moderate'
        : 'high';

  // Rule 2: Seasonal shortage risk
  const shortageLevel: 'low' | 'moderate' | 'high' =
    loc.rainfall.normalAnnualMm < 700 || loc.groundwater.seasonalSwingM >= 4.2 || loc.rainfall.monsoonSharePct >= 85
      ? loc.groundwater.stressCategory === 'safe'
        ? 'moderate'
        : 'high'
      : loc.groundwater.seasonalSwingM >= 2.8
        ? 'moderate'
        : 'low';

  // Rule 3: Rainfall variability
  const rainVarLevel = loc.rainfall.variabilityIndex;

  // Rule 4: Agricultural demand
  const agriLevel: 'low' | 'moderate' | 'high' =
    loc.demand.agricultureSharePct >= 75
      ? 'high'
      : loc.demand.agricultureSharePct >= 60
        ? 'moderate'
        : 'low';

  // Rule 5: Surface water availability
  const perennialCount = loc.surfaceWater.filter(
    (s) => s.type === 'dam' || s.type === 'reservoir'
  ).length;
  const nearestKm = loc.surfaceWater.reduce((m, s) => Math.min(m, s.approxDistanceKm), 999);
  const surfaceLevel: 'low' | 'moderate' | 'high' =
    nearestKm <= 12 && perennialCount >= 1
      ? 'low' // low risk = good availability
      : loc.surfaceWater.length >= 2 && nearestKm <= 25
        ? 'moderate'
        : 'high';

  // Rule 6: Conservation opportunity
  const conservationLevel: 'low' | 'moderate' | 'high' =
    loc.groundwater.rechargePotential === 'high' || loc.rainfall.normalAnnualMm >= 750
      ? 'high'
      : 'moderate';

  const dimensions: AnalysisSummaryItem[] = [
    {
      key: 'gw_stress',
      label: { en: 'Groundwater stress', hi: 'भूजल दबाव' },
      level: gwLevel,
      levelText: formatStressLabel(loc.groundwater.stressCategory),
      note: {
        en:
          gwTrendChangeM > 0.5
            ? `Reference post-monsoon water table moved roughly ${gwTrendChangeM} m deeper from ${firstGw.year} to ${lastGw.year}.`
            : `Reference post-monsoon water table stayed relatively steady (${gwTrendChangeM >= 0 ? '+' : ''}${gwTrendChangeM} m change between ${firstGw.year} and ${lastGw.year}).`,
        hi:
          gwTrendChangeM > 0.5
            ? `${firstGw.year} से ${lastGw.year} के बीच संदर्भ मानसून-बाद जल स्तर लगभग ${gwTrendChangeM} मीटर गहरा हुआ।`
            : `${firstGw.year} से ${lastGw.year} के बीच संदर्भ जल स्तर लगभग स्थिर रहा (${gwTrendChangeM >= 0 ? '+' : ''}${gwTrendChangeM} मी. बदलाव)।`,
      },
      ruleBasis: {
        en: `Stage of extraction ${loc.groundwater.extractionStagePct}% (${firstGw.year}–${lastGw.year} reference).`,
        hi: `निकासी स्तर ${loc.groundwater.extractionStagePct}% (${firstGw.year}–${lastGw.year} संदर्भ)।`,
      },
    },
    {
      key: 'seasonal_risk',
      label: { en: 'Seasonal water-shortage risk', hi: 'मौसमी जल संकट जोखिम' },
      level: shortageLevel,
      levelText:
        shortageLevel === 'high'
          ? { en: 'High in summer', hi: 'गर्मियों में अधिक' }
          : shortageLevel === 'moderate'
            ? { en: 'Moderate', hi: 'मध्यम' }
            : { en: 'Lower', hi: 'कम' },
      note: {
        en: `${loc.rainfall.monsoonSharePct}% of normal rainfall arrives during monsoon, with a typical ${loc.groundwater.seasonalSwingM} m pre- to post-monsoon swing.`,
        hi: `कुल वर्षा का ${loc.rainfall.monsoonSharePct}% मानसून में होता है और मौसमी जल-स्तर बदलाव लगभग ${loc.groundwater.seasonalSwingM} मीटर है।`,
      },
      ruleBasis: {
        en: `Monsoon share ≥85%, annual rain <700 mm, or seasonal swing ≥4.2 m raises risk.`,
        hi: `मानसून हिस्सा ≥85%, वार्षिक वर्षा <700 मिमी या बदलाव ≥4.2 मी. से जोखिम बढ़ता है।`,
      },
    },
    {
      key: 'rain_var',
      label: { en: 'Rainfall variability', hi: 'वर्षा की अस्थिरता' },
      level: rainVarLevel,
      levelText:
        rainVarLevel === 'high'
          ? { en: 'High', hi: 'अधिक' }
          : rainVarLevel === 'moderate'
            ? { en: 'Moderate', hi: 'मध्यम' }
            : { en: 'Low', hi: 'कम' },
      note: {
        en: `Recent 3-year reference average is ${Math.abs(rainTrendPct)}% ${rainTrendPct >= 0 ? 'above' : 'below'} the ${loc.rainfall.normalAnnualMm} mm normal.`,
        hi: `पिछले 3 वर्षों का संदर्भ औसत ${loc.rainfall.normalAnnualMm} मिमी सामान्य से लगभग ${Math.abs(rainTrendPct)}% ${rainTrendPct >= 0 ? 'अधिक' : 'कम'} रहा।`,
      },
      ruleBasis: {
        en: `Compared 3-year recent mean (${Math.round(recent3)} mm) against normal annual baseline.`,
        hi: `3-वर्षीय औसत (${Math.round(recent3)} मिमी) की सामान्य वार्षिक वर्षा से तुलना।`,
      },
    },
    {
      key: 'agri_demand',
      label: { en: 'Agricultural demand', hi: 'कृषि जल माँग' },
      level: agriLevel,
      levelText:
        agriLevel === 'high'
          ? { en: `High (${loc.demand.agricultureSharePct}%)`, hi: `अधिक (${loc.demand.agricultureSharePct}%)` }
          : agriLevel === 'moderate'
            ? { en: `Moderate (${loc.demand.agricultureSharePct}%)`, hi: `मध्यम (${loc.demand.agricultureSharePct}%)` }
            : { en: `Lower (${loc.demand.agricultureSharePct}%)`, hi: `कम (${loc.demand.agricultureSharePct}%)` },
      note: {
        en: `Major crops include ${loc.demand.dominantCrops.en}. Small irrigation improvements can ease peak pumping pressure.`,
        hi: `प्रमुख फ़सलों में ${loc.demand.dominantCrops.hi} शामिल हैं। सिंचाई सुधार से पंपिंग दबाव घट सकता है।`,
      },
      ruleBasis: {
        en: `Agriculture share ≥75% flagged as high demand.`,
        hi: `कृषि हिस्सा ≥75% होने पर उच्च माँग श्रेणी।`,
      },
    },
    {
      key: 'surface_avail',
      label: { en: 'Surface-water buffering', hi: 'सतही जल उपलब्धता' },
      level: surfaceLevel,
      levelText:
        surfaceLevel === 'low'
          ? { en: 'Helpful nearby access', hi: 'आसपास सहायक स्रोत' }
          : surfaceLevel === 'moderate'
            ? { en: 'Limited / seasonal', hi: 'सीमित / मौसमी' }
            : { en: 'Scarce nearby', hi: 'आसपास कम उपलब्ध' },
      note: {
        en: `${loc.surfaceWater.length} mapped reference water bodies; closest listed source is roughly ${nearestKm} km away.`,
        hi: `${loc.surfaceWater.length} संदर्भ जल स्रोत दर्ज हैं; सबसे नज़दीकी स्रोत लगभग ${nearestKm} किमी दूर है।`,
      },
      ruleBasis: {
        en: `Based on distance to nearest river/tank/reservoir in reference layer.`,
        hi: `संदर्भ परत में सबसे नज़दीकी नदी/तालाब/जलाशय की दूरी के आधार पर।`,
      },
    },
    {
      key: 'opportunities',
      label: { en: 'Conservation potential', hi: 'जल संरक्षण अवसर' },
      level: conservationLevel === 'high' ? 'low' : 'moderate',
      levelText:
        loc.groundwater.rechargePotential === 'high'
          ? { en: 'Strong potential', hi: 'अच्छी संभावना' }
          : { en: 'Focused local potential', hi: 'लक्षित स्थानीय संभावना' },
      note: {
        en:
          loc.terrain === 'hills'
            ? 'Slowing runoff gently and protecting natural springs works best on sloped ground.'
            : loc.geology === 'hard-rock' || loc.geology === 'basalt'
              ? 'Traditional ponds, field bunds, and shallow recharge help capture rain before it runs off.'
              : 'Demand reduction, leak repair, and structured rainwater recharge complement local soils.',
        hi:
          loc.terrain === 'hills'
            ? 'ढलान वाले क्षेत्र में बहाव को धीरे करना और प्राकृतिक झरनों की सुरक्षा सबसे उपयोगी है।'
            : loc.geology === 'hard-rock' || loc.geology === 'basalt'
              ? 'पारंपरिक तालाब, मेड़बंदी और उथले रिचार्ज से बहता पानी सहेजा जा सकता है।'
              : 'रिसाव रोकथाम, कम जल वाली सिंचाई और वर्षा जल संचयन स्थानीय मिट्टी के अनुकूल हैं।',
      },
      ruleBasis: {
        en: `Derived from terrain (${loc.terrain}) and geology (${loc.geology}).`,
        hi: `भूभाग (${loc.terrain}) व भू-संरचना (${loc.geology}) के आधार पर।`,
      },
    },
  ];

  const opportunities: LocalizedText[] = [];
  if (loc.rainfall.monsoonSharePct >= 75) {
    opportunities.push({
      en: 'Capture concentrated monsoon rainfall through rooftop harvesting and maintained village ponds.',
      hi: 'छत वर्षा जल संचयन और साफ़ ग्राम तालाबों के ज़रिये मानसून की वर्षा को सहेजा जा सकता है।',
    });
  }
  if (loc.demand.agricultureSharePct >= 65) {
    opportunities.push({
      en: 'Pair irrigation scheduling, mulching, and micro-irrigation with crop choices suited to local rain.',
      hi: 'सही सिंचाई समय, मल्चिंग और ड्रिप/स्प्रिंकलर के साथ स्थानीय बारिश के अनुकूल फ़सलें अपनाएँ।',
    });
  }
  if (loc.surfaceWater.some((s) => s.type === 'pond' || s.type === 'lake')) {
    opportunities.push({
      en: 'Keep inlet channels open and remove silt from nearby community ponds before the monsoon arrives.',
      hi: 'मानसून से पहले आसपास के तालाबों की नालियाँ खोलें और गाद की सफाई करें।',
    });
  }
  if (loc.groundwater.stressCategory === 'safe' && (loc.terrain === 'hills' || loc.terrain === 'floodplain')) {
    opportunities.push({
      en: 'Prioritise water-quality checks, spring/wetland protection, and safe elevated storage rather than deep digging.',
      hi: 'गहरी खुदाई के बजाय जल गुणवत्ता जाँच, झरनों/आर्द्रभूमि की रक्षा और सुरक्षित भंडारण को प्राथमिकता दें।',
    });
  }

  const watchouts: LocalizedText[] = [];
  if (gwLevel === 'high') {
    watchouts.push({
      en: 'Reference extraction exceeds sustainable recharge; deeper borewells alone usually worsen community stress.',
      hi: 'संदर्भ निकासी पुनर्भरण से अधिक है; केवल गहरे बोरवेल करने से पूरे क्षेत्र का संकट बढ़ता है।',
    });
  }
  if (loc.terrain === 'hills') {
    watchouts.push({
      en: 'On steep slopes, deep recharge pits require geotechnical review to prevent slope instability.',
      hi: 'तेज़ ढलान पर गहरे रिचार्ज गड्ढे बनाने से पहले भू-तकनीकी विशेषज्ञ की जाँच ज़रूरी है।',
    });
  }
  watchouts.push({
    en: 'Always confirm village-level conditions with local field inspection before committing funds to construction.',
    hi: 'किसी भी निर्माण कार्य पर पैसा लगाने से पहले स्थानीय स्तर पर ज़मीनी जाँच अवश्य करें।',
  });

  const headline: LocalizedText =
    loc.groundwater.stressCategory === 'over-exploited'
      ? {
          en: 'High groundwater pressure calls for demand restraint and steady recharge.',
          hi: 'उच्च भूजल दबाव के कारण पानी की बचत और पुनर्भरण दोनों ज़रूरी हैं।',
        }
      : loc.groundwater.stressCategory === 'critical'
        ? {
            en: 'Seasonal swings and heavy demand make local storage and careful irrigation essential.',
            hi: 'मौसमी उतार-चढ़ाव और अधिक माँग के कारण स्थानीय भंडारण व समझदारी भरी सिंचाई आवश्यक है।',
          }
        : loc.groundwater.stressCategory === 'semi-critical'
          ? {
              en: 'Traditional tanks and mindful water use can keep seasonal shortages manageable.',
              hi: 'पारंपरिक तालाब और संयमित उपयोग से मौसमी जल संकट को काफ़ी हद तक संभाला जा सकता है।',
            }
          : {
              en: 'Overall water quantity appears safer—focus on drainage, quality, and dry-spell buffers.',
              hi: 'कुल जल उपलब्धता अपेक्षाकृत सुरक्षित है—अब निकासी, गुणवत्ता और सूखे महीनों के भंडारण पर ध्यान दें।',
            };

  const isUrban = Boolean(loc.jalBoardMetrics) || loc.demand.domesticSharePct >= 65;

  const overviewParagraph: LocalizedText = isUrban && loc.jalBoardMetrics
    ? {
        en: `${loc.district.en} receives around ${loc.rainfall.normalAnnualMm} mm of rain annually (${loc.rainfall.monsoonSharePct}% during monsoon). Reference indicators classify groundwater as ${formatStressLabel(loc.groundwater.stressCategory).en.toLowerCase()} (~${loc.groundwater.extractionStagePct}% extraction), while domestic supply represents ${loc.demand.domesticSharePct}% of total demand. Under ${loc.jalBoardMetrics.zoneLabel.en}, supply is roughly ${loc.jalBoardMetrics.waterSupplyMld} MLD against ${loc.jalBoardMetrics.demandMld} MLD estimated demand (${loc.jalBoardMetrics.pipedCoveragePct}% piped coverage, reference demonstration metrics).`,
        hi: `${loc.district.hi} में सामान्यतः लगभग ${loc.rainfall.normalAnnualMm} मिमी वार्षिक वर्षा होती है (${loc.rainfall.monsoonSharePct}% मानसून में)। संदर्भ संकेतकों के अनुसार भूजल '${formatStressLabel(loc.groundwater.stressCategory).hi}' श्रेणी में है (~${loc.groundwater.extractionStagePct}% निकासी) और कुल माँग का ${loc.demand.domesticSharePct}% घरेलू उपयोग है। ${loc.jalBoardMetrics.zoneLabel.hi} के प्रदर्शन संकेतकों में लगभग ${loc.jalBoardMetrics.waterSupplyMld} MLD आपूर्ति बनाम ${loc.jalBoardMetrics.demandMld} MLD माँग (${loc.jalBoardMetrics.pipedCoveragePct}% पाइपलाइन कवरेज) दर्ज है।`,
      }
    : {
        en: `${loc.district.en} receives around ${loc.rainfall.normalAnnualMm} mm of rain in a normal year, with ${loc.rainfall.monsoonSharePct}% arriving during the monsoon. Reference indicators classify groundwater as ${formatStressLabel(loc.groundwater.stressCategory).en.toLowerCase()} (estimated ${loc.groundwater.extractionStagePct}% extraction stage), while agriculture accounts for roughly ${loc.demand.agricultureSharePct}% of total demand. These are district-level demonstration indicators meant to guide calm local conversations—not exact village readings.`,
        hi: `${loc.district.hi} में सामान्यतः लगभग ${loc.rainfall.normalAnnualMm} मिमी वार्षिक वर्षा होती है, जिसका ${loc.rainfall.monsoonSharePct}% मानसून के दौरान बरसता है। संदर्भ संकेतकों के अनुसार भूजल स्थिति '${formatStressLabel(loc.groundwater.stressCategory).hi}' श्रेणी में है (अनुमानित निकासी ${loc.groundwater.extractionStagePct}%), और कुल जल माँग का लगभग ${loc.demand.agricultureSharePct}% कृषि में उपयोग होता है। ये ज़िला-स्तरीय प्रदर्शन संकेतक हैं, गाँव के सटीक माप नहीं।`,
      };

  const ruleTrace: LocalizedText[] = [
    {
      en: `Groundwater rule: extraction ${loc.groundwater.extractionStagePct}% → classified "${formatStressLabel(loc.groundwater.stressCategory).en}".`,
      hi: `भूजल नियम: निकासी ${loc.groundwater.extractionStagePct}% → "${formatStressLabel(loc.groundwater.stressCategory).hi}" श्रेणी।`,
    },
    {
      en: `Rainfall rule: normal ${loc.rainfall.normalAnnualMm} mm, ${loc.rainfall.monsoonSharePct}% monsoon concentration → ${rainVarLevel} variability.`,
      hi: `वर्षा नियम: सामान्य ${loc.rainfall.normalAnnualMm} मिमी, मानसून हिस्सा ${loc.rainfall.monsoonSharePct}% → ${rainVarLevel === 'high' ? 'अधिक' : rainVarLevel === 'moderate' ? 'मध्यम' : 'कम'} अस्थिरता।`,
    },
    {
      en: `Demand rule: agriculture ${loc.demand.agricultureSharePct}% vs domestic ${loc.demand.domesticSharePct}% and industry ${loc.demand.industrialSharePct}%.`,
      hi: `माँग नियम: कृषि ${loc.demand.agricultureSharePct}% बनाम घरेलू ${loc.demand.domesticSharePct}% और उद्योग ${loc.demand.industrialSharePct}%।`,
    },
  ];

  return {
    locationId: loc.id,
    headline,
    overviewParagraph,
    rainTrendPct,
    gwTrendChangeM,
    monsoonDependencyText: {
      en: `${loc.rainfall.monsoonSharePct}% concentrated in monsoon months`,
      hi: `कुल बारिश का ${loc.rainfall.monsoonSharePct}% मानसून में`,
    },
    dimensions,
    opportunities,
    watchouts,
    ruleTrace,
    factsForExplainer: {
      district: loc.district.en,
      state: loc.state.en,
      agroClimaticZone: loc.agroClimaticZone.en,
      geology: loc.geology,
      terrain: loc.terrain,
      normalAnnualRainfallMm: loc.rainfall.normalAnnualMm,
      monsoonSharePct: loc.rainfall.monsoonSharePct,
      rainfallVariability: loc.rainfall.variabilityIndex,
      recent3YearRainVsNormalPct: rainTrendPct,
      groundwaterStress: loc.groundwater.stressCategory,
      extractionStagePct: loc.groundwater.extractionStagePct,
      postMonsoonWaterTableChangeM: gwTrendChangeM,
      seasonalSwingM: loc.groundwater.seasonalSwingM,
      agricultureDemandSharePct: loc.demand.agricultureSharePct,
      domesticDemandSharePct: loc.demand.domesticSharePct,
      industrialDemandSharePct: loc.demand.industrialSharePct,
      dominantCrops: loc.demand.dominantCrops.en,
      nearbySurfaceWaterCount: loc.surfaceWater.length,
      ...(loc.jalBoardMetrics
        ? {
            jalBoardMetrics: {
              zone: loc.jalBoardMetrics.zoneLabel.en,
              supplyMld: loc.jalBoardMetrics.waterSupplyMld,
              demandMld: loc.jalBoardMetrics.demandMld,
              pipedCoveragePct: loc.jalBoardMetrics.pipedCoveragePct,
              unaccountedWaterPct: loc.jalBoardMetrics.unaccountedWaterPct,
              treatmentSource: loc.jalBoardMetrics.treatmentSource.en,
              tankerDependence: loc.jalBoardMetrics.tankerDependence,
              primaryChallenge: loc.jalBoardMetrics.primaryChallenge.en,
              rwhMandateNote: loc.jalBoardMetrics.rwhMandateNote.en,
              stpReuseNote: loc.jalBoardMetrics.stpReuseNote.en,
            },
          }
        : {}),
    },
  };
}
