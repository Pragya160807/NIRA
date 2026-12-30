import {
  LocationProfile,
  WaterAnalysisResult,
  WaterRecommendation,
} from '../types/water';

/**
 * Condition-driven recommendation engine.
 * Selects and customises interventions based on geology, terrain, rainfall,
 * groundwater stress, agricultural demand, and nearby water bodies.
 */
export function generateRecommendations(
  loc: LocationProfile,
  analysis: WaterAnalysisResult
): WaterRecommendation[] {
  const recs: WaterRecommendation[] = [];

  const isStressed =
    loc.groundwater.stressCategory === 'critical' ||
    loc.groundwater.stressCategory === 'over-exploited';
  const isSemiCritical = loc.groundwater.stressCategory === 'semi-critical';
  const isDryOrSemiArid = loc.rainfall.normalAnnualMm < 780;
  const isHighMonsoonShare = loc.rainfall.monsoonSharePct >= 75;
  const isHighAgri = loc.demand.agricultureSharePct >= 65;
  const isHills = loc.terrain === 'hills';
  const isFloodplain = loc.terrain === 'floodplain';
  const isHardRockOrBasalt = loc.geology === 'hard-rock' || loc.geology === 'basalt';
  const hasPondsOrLakes = loc.surfaceWater.some((s) => s.type === 'pond' || s.type === 'lake');

  // --- A. IMMEDIATE ACTIONS (LOW INVESTMENT) ---

  recs.push({
    id: 'imm-leak-audit',
    horizon: 'immediate',
    actors: ['individual', 'community', 'panchayat'],
    primaryActor: 'individual',
    title: {
      en: 'Household & Standpost Leak Repair',
      hi: 'घरेलू व सार्वजनिक नल रिसाव मरम्मत',
    },
    simpleExplanation: {
      en: 'Inspect taps, overhead tank float valves, handpump drains, and community pipeline joints to stop continuous dripping and seepage.',
      hi: 'घरों के नलों, टंकी के वाल्व, हैंडपंप और ग्राम पाइपलाइन के जोड़ों की जाँच कर लगातार टपकता पानी रोकें।',
    },
    problemAddressed: {
      en: 'Avoidable daily water loss and muddy, stagnant standpost surroundings.',
      hi: 'रोज़ाना होने वाली अनावश्यक पानी की बर्बादी और नलों के पास जलभराव।',
    },
    whyRelevantHere: {
      en: isStressed
        ? `With ${loc.district.en} under elevated groundwater stress (reference ${loc.groundwater.extractionStagePct}% extraction), stopping existing leaks protects water already pumped at high cost.`
        : `Even in safer regions like ${loc.district.en}, reducing tap and tank wastage lowers pumping energy and keeps village surroundings clean.`,
      hi: isStressed
        ? `${loc.district.hi} में भूजल पर अधिक दबाव (संदर्भ निकासी ${loc.groundwater.extractionStagePct}%) के कारण पहले से निकाले गए पानी की हर बूँद बचाना बेहद उपयोगी है।`
        : `${loc.district.hi} जैसे अपेक्षाकृत सुरक्षित क्षेत्रों में भी रिसाव रोकने से बिजली खर्च घटता है और स्वच्छता रहती है।`,
    },
    expectedBenefit: {
      en: 'Typically helps stretch existing daily supply and improves hygiene around shared taps (exact savings depend on leak size).',
      hi: 'मौजूदा दैनिक जल आपूर्ति लंबे समय तक चलती है और स्वच्छता सुधरती है (बचत रिसाव की मात्रा पर निर्भर करती है)।',
    },
    investmentCategory: { en: 'Very low (household tools / washer parts)', hi: 'बहुत कम (साधारण मरम्मत सामग्री)' },
    difficulty: 'easy',
    difficultyLabel: { en: 'Easy', hi: 'सरल' },
    timeline: { en: '1–2 weeks', hi: '1–2 सप्ताह' },
    resourcesRequired: {
      en: 'Simple wrench, rubber washers, tank float valve, community walk-through checklist.',
      hi: 'साधारण औज़ार, वॉशर, फ्लोट वाल्व और सामुदायिक निरीक्षण सूची।',
    },
    responsibleParty: { en: 'Households & Gram Panchayat water committee', hi: 'परिवार एवं ग्राम पंचायत जल समिति' },
    requiresEngineeringOrPermit: false,
    triggerRule: {
      en: 'Always recommended as a no-regret first action before new infrastructure.',
      hi: 'नए निर्माण से पहले हमेशा पहला और सुरक्षित कदम।',
    },
    sketchType: 'farm',
  });

  if (isHighAgri) {
    recs.push({
      id: 'imm-irrigation-timing',
      horizon: 'immediate',
      actors: ['farmer'],
      primaryActor: 'farmer',
      title: {
        en: 'Morning/Evening Irrigation Scheduling & Mulching',
        hi: 'सुबह/शाम सिंचाई समय एवं मल्चिंग',
      },
      simpleExplanation: {
        en: 'Water fields during cooler morning or evening hours and cover bare soil between crop rows with dry leaves or crop residue to keep moisture longer.',
        hi: 'तेज़ धूप के बजाय सुबह या शाम के समय सिंचाई करें और क्यारियों के बीच सूखी पत्तियाँ या पुआल बिछाकर नमी रोकें।',
      },
      problemAddressed: {
        en: 'Rapid daytime evaporation and unnecessary frequent pumping.',
        hi: 'दिन की धूप में पानी का तेज़ वाष्पीकरण और बार-बार पंप चलाने की ज़रूरत।',
      },
      whyRelevantHere: {
        en: `Agriculture represents roughly ${loc.demand.agricultureSharePct}% of reference demand in ${loc.district.en} (crops such as ${loc.demand.dominantCrops.en}).`,
        hi: `${loc.district.hi} की संदर्भ जल माँग में खेती का हिस्सा लगभग ${loc.demand.agricultureSharePct}% है (${loc.demand.dominantCrops.hi})।`,
      },
      expectedBenefit: {
        en: 'Can reduce evaporation loss and help crops hold moisture longer between irrigations (results vary by soil and crop).',
        hi: 'वाष्पीकरण कम होता है और मिट्टी में नमी अधिक समय तक बनी रह सकती है (परिणाम मिट्टी व फ़सल पर निर्भर हैं)।',
      },
      investmentCategory: { en: 'Very low (uses existing farm residue)', hi: 'बहुत कम (खेत के अवशेषों का उपयोग)' },
      difficulty: 'easy',
      difficultyLabel: { en: 'Easy', hi: 'सरल' },
      timeline: { en: 'Single crop season', hi: 'एक फसल मौसम' },
      resourcesRequired: {
        en: 'Crop residue/dry mulch, field inspection of soil moisture before switching on pumps.',
        hi: 'फसल अवशेष/सूखी घास, पंप चलाने से पहले मिट्टी की नमी की जाँच।',
      },
      responsibleParty: { en: 'Farmers & local farmer groups', hi: 'किसान एवं स्थानीय कृषक समूह' },
      requiresEngineeringOrPermit: false,
      triggerRule: {
        en: `Triggered because agriculture demand share is ${loc.demand.agricultureSharePct}% (≥65%).`,
        hi: `कृषि माँग हिस्सा ${loc.demand.agricultureSharePct}% (≥65%) होने से चुना गया।`,
      },
      sketchType: 'farm',
    });
  }

  if (isFloodplain || isHills) {
    recs.push({
      id: 'imm-quality-check',
      horizon: 'immediate',
      actors: ['community', 'panchayat'],
      primaryActor: 'panchayat',
      title: {
        en: 'Seasonal Drinking Water Quality Testing & Safe Storage',
        hi: 'मौसमी पेयजल गुणवत्ता जाँच व सुरक्षित भंडारण',
      },
      simpleExplanation: {
        en: 'Test shared handpumps, springs, and storage tanks before and after monsoon, and protect drinking water containers from flood or runoff contamination.',
        hi: 'मानसून से पहले और बाद में हैंडपंप, झरनों और टंकियों के पानी की जाँच कराएँ और भंडारण को गंदे बहाव से बचाएँ।',
      },
      problemAddressed: {
        en: 'Water-quality risks such as turbidity, iron, or bacterial contamination during heavy rains.',
        hi: 'भारी बारिश के दौरान गंदगी, आयरन या जीवाणु से पेयजल दूषित होने का जोखिम।',
      },
      whyRelevantHere: {
        en: `In ${loc.district.en}, annual rainfall is high (${loc.rainfall.normalAnnualMm} mm) and water quantity is relatively safer—making quality and safe drainage top priorities.`,
        hi: `${loc.district.hi} में वार्षिक वर्षा अधिक (${loc.rainfall.normalAnnualMm} मिमी) है; यहाँ मात्रा से अधिक जल की स्वच्छता व सुरक्षित निकासी महत्वपूर्ण है।`,
      },
      expectedBenefit: {
        en: 'Helps households identify unsafe sources early and protect family health during monsoon months.',
        hi: 'परिवारों को समय रहते पानी की गुणवत्ता का पता चलता है और मानसून में स्वास्थ्य सुरक्षित रहता है।',
      },
      investmentCategory: { en: 'Low (public field test kits / block lab)', hi: 'कम (सरकारी फील्ड टेस्ट किट / प्रखंड लैब)' },
      difficulty: 'easy',
      difficultyLabel: { en: 'Easy', hi: 'सरल' },
      timeline: { en: '2–4 weeks, repeated each season', hi: '2–4 सप्ताह, हर मौसम में दोहराएँ' },
      resourcesRequired: {
        en: 'Field testing kits via Gram Panchayat / Jal Jeevan worker, clean covered storage vessels.',
        hi: 'ग्राम पंचायत/जल समिति के माध्यम से टेस्ट किट और ढके हुए स्वच्छ बर्तन।',
      },
      responsibleParty: { en: 'Gram Panchayat & local health/water workers', hi: 'ग्राम पंचायत एवं स्थानीय स्वास्थ्य/जल कार्यकर्ता' },
      requiresEngineeringOrPermit: false,
      triggerRule: {
        en: `Triggered because rainfall is high (${loc.rainfall.normalAnnualMm} mm) and terrain is ${loc.terrain}.`,
        hi: `अधिक वर्षा (${loc.rainfall.normalAnnualMm} मिमी) और ${loc.terrain} भूभाग के कारण चुना गया।`,
      },
      sketchType: 'aquifer',
    });
  } else {
    recs.push({
      id: 'imm-water-budget',
      horizon: 'immediate',
      actors: ['community', 'panchayat'],
      primaryActor: 'panchayat',
      title: {
        en: 'Simple Village Seasonal Water Plan (Jal Panchayat)',
        hi: 'सरल ग्राम मौसमी जल योजना (जल बैठक)',
      },
      simpleExplanation: {
        en: 'Hold one open meeting after the monsoon to review how full local ponds and wells are, and agree on sensible drinking-water priority before summer.',
        hi: 'मानसून के बाद एक खुली बैठक में तालाबों और कुओं की स्थिति देखें और गर्मियों से पहले पेयजल प्राथमिकता पर सहमति बनाएँ।',
      },
      problemAddressed: {
        en: 'Unexpected April–June drinking-water shortages and uncoordinated pumping.',
        hi: 'अप्रैल–जून में अचानक पेयजल कमी और बिना तालमेल वाली पंपिंग।',
      },
      whyRelevantHere: {
        en: `${loc.rainfall.monsoonSharePct}% of normal rain falls during monsoon, followed by long dry months with a ${loc.groundwater.seasonalSwingM} m reference seasonal water-table swing.`,
        hi: `कुल वर्षा का ${loc.rainfall.monsoonSharePct}% मानसून में होता है और उसके बाद लंबे सूखे महीने रहते हैं (${loc.groundwater.seasonalSwingM} मी. मौसमी बदलाव)।`,
      },
      expectedBenefit: {
        en: 'Builds shared village awareness so everyone plans crops and household reserves calmer and earlier.',
        hi: 'पूरे गाँव में साझा समझ बनती है और सूखे महीनों की तैयारी पहले से हो सकती है।',
      },
      investmentCategory: { en: 'Minimal (community time & simple register)', hi: 'न्यूनतम (सामुदायिक समय व साधारण रजिस्टर)' },
      difficulty: 'easy',
      difficultyLabel: { en: 'Easy', hi: 'सरल' },
      timeline: { en: '1 meeting after monsoon + 1 pre-summer review', hi: 'मानसून बाद व गर्मी से पहले बैठक' },
      resourcesRequired: {
        en: 'Simple notebook/board tracking pond fullness, shared well levels, and dry-month priorities.',
        hi: 'तालाब भराव और कुओं की स्थिति दर्ज करने हेतु एक सरल रजिस्टर।',
      },
      responsibleParty: { en: 'Mukhiya, Gram Panchayat & Village Water Committee', hi: 'मुखिया, ग्राम पंचायत व ग्राम जल समिति' },
      requiresEngineeringOrPermit: false,
      triggerRule: {
        en: `Triggered because monsoon concentration is ${loc.rainfall.monsoonSharePct}% and groundwater needs seasonal planning.`,
        hi: `मानसून सघनता ${loc.rainfall.monsoonSharePct}% होने के कारण चुना गया।`,
      },
      sketchType: 'pond',
    });
  }

  // --- B. MEDIUM-TERM SOLUTIONS ---

  if (isHighMonsoonShare && !isFloodplain) {
    recs.push({
      id: 'med-rooftop-rwh',
      horizon: 'medium',
      actors: ['individual', 'community', 'panchayat'],
      primaryActor: 'individual',
      title: {
        en: 'Rooftop Rainwater Harvesting & First-Flush Filter',
        hi: 'छत वर्षा जल संचयन एवं प्रथम-बहाव फ़िल्टर',
      },
      simpleExplanation: {
        en: 'Fit clean gutters and a simple first-flush pipe onto concrete/tiled roofs to store clean monsoon rain in a tank or channel it safely into a filtered recharge pit (where slopes are stable).',
        hi: 'पक्की या खपरैल छतों से पाइप जोड़कर मानसून का साफ़ पानी टंकी में सहेजें या सुरक्षित स्थानों पर फ़िल्टरयुक्त रिचार्ज गड्ढे में भेजें।',
      },
      problemAddressed: {
        en: 'Clean rainwater running off roofs into drains instead of serving dry months.',
        hi: 'छतों का साफ़ बारिश का पानी उपयोग में आए बिना नालियों में बह जाना।',
      },
      whyRelevantHere: {
        en: isHills
          ? `Even in high-rainfall ${loc.district.en}, brief Feb–April dry spells affect hill homes. Sealed storage tanks are preferred over deep recharge pits on steep slopes.`
          : `${loc.district.en} receives ${loc.rainfall.monsoonSharePct}% of its ${loc.rainfall.normalAnnualMm} mm rain in a short window—capturing roof water reduces pressure on wells and tankers.`,
        hi: isHills
          ? `${loc.district.hi} जैसे अधिक वर्षा वाले इलाके में भी फ़रवरी–अप्रैल में कमी हो सकती है। ढलानों पर गहरे गड्ढे के बजाय बंद टंकी भंडारण बेहतर है।`
          : `${loc.district.hi} में ${loc.rainfall.normalAnnualMm} मिमी वर्षा का ${loc.rainfall.monsoonSharePct}% छोटे समय में होता है; छत जल संचयन से कुओं पर दबाव कम होता है।`,
      },
      expectedBenefit: {
        en: 'Provides an independent seasonal buffer for household use or local recharge, depending on roof size and rain.',
        hi: 'छत के आकार और वर्षा के अनुसार घरेलू उपयोग या स्थानीय पुनर्भरण हेतु अतिरिक्त जल उपलब्ध होता है।',
      },
      investmentCategory: { en: 'Low to Moderate (depends on tank vs recharge pit)', hi: 'कम से मध्यम (टंकी या रिचार्ज गड्ढे पर निर्भर)' },
      difficulty: 'moderate',
      difficultyLabel: { en: 'Moderate', hi: 'मध्यम' },
      timeline: { en: '2–6 weeks (best before monsoon)', hi: '2–6 सप्ताह (मानसून से पहले उत्तम)' },
      resourcesRequired: {
        en: 'PVC gutters, leaf mesh, first-flush diverter, storage tank or sand-gravel filter bed.',
        hi: 'पाइप/गटर, जाली, फर्स्ट-फ्लश वॉल्व और टंकी या रेत-बजरी फ़िल्टर।',
      },
      responsibleParty: { en: 'Homeowners, schools, Anganwadis & Gram Panchayat', hi: 'गृहस्वामी, स्कूल, आंगनवाड़ी व ग्राम पंचायत' },
      requiresEngineeringOrPermit: isHills,
      engineeringNote: isHills
        ? {
            en: 'Avoid deep soak-pits on steep hillsides without a slope-safety inspection.',
            hi: 'तेज़ पहाड़ी ढलानों पर सुरक्षा जाँच के बिना गहरे रिचार्ज गड्ढे न बनाएँ।',
          }
        : undefined,
      triggerRule: {
        en: `Triggered by concentrated monsoon share (${loc.rainfall.monsoonSharePct}%) in non-floodplain terrain.`,
        hi: `मानसून सघनता (${loc.rainfall.monsoonSharePct}%) के आधार पर चुना गया।`,
      },
      sketchType: 'farm',
    });
  }

  if (hasPondsOrLakes || isHardRockOrBasalt || isSemiCritical) {
    recs.push({
      id: 'med-pond-restoration',
      horizon: 'medium',
      actors: ['community', 'panchayat'],
      primaryActor: 'panchayat',
      title: {
        en: 'Desilting & Inlet Restoration of Existing Village Ponds',
        hi: 'मौजूदा ग्राम तालाबों की गाद सफाई व जल-मार्ग सुधार',
      },
      simpleExplanation: {
        en: 'Clear blocked rainwater feeder channels, repair gentle earthen bunds, and safely remove accumulated silt from existing village ponds (talab/kanmai/ahar) so they hold more rain.',
        hi: 'तालाब (पोखर/आहर/कनमई) में पानी लाने वाली बंद नालियाँ खोलें, मिट्टी की मेड़ सुधारें और गाद हटाकर भंडारण क्षमता बढ़ाएँ।',
      },
      problemAddressed: {
        en: 'Shallow, silted ponds that overflow quickly and dry out early in winter.',
        hi: 'गाद से भरे उथले तालाब जो बारिश में जल्दी भरकर बह जाते हैं और सर्दियों में सूख जाते हैं।',
      },
      whyRelevantHere: {
        en: isHardRockOrBasalt
          ? `In ${loc.district.en}'s ${loc.geology} geology, deep storage is naturally limited—reviving existing ponds slows runoff and supports nearby shallow wells.`
          : `${loc.district.en} already has mapped traditional surface water bodies (${loc.surfaceWater.map((s) => s.name.en).slice(0, 2).join(', ')}), making restoration more practical than building brand-new structures.`,
        hi: isHardRockOrBasalt
          ? `${loc.district.hi} की चट्टानी भूमि में गहरा भंडारण सीमित है; पुराने तालाब बहते पानी को रोककर पास के कुओं को सहारा देते हैं।`
          : `${loc.district.hi} में पारंपरिक जल स्रोत उपलब्ध हैं; नए निर्माण से पहले इनकी सफाई व मरम्मत अधिक व्यावहारिक है।`,
      },
      expectedBenefit: {
        en: 'Can improve seasonal surface-water retention and create useful livestock/irrigation buffers. Silt may sometimes be tested for farm spreading.',
        hi: 'बरसाती पानी अधिक समय तक रुकता है जिससे पशुओं व सिंचाई में सहारा मिलता है। जाँच के बाद गाद खेतों में उपयोग हो सकती है।',
      },
      investmentCategory: { en: 'Moderate (community / MGNREGA / Panchayat funds)', hi: 'मध्यम (सामुदायिक / मनरेगा / पंचायत निधि)' },
      difficulty: 'moderate',
      difficultyLabel: { en: 'Moderate', hi: 'मध्यम' },
      timeline: { en: '1–3 months during dry summer', hi: 'गर्मी के मौसम में 1–3 माह' },
      resourcesRequired: {
        en: 'Gram Sabha resolution, inlet survey, earthwork labour or machinery, silt disposal plan.',
        hi: 'ग्राम सभा प्रस्ताव, जल-मार्ग निरीक्षण, श्रमिक/मशीन और गाद निपटान योजना।',
      },
      responsibleParty: { en: 'Gram Panchayat & community user groups', hi: 'ग्राम पंचायत एवं ग्रामीण उपयोगकर्ता समूह' },
      requiresEngineeringOrPermit: true,
      engineeringNote: {
        en: 'Requires Gram Panchayat / minor-irrigation clearance and check that natural pond lining is not punctured.',
        hi: 'ग्राम पंचायत/सिंचाई विभाग की अनुमति और यह सुनिश्चित करना ज़रूरी है कि तालाब की प्राकृतिक परत न टूटे।',
      },
      triggerRule: {
        en: `Triggered by existing tank/pond heritage or hard-rock/semi-critical conditions.`,
        hi: `मौजूदा तालाबों की उपस्थिति व चट्टानी/अर्ध-गंभीर स्थिति के कारण चुना गया।`,
      },
      sketchType: 'pond',
    });
  }

  if (isHighAgri && (isStressed || isDryOrSemiArid || isSemiCritical)) {
    recs.push({
      id: 'med-micro-irrigation',
      horizon: 'medium',
      actors: ['farmer', 'government'],
      primaryActor: 'farmer',
      title: {
        en: 'Drip / Sprinkler Irrigation & Less Water-Intensive Crops',
        hi: 'ड्रिप / स्प्रिंकलर सिंचाई एवं कम पानी वाली फ़सलें',
      },
      simpleExplanation: {
        en: 'Deliver water directly near plant roots using drip lines or sprinklers, and shift a portion of acreage toward pulses, millets, oilseeds, or vegetables suited to local rainfall.',
        hi: 'पूरे खेत में पानी बहाने के बजाय ड्रिप या स्प्रिंकलर से जड़ों के पास पानी दें और कुछ हिस्से में दाल, मोटा अनाज या सरसों जैसी कम पानी वाली फ़सलें अपनाएँ।',
      },
      problemAddressed: {
        en: 'High pumping load from flood irrigation in stressed groundwater belts.',
        hi: 'दबाव वाले भूजल क्षेत्रों में बाढ़-सिंचाई से अत्यधिक जल निकासी।',
      },
      whyRelevantHere: {
        en: `With ${loc.demand.agricultureSharePct}% agricultural demand share and ${loc.groundwater.extractionStagePct}% reference groundwater extraction in ${loc.district.en}, reducing demand per harvest directly eases well pressure.`,
        hi: `${loc.district.hi} में कृषि माँग ${loc.demand.agricultureSharePct}% और संदर्भ भूजल निकासी ${loc.groundwater.extractionStagePct}% होने के कारण प्रति फ़सल पानी की खपत घटाना सीधा राहत देता है।`,
      },
      expectedBenefit: {
        en: 'Often helps lower electricity/diesel pumping hours and improves uniform watering (exact savings depend on crop, spacing, and upkeep).',
        hi: 'बिजली/डीजल पंप चलने का समय घटता है और पौधों को समान नमी मिलती है (बचत फ़सल व रखरखाव पर निर्भर करती है)।',
      },
      investmentCategory: { en: 'Moderate (often eligible for state subsidy schemes)', hi: 'मध्यम (अक्सर सरकारी सब्सिडी योजनाओं में सहायता)' },
      difficulty: 'moderate',
      difficultyLabel: { en: 'Moderate', hi: 'मध्यम' },
      timeline: { en: '1–2 months before sowing', hi: 'बुवाई से 1–2 माह पहले' },
      resourcesRequired: {
        en: 'Clean filtration unit, lateral pipes, agronomy advice from Krishi Vigyan Kendra (KVK).',
        hi: 'फ़िल्टर यूनिट, पाइप और कृषि विज्ञान केंद्र (KVK) की सलाह।',
      },
      responsibleParty: { en: 'Farmers, FPOs & Agriculture Department (KVK)', hi: 'किसान, FPO एवं कृषि विभाग (KVK)' },
      requiresEngineeringOrPermit: false,
      triggerRule: {
        en: `Triggered by agriculture share ${loc.demand.agricultureSharePct}% combined with ${loc.groundwater.stressCategory} groundwater.`,
        hi: `कृषि माँग ${loc.demand.agricultureSharePct}% और ${loc.groundwater.stressCategory} भूजल के कारण चुना गया।`,
      },
      sketchType: 'farm',
    });
  }

  if (isDryOrSemiArid && !isFloodplain) {
    recs.push({
      id: 'med-farm-pond',
      horizon: 'medium',
      actors: ['farmer', 'government'],
      primaryActor: 'farmer',
      title: {
        en: 'Small Field Bunds & Farm Ponds (Where Soil Allows)',
        hi: 'खेत मेड़बंदी एवं छोटे खेत तालाब (उपयुक्त मिट्टी में)',
      },
      simpleExplanation: {
        en: 'Raise low earthen bunds along field boundaries and dig a small lined or natural farm pond at the lowest corner to catch heavy rain bursts for dry-spell protective irrigation.',
        hi: 'खेत की मेड़ों को ऊँचा करें और निचले कोने में उपयुक्त मिट्टी होने पर छोटा तालाब बनाकर तेज़ बारिश का पानी संकटकालीन सिंचाई के लिए रोकें।',
      },
      problemAddressed: {
        en: 'Topsoil loss and wasted runoff during short intense monsoon storms.',
        hi: 'तेज़ बारिश में उपजाऊ मिट्टी का कटाव और पानी का तुरंत बह जाना।',
      },
      whyRelevantHere: {
        en: `Normal rainfall in ${loc.district.en} is ${loc.rainfall.normalAnnualMm} mm with ${loc.rainfall.variabilityIndex} variability—holding storm runoff locally provides a buffer during mid-season dry spells.`,
        hi: `${loc.district.hi} की सामान्य वर्षा ${loc.rainfall.normalAnnualMm} मिमी और अस्थिरता ${loc.rainfall.variabilityIndex === 'high' ? 'अधिक' : 'मध्यम'} है; खेत में पानी रोकने से सूखे अंतराल में फ़सल बच सकती है।`,
      },
      expectedBenefit: {
        en: 'Can reduce soil erosion and help provide protective watering during short dry gaps between rains.',
        hi: 'मिट्टी का कटाव घटता है और दो बारिशों के बीच के सूखे समय में फ़सल को सहारा मिल सकता है।',
      },
      investmentCategory: { en: 'Moderate (land/slope dependent)', hi: 'मध्यम (ज़मीन व ढलान पर निर्भर)' },
      difficulty: 'moderate',
      difficultyLabel: { en: 'Moderate', hi: 'मध्यम' },
      timeline: { en: '2–4 weeks in pre-monsoon window', hi: 'मानसून से पहले 2–4 सप्ताह' },
      resourcesRequired: {
        en: 'Slope survey, soil seepage check, earthwork labour, safe spillway outlet.',
        hi: 'ढलान जाँच, मिट्टी की जलधारण क्षमता परख, सुरक्षित अतिरिक्त निकास मार्ग।',
      },
      responsibleParty: { en: 'Farmers with watershed engineer / block guidance', hi: 'किसान एवं वाटरशेड तकनीकी मार्गदर्शक' },
      requiresEngineeringOrPermit: true,
      engineeringNote: {
        en: 'Siting and spillway sizing should be checked by a local watershed engineer; sandy soils may need lining to reduce seepage.',
        hi: 'तालाब की जगह व निकास मार्ग की जाँच स्थानीय वाटरशेड इंजीनियर से कराएँ।',
      },
      triggerRule: {
        en: `Triggered by rainfall <780 mm (${loc.rainfall.normalAnnualMm} mm) in non-floodplain setting.`,
        hi: `कम वर्षा (${loc.rainfall.normalAnnualMm} मिमी) के आधार पर चुना गया।`,
      },
      sketchType: 'watershed',
    });
  }

  // --- C. LONG-TERM SOLUTIONS ---

  recs.push({
    id: 'long-watershed-plan',
    horizon: 'long',
    actors: ['community', 'panchayat', 'government'],
    primaryActor: 'government',
    title: {
      en: isFloodplain
        ? 'Wetland (Beel) Protection & Flood-Safe Drainage Master Plan'
        : isHills
          ? 'Spring-Shed Conservation & Gentle Slope Contouring'
          : 'Village Watershed Development & Check-Dam Network',
      hi: isFloodplain
        ? 'आर्द्रभूमि (बील) सुरक्षा एवं बाढ़-सुरक्षित जल निकासी योजना'
        : isHills
          ? 'प्राकृतिक झरना (स्प्रिंगशेड) संरक्षण एवं समोच्च मेड़बंदी'
          : 'ग्राम वाटरशेड विकास एवं चेक-डैम शृंखला',
    },
    simpleExplanation: {
      en: isFloodplain
        ? 'Protect natural low-lying wetlands and drainage corridors so excess monsoon water disperses safely and refreshes dry-season moisture.'
        : isHills
          ? 'Map recharge zones above village springs, plant native grasses/trees, and build gentle low-impact contour barriers to keep hill streams flowing longer.'
          : 'Plan ridge-to-valley conservation—contour trenches on upper slopes, small stone check dams across seasonal streams, and connected percolation tanks below.',
      hi: isFloodplain
        ? 'प्राकृतिक झीलों (बील) और जल निकासी रास्तों की रक्षा करें ताकि मानसून का अतिरिक्त पानी सुरक्षित रूप से फैले और सर्दियों में काम आए।'
        : isHills
          ? 'गाँव के झरनों के ऊपरी जलग्रहण क्षेत्रों की पहचान करें, स्थानीय पेड़-घास लगाएँ और हल्की मेड़बंदी से झरनों का प्रवाह लंबा बनाएँ।'
          : 'ऊपर से नीचे की ओर समग्र जल योजना बनाएँ—ऊपरी ढलानों पर खाइयाँ, मौसमी नालों पर छोटे चेक डैम और निचले हिस्सों में पुनर्भरण तालाब।',
    },
    problemAddressed: {
      en: isFloodplain
        ? 'Recurring monsoon waterlogging and loss of natural water cushions.'
        : isHills
          ? 'Fast runoff on steep slopes and drying mountain springs in late winter.'
          : 'Systemic watershed runoff leaving aquifers depleted across neighbouring villages.',
      hi: isFloodplain
        ? 'हर मानसून में जलभराव और प्राकृतिक जल-संतुलन क्षेत्रों का सिमटना।'
        : isHills
          ? 'ढलान से पानी तेज़ी से बह जाना और गर्मियों में झरनों का सूखना।'
          : 'तेज़ बहाव के कारण पूरे क्षेत्र में भूजल पुनर्भरण कम रह जाना।',
    },
    whyRelevantHere: {
      en: `Fits ${loc.district.en}'s ${loc.agroClimaticZone.en} landscape and ${loc.basin.en} drainage pattern at multi-village scale.`,
      hi: `${loc.district.hi} के ${loc.agroClimaticZone.hi} भूगोल और ${loc.basin.hi} जल प्रणाली के अनुकूल दीर्घकालिक उपाय।`,
    },
    expectedBenefit: {
      en: 'Long-term resilience grows gradually over several monsoons when paired with community upkeep and balanced extraction.',
      hi: 'सामुदायिक देखभाल और संतुलित उपयोग के साथ कई मानसून में धीरे-धीरे क्षेत्रीय जल सुरक्षा बेहतर होती है।',
    },
    investmentCategory: { en: 'Significant (state/district watershed or CSR programme)', hi: 'उच्च (राज्य/ज़िला वाटरशेड या CSR कार्यक्रम)' },
    difficulty: 'complex',
    difficultyLabel: { en: 'Complex (expert-led)', hi: 'जटिल (विशेषज्ञ आधारित)' },
    timeline: { en: '1–5 years across multiple monsoons', hi: 'कई मानसून में 1–5 वर्ष' },
    resourcesRequired: {
      en: 'Hydrogeological survey, village boundary map, multi-department coordination, community maintenance fund.',
      hi: 'भू-जल सर्वेक्षण, ग्राम मानचित्र, विभागीय समन्वय और रखरखाव निधि।',
    },
    responsibleParty: { en: 'State Water/Watershed Dept., Gram Panchayats & NGOs', hi: 'राज्य जल/वाटरशेड विभाग, ग्राम पंचायतें व NGO' },
    requiresEngineeringOrPermit: true,
    engineeringNote: {
      en: 'Mandatory engineering design, hydrogeology mapping, and official department approvals before construction.',
      hi: 'निर्माण से पहले इंजीनियरिंग डिज़ाइन, भू-जल मानचित्रण और सरकारी विभाग की स्वीकृति अनिवार्य है।',
    },
    triggerRule: {
      en: `Customised to terrain (${loc.terrain}) and basin (${loc.basin.en}).`,
      hi: `भूभाग (${loc.terrain}) व बेसिन (${loc.basin.hi}) के आधार पर चुना गया।`,
    },
    sketchType: 'watershed',
  });

  if (isStressed || loc.demand.domesticSharePct >= 18) {
    recs.push({
      id: 'long-distribution-reuse',
      horizon: 'long',
      actors: ['panchayat', 'government'],
      primaryActor: 'government',
      title: {
        en: 'Efficient Distribution, Bulk Metering & Safe Greywater Reuse',
        hi: 'कुशल पेयजल वितरण एवं उपचारित जल का सुरक्षित पुनर्चक्रण',
      },
      simpleExplanation: {
        en: 'Upgrade leaking village/town pipelines, measure bulk supply losses honestly, and treat household greywater using simple planted reed beds for tree planting or non-edible irrigation.',
        hi: 'पुरानी लीक पाइपलाइनों को सुधारें, आपूर्ति नुकसान को मापें और घरेलू उपयोग के बाद निकलने वाले हल्के गंदे पानी को सरल प्राकृतिक विधि से साफ़ कर पौधों में उपयोग करें।',
      },
      problemAddressed: {
        en: 'Chronic distribution losses and untreated wastewater flowing into local ponds or drains.',
        hi: 'पाइपलाइन से लगातार पानी का नुकसान और अनुपचारित जल का तालाबों में मिलना।',
      },
      whyRelevantHere: {
        en: `Domestic/municipal demand accounts for ${loc.demand.domesticSharePct}% and groundwater stress is ${loc.groundwater.stressCategory} in ${loc.district.en}.`,
        hi: `${loc.district.hi} में घरेलू जल माँग ${loc.demand.domesticSharePct}% है और भूजल '${loc.groundwater.stressCategory}' श्रेणी में है।`,
      },
      expectedBenefit: {
        en: 'Reduces wasted treated water and keeps nearby lakes, ponds, and soil healthier over time.',
        hi: 'स्वच्छ जल की बर्बादी कम होती है और पास के तालाब व मिट्टी सुरक्षित रहते हैं।',
      },
      investmentCategory: { en: 'Significant (municipal / Jal Jeevan / sanitation funds)', hi: 'उच्च (नगर निकाय / जल जीवन / स्वच्छता निधि)' },
      difficulty: 'complex',
      difficultyLabel: { en: 'Complex (expert-led)', hi: 'जटिल (विशेषज्ञ आधारित)' },
      timeline: { en: '1–3 years', hi: '1–3 वर्ष' },
      resourcesRequired: {
        en: 'Pipeline hydraulic audit, bulk meters, approved sanitation/greywater design, operator training.',
        hi: 'पाइपलाइन ऑडिट, मुख्य मीटर, स्वीकृत उपचार डिज़ाइन और ऑपरेटर प्रशिक्षण।',
      },
      responsibleParty: { en: 'PHED / Urban Local Body / Gram Panchayat & engineers', hi: 'जन स्वास्थ्य अभियंत्रण विभाग / निकाय / ग्राम पंचायत' },
      requiresEngineeringOrPermit: true,
      engineeringNote: {
        en: 'Requires formal public-health engineering plan, water-quality compliance, and administrative sanction.',
        hi: 'आधिकारिक जन-स्वास्थ्य इंजीनियरिंग योजना, गुणवत्ता मानक और प्रशासनिक स्वीकृति आवश्यक है।',
      },
      triggerRule: {
        en: `Triggered by ${loc.groundwater.stressCategory} stress or domestic demand ≥18%.`,
        hi: `घरेलू माँग ≥18% या अधिक भूजल दबाव के आधार पर चुना गया।`,
      },
      sketchType: 'aquifer',
    });
  }

  return recs;
}
