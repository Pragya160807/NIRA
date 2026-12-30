import { Language } from '../types/water';

export interface TranslationDict {
  brand: string;
  motto: string;
  philosophy: string;
  nav: {
    home: string;
    myWater: string;
    map: string;
    understand: string;
    solutions: string;
    progress: string;
  };
  actions: {
    changeLocation: string;
    analyseArea: string;
    exploreMyLocation: string;
    exploreMap: string;
    useCurrentLocation: string;
    pickOnMap: string;
    listen: string;
    listenAll: string;
    pause: string;
    resume: string;
    stop: string;
    save: string;
    saved: string;
    remove: string;
    viewOnMap: string;
    seeSolutions: string;
    understandWhy: string;
    askSimpleSummary: string;
    loading: string;
    retry: string;
    close: string;
    addProgress: string;
    loadSampleLog: string;
    clearFilters: string;
  };
  locationModal: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    stateLabel: string;
    districtLabel: string;
    blockLabel: string;
    villageLabel: string;
    optionalAllBlocks: string;
    optionalAllVillages: string;
    detecting: string;
    geoError: string;
    nearestDetected: string;
    noMatches: string;
  };
  home: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    searchPlaceholder: string;
    stepsTitle: string;
    steps: [
      { title: string; desc: string },
      { title: string; desc: string },
      { title: string; desc: string }
    ];
    whyTitle: string;
    whyBody: string;
    whyPoints: Array<{ title: string; body: string }>;
    infoTitle: string;
    infoSubtitle: string;
    infoCards: Array<{ title: string; body: string }>;
    logicTitle: string;
    logicBody: string;
    logicSteps: string[];
    mapPreviewTitle: string;
    mapPreviewBody: string;
    missionTitle: string;
    missionBody: string;
    ctaTitle: string;
    ctaBody: string;
  };
  myWater: {
    title: string;
    resolutionNotice: string;
    demoTag: string;
    liveTag: string;
    rainfallTitle: string;
    rainfallSub: string;
    normalAnnual: string;
    monsoonShare: string;
    variability: string;
    liveSectionTitle: string;
    past30Days: string;
    rainyDays: string;
    forecast7Title: string;
    monthlyPattern: string;
    annualTrend: string;
    groundwaterTitle: string;
    groundwaterSub: string;
    stressLevel: string;
    extractionStage: string;
    seasonalSwing: string;
    rechargePotential: string;
    preMonsoon: string;
    postMonsoon: string;
    surfaceTitle: string;
    surfaceSub: string;
    approxDist: string;
    demandTitle: string;
    demandSub: string;
    population: string;
    lakhs: string;
    agriculture: string;
    domestic: string;
    industrial: string;
    dominantCrops: string;
    overallTitle: string;
    overallSub: string;
    aiSummaryTitle: string;
    aiSummaryNote: string;
    opportunitiesTitle: string;
    watchoutsTitle: string;
    traceTitle: string;
    sourcesTitle: string;
    sourcesSubtitle: string;
  };
  mapPage: {
    title: string;
    subtitle: string;
    demoNotice: string;
    layersTitle: string;
    legendTitle: string;
    selectedAreaTitle: string;
    clickTip: string;
    resetIndia: string;
    layers: {
      rainfall: string;
      groundwater: string;
      stress: string;
      rivers: string;
      dams: string;
      agri: string;
    };
  };
  understand: {
    title: string;
    subtitle: string;
    topics: {
      groundwater: string;
      rainfall: string;
      agriculture: string;
      seasonal: string;
      surface: string;
      conservation: string;
    };
  };
  solutions: {
    title: string;
    subtitle: string;
    horizonLabel: string;
    actorLabel: string;
    horizons: {
      all: string;
      immediate: string;
      medium: string;
      long: string;
    };
    actors: {
      all: string;
      individual: string;
      farmer: string;
      community: string;
      panchayat: string;
      government: string;
    };
    fields: {
      problem: string;
      whyHere: string;
      benefit: string;
      investment: string;
      difficulty: string;
      timeline: string;
      resources: string;
      responsible: string;
      basis: string;
      engineeringTag: string;
    };
    statuses: {
      saved: string;
      planned: string;
      in_progress: string;
      completed: string;
    };
    noMatch: string;
    savedCountLabel: string;
    disclaimer: string;
  };
  progress: {
    title: string;
    subtitle: string;
    honestyBanner: string;
    metrics: {
      saved: string;
      planned: string;
      inProgress: string;
      completed: string;
      communityLogs: string;
      verifiedLogs: string;
    };
    formTitle: string;
    entryTitle: string;
    entryTitlePlaceholder: string;
    category: string;
    status: string;
    verification: string;
    evidenceNote: string;
    evidencePlaceholder: string;
    observation: string;
    observationPlaceholder: string;
    submitEntry: string;
    savedSolutionsTitle: string;
    activityLogTitle: string;
    emptyTitle: string;
    emptyBody: string;
    categories: {
      rainwater_harvesting: string;
      pond_restoration: string;
      water_conservation: string;
      community_participation: string;
      other: string;
    };
    verifications: {
      user_reported: string;
      officially_recorded: string;
      independently_verified: string;
    };
  };
  voice: {
    reading: string;
    paused: string;
    unavailable: string;
    noHindiVoice: string;
    noEnglishVoice: string;
    languageLabel: string;
  };
  footer: {
    about: string;
    transparency: string;
    enterpriseNote: string;
    rights: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  en: {
    brand: 'NIRA',
    motto: 'From water data to everyday action.',
    philosophy: 'Complex water science. Simple everyday decisions.',
    nav: {
      home: 'Home',
      myWater: 'My Water',
      map: 'Interactive Map',
      understand: 'Understand',
      solutions: 'My Solutions',
      progress: 'My Progress',
    },
    actions: {
      changeLocation: 'Change Location',
      analyseArea: 'Analyse My Area',
      exploreMyLocation: 'Explore My Location',
      exploreMap: 'Explore the Map',
      useCurrentLocation: 'Use Current Location',
      pickOnMap: 'Select on Map',
      listen: 'Listen',
      listenAll: 'Listen to Recommendations',
      pause: 'Pause',
      resume: 'Resume',
      stop: 'Stop',
      save: 'Save Solution',
      saved: 'Saved',
      remove: 'Remove',
      viewOnMap: 'View on Map',
      seeSolutions: 'View Solutions',
      understandWhy: 'Understand Why',
      askSimpleSummary: 'Explain in Plain Words',
      loading: 'Loading...',
      retry: 'Try Again',
      close: 'Close',
      addProgress: 'Log Activity',
      loadSampleLog: 'Load Example Log',
      clearFilters: 'Show All',
    },
    locationModal: {
      title: 'Select Your Location',
      subtitle: 'Choose your state and district (block and village optional). No technical inputs needed.',
      searchPlaceholder: 'Search state, district, block, or village...',
      stateLabel: 'State',
      districtLabel: 'District',
      blockLabel: 'Block / Tehsil',
      villageLabel: 'Village',
      optionalAllBlocks: 'District overview (all blocks)',
      optionalAllVillages: 'All villages in block',
      detecting: 'Checking location permission...',
      geoError: 'Could not detect your location. Please pick a district manually.',
      nearestDetected: 'Matched nearest supported district',
      noMatches: 'No matching location found. Try a nearby state or district.',
    },
    home: {
      heroEyebrow: 'India Water Intelligence & Decision Support',
      heroTitle: 'Understand Your Water. Discover Your Solutions.',
      heroSubtitle:
        "Explore your area's water situation and discover practical ways to manage, conserve and protect water resources.",
      searchPlaceholder: 'Search your district, block or state (e.g. Jaipur, Madurai, Ludhiana)...',
      stepsTitle: 'How NIRA Works',
      steps: [
        {
          title: '1. Select your location',
          desc: 'Pick your state, district, block, or village—or choose a point directly on the India map.',
        },
        {
          title: '2. Understand your water situation',
          desc: 'Review local rainfall, groundwater trends, nearby water bodies, and water demand in plain language.',
        },
        {
          title: '3. Discover practical solutions',
          desc: 'Get tailored actions you can listen to, save, share with your Gram Panchayat, and track over time.',
        },
      ],
      whyTitle: 'Why Water Intelligence Matters',
      whyBody:
        'Millions of families, farmers, and village leaders make daily water decisions without clear local information. When rainfall shifts or wells drop, knowing what is happening beneath the ground turns worry into calm, timely action.',
      whyPoints: [
        {
          title: 'Built for everyday people',
          body: 'Designed for farmers, households, Gram Panchayats, Mukhiyas, and community groups—not only engineers.',
        },
        {
          title: 'Honest about data limits',
          body: 'District reference data is never disguised as an exact village borewell reading. Live weather feeds are clearly marked.',
        },
        {
          title: 'Rooted in local geography',
          body: 'Suggestions adapt to hard-rock plateaus, alluvial plains, rain-shadow zones, and steep hill slopes.',
        },
      ],
      infoTitle: 'What Information NIRA Provides',
      infoSubtitle:
        'Four quiet, clear pillars organized so anyone can see how rain, groundwater, rivers, and farm demand connect.',
      infoCards: [
        {
          title: 'Rainfall & Monsoon',
          body: 'Live 30-day rainfall and 7-day forecast (via Open-Meteo), paired with seasonal patterns and annual variability.',
        },
        {
          title: 'Groundwater Health',
          body: 'Multi-year pre- and post-monsoon depth trends, stress classification, and recharge context.',
        },
        {
          title: 'Rivers, Ponds & Dams',
          body: 'Nearby lakes, rivers, traditional tanks, reservoirs, and dams plotted with approximate distances.',
        },
        {
          title: 'Community Water Demand',
          body: 'How agriculture, households, and local industry share available water across the year.',
        },
      ],
      logicTitle: 'How Recommendations Are Chosen',
      logicBody:
        'NIRA never relies on guesswork or black-box AI to invent measurements. Every recommendation is triggered by transparent rules checked against your area’s rainfall, geology, terrain, water-table stress, and farming demand.',
      logicSteps: [
        'Rule-based checks compare local monsoon concentration, extraction stress, and surface storage.',
        'Solutions are grouped by urgency: Immediate low-cost steps, Medium-term builds, and Long-term plans.',
        'Complex projects clearly note when engineering assessment or official permission is required.',
      ],
      mapPreviewTitle: 'Explore Water Across India',
      mapPreviewBody:
        'Switch between rainfall, groundwater status, water stress, rivers, dams, and agricultural demand across ten diverse Indian hydro-ecological zones.',
      missionTitle: 'Free for Communities. Built to Scale.',
      missionBody:
        'Essential water information and everyday recommendations remain free for ordinary people and rural households. NIRA is designed as a social enterprise prototype that can partner with NGOs, CSR programmes, FPOs, and local governments to support village-level water planning across districts and states.',
      ctaTitle: 'Begin with your own area',
      ctaBody: 'Check your local water picture in under a minute—with voice playback in English and Hindi.',
    },
    myWater: {
      title: 'Local Water Analysis',
      resolutionNotice:
        'Resolution note: Reference rainfall, groundwater, and demand indicators reflect district-level context—not exact village or individual borewell measurements.',
      demoTag: 'Demonstration reference data',
      liveTag: 'Live Open-Meteo data',
      rainfallTitle: 'Rainfall & Monsoon Pattern',
      rainfallSub: 'Historical seasonal rhythm, annual trends, and live recent weather observations.',
      normalAnnual: 'Normal Annual Rainfall',
      monsoonShare: 'Monsoon Share',
      variability: 'Variability',
      liveSectionTitle: 'Recent Observed Rainfall & 7-Day Forecast',
      past30Days: 'Past 30 days total',
      rainyDays: 'Rainy days (≥1 mm)',
      forecast7Title: 'Next 7 days forecast',
      monthlyPattern: 'Seasonal Monthly Pattern (mm)',
      annualTrend: '10-Year Annual Reference Trend (mm)',
      groundwaterTitle: 'Groundwater Situation',
      groundwaterSub: 'Depth to water table below ground level (metres). Lower numbers mean shallower water.',
      stressLevel: 'Stress Classification',
      extractionStage: 'Extraction Stage',
      seasonalSwing: 'Seasonal Swing',
      rechargePotential: 'Recharge Potential',
      preMonsoon: 'Pre-monsoon depth',
      postMonsoon: 'Post-monsoon depth',
      surfaceTitle: 'Nearby Surface Water',
      surfaceSub: 'Rivers, lakes, traditional ponds, reservoirs, and dams linked to this district.',
      approxDist: 'approx. distance',
      demandTitle: 'Water Demand Profile',
      demandSub: 'Indicative balance across agriculture, households, and local industry.',
      population: 'Approx. Population',
      lakhs: 'lakhs',
      agriculture: 'Agriculture',
      domestic: 'Domestic / Municipal',
      industrial: 'Industrial',
      dominantCrops: 'Major Local Crops',
      overallTitle: 'Overall Water Situation',
      overallSub: 'Plain-language summary grounded strictly in the indicators above.',
      aiSummaryTitle: 'Simplified Plain-Language Explanation',
      aiSummaryNote: 'Explains only the validated indicators shown on this page—never invents readings.',
      opportunitiesTitle: 'Key Conservation Opportunities',
      watchoutsTitle: 'Things to Watch Carefully',
      traceTitle: 'Why NIRA Reached These Conclusions',
      sourcesTitle: 'Data Sources & Transparency',
      sourcesSubtitle: 'Every dataset shows its source, timeframe, geographical scale, and known limitations.',
    },
    mapPage: {
      title: 'Interactive India Water Map',
      subtitle: 'Zoom, pan, search, and toggle layers to explore regional water patterns and select an area.',
      demoNotice:
        'Demonstration mode: Regional overlay heatmaps and district indicators use illustrative reference data for prototyping, plotted on live OpenStreetMap tiles.',
      layersTitle: 'Map Layers',
      legendTitle: 'Legend',
      selectedAreaTitle: 'Selected Area',
      clickTip: 'Click any marker or tap near a region on the map to explore its water profile.',
      resetIndia: 'Reset to India',
      layers: {
        rainfall: 'Rainfall distribution',
        groundwater: 'Groundwater status',
        stress: 'Water-stress indicators',
        rivers: 'Rivers & water bodies',
        dams: 'Reservoirs & dams',
        agri: 'Agricultural water demand',
      },
    },
    understand: {
      title: 'Understand My Water',
      subtitle: 'Simple visual explanations of why your selected area experiences its specific water patterns.',
      topics: {
        groundwater: 'Why Groundwater Levels May Decline',
        rainfall: 'How Rainfall Shapes Water Availability',
        agriculture: 'How Farm Demand Affects Water Resources',
        seasonal: 'Why Seasonal Shortages Happen',
        surface: 'How Rivers & Ponds Support Water Security',
        conservation: 'Why These Solutions Fit Your Area',
      },
    },
    solutions: {
      title: 'Water Solutions & Recommendations',
      subtitle: 'Practical actions matched to your location’s rainfall, geology, terrain, and water-table stress.',
      horizonLabel: 'Time Horizon',
      actorLabel: 'Who Takes Action',
      horizons: {
        all: 'All Timelines',
        immediate: 'Immediate · Low Investment',
        medium: 'Medium-Term',
        long: 'Long-Term',
      },
      actors: {
        all: 'All Groups',
        individual: 'Individual',
        farmer: 'Farmer',
        community: 'Community',
        panchayat: 'Gram Panchayat',
        government: 'Gov. / Expert-dependent',
      },
      fields: {
        problem: 'Problem addressed',
        whyHere: 'Why relevant to this location',
        benefit: 'Expected benefit',
        investment: 'Investment category',
        difficulty: 'Difficulty',
        timeline: 'Estimated timeline',
        resources: 'Resources & prerequisites',
        responsible: 'Responsible party',
        basis: 'Rule trigger',
        engineeringTag: 'Requires engineering review or official permission',
      },
      statuses: {
        saved: 'Saved',
        planned: 'Planned',
        in_progress: 'In Progress',
        completed: 'Completed',
      },
      noMatch: 'No recommendations match both filters right now.',
      savedCountLabel: 'saved for tracking',
      disclaimer:
        'Note: Actual water savings and groundwater recharge depend on local soil, rainfall, maintenance, and community participation. No fixed savings or recovery are guaranteed.',
    },
    progress: {
      title: 'My Water Progress',
      subtitle: 'Save solutions, record local activities, and separate user-reported notes from verified records.',
      honestyBanner:
        'Evidence honesty: NIRA never claims groundwater has risen or water has been saved unless supporting measurements are recorded and verified.',
      metrics: {
        saved: 'Saved Solutions',
        planned: 'Planned',
        inProgress: 'In Progress',
        completed: 'Completed',
        communityLogs: 'Activity Logs',
        verifiedLogs: 'Official / Verified',
      },
      formTitle: 'Record a Water Activity or Update',
      entryTitle: 'Activity Title',
      entryTitlePlaceholder: 'e.g. Repair leak at village handpump standpost',
      category: 'Category',
      status: 'Current Status',
      verification: 'Source / Verification Type',
      evidenceNote: 'Source Reference or Measurement Note',
      evidencePlaceholder: 'e.g. Panchayat register entry #14, photo date, or observation note',
      observation: 'What was observed or done?',
      observationPlaceholder: 'Describe honestly what work started, completed, or needs follow-up...',
      submitEntry: 'Save Entry',
      savedSolutionsTitle: 'Tracked Recommendations',
      activityLogTitle: 'Project & Community Activity Log',
      emptyTitle: 'No progress entries logged yet',
      emptyBody:
        'Save recommendations on the My Solutions page or record your first rainwater harvesting, pond repair, or conservation activity above.',
      categories: {
        rainwater_harvesting: 'Rainwater harvesting',
        pond_restoration: 'Pond restoration',
        water_conservation: 'Water conservation',
        community_participation: 'Community participation',
        other: 'Other local effort',
      },
      verifications: {
        user_reported: 'User-reported',
        officially_recorded: 'Officially recorded',
        independently_verified: 'Independently verified',
      },
    },
    voice: {
      reading: 'Reading aloud',
      paused: 'Paused',
      unavailable: 'Voice playback is not supported in this browser.',
      noHindiVoice: 'A Hindi voice is not installed on this device. Your browser will use its default voice.',
      noEnglishVoice: 'No dedicated English voice detected. Your browser will use its default voice.',
      languageLabel: 'Voice',
    },
    footer: {
      about: 'A student-developed water intelligence prototype helping communities turn open water knowledge into calm, practical action.',
      transparency: 'Open-Meteo provides live rainfall estimates; regional water-table and demand figures are clearly labelled demonstration data.',
      enterpriseNote: 'Essential community tools remain free. Institutional planning workflows can serve NGOs, FPOs, CSR teams, and local bodies.',
      rights: 'NIRA · Built for India’s communities',
    },
  },
  hi: {
    brand: 'NIRA',
    motto: 'जल डेटा से रोज़मर्रा के कदमों तक।',
    philosophy: 'जटिल जल विज्ञान। सरल रोज़मर्रा के फ़ैसले।',
    nav: {
      home: 'होम',
      myWater: 'मेरा पानी',
      map: 'इंटरैक्टिव नक्शा',
      understand: 'समझें',
      solutions: 'मेरे समाधान',
      progress: 'मेरी प्रगति',
    },
    actions: {
      changeLocation: 'स्थान बदलें',
      analyseArea: 'मेरे क्षेत्र का विश्लेषण करें',
      exploreMyLocation: 'मेरा क्षेत्र देखें',
      exploreMap: 'नक्शा देखें',
      useCurrentLocation: 'वर्तमान स्थान चुनें',
      pickOnMap: 'नक्शे पर चुनें',
      listen: 'सुनें',
      listenAll: 'सभी सुझाव सुनें',
      pause: 'रोकें',
      resume: 'जारी रखें',
      stop: 'बंद करें',
      save: 'समाधान सहेजें',
      saved: 'सहेजा गया',
      remove: 'हटाएँ',
      viewOnMap: 'नक्शे पर देखें',
      seeSolutions: 'समाधान देखें',
      understandWhy: 'कारण समझें',
      askSimpleSummary: 'सरल भाषा में समझाइए',
      loading: 'लोड हो रहा है...',
      retry: 'फिर प्रयास करें',
      close: 'बंद करें',
      addProgress: 'गतिविधि जोड़ें',
      loadSampleLog: 'उदाहरण लॉग जोड़ें',
      clearFilters: 'सभी दिखाएँ',
    },
    locationModal: {
      title: 'अपना स्थान चुनें',
      subtitle: 'अपना राज्य और ज़िला चुनें (प्रखंड व गाँव वैकल्पिक हैं)। किसी तकनीकी जानकारी की ज़रूरत नहीं।',
      searchPlaceholder: 'राज्य, ज़िला, प्रखंड या गाँव खोजें...',
      stateLabel: 'राज्य',
      districtLabel: 'ज़िला',
      blockLabel: 'प्रखंड / तहसील',
      villageLabel: 'गाँव',
      optionalAllBlocks: 'पूरे ज़िले का विवरण',
      optionalAllVillages: 'प्रखंड के सभी गाँव',
      detecting: 'स्थान की अनुमति जाँची जा रही है...',
      geoError: 'स्थान स्वतः नहीं मिल सका। कृपया सूची से अपना ज़िला चुनें।',
      nearestDetected: 'सबसे नज़दीकी समर्थित ज़िला चुना गया',
      noMatches: 'कोई स्थान नहीं मिला। कृपया नज़दीकी राज्य या ज़िला खोजें।',
    },
    home: {
      heroEyebrow: 'भारत जल सूचना एवं निर्णय सहायता मंच',
      heroTitle: 'अपने पानी को समझें। अपने समाधान खोजें।',
      heroSubtitle:
        'अपने क्षेत्र की जल स्थिति जानें और पानी के प्रबंधन, संरक्षण व सुरक्षा के व्यावहारिक तरीके खोजें।',
      searchPlaceholder: 'अपना ज़िला, प्रखंड या राज्य खोजें (जैसे जयपुर, मदुरै, लुधियाना)...',
      stepsTitle: 'NIRA कैसे काम करता है',
      steps: [
        {
          title: '1. अपना स्थान चुनें',
          desc: 'अपना राज्य, ज़िला, प्रखंड या गाँव चुनें—या भारत के नक्शे पर सीधे क्लिक करें।',
        },
        {
          title: '2. जल स्थिति को समझें',
          desc: 'स्थानीय वर्षा, भूजल रुझान, आसपास के जल स्रोत और जल माँग को सरल भाषा में देखें।',
        },
        {
          title: '3. व्यावहारिक समाधान पाएं',
          desc: 'सुझावों को आवाज़ में सुनें, सहेजें, ग्राम पंचायत से साझा करें और प्रगति पर नज़र रखें।',
        },
      ],
      whyTitle: 'जल समझ क्यों ज़रूरी है',
      whyBody:
        'करोड़ों परिवार, किसान और ग्राम प्रतिनिधि बिना स्पष्ट स्थानीय जानकारी के रोज़ जल से जुड़े फ़ैसले लेते हैं। सही समय पर सरल जानकारी मिलने से चिंता घटती है और सही कदम उठाना आसान होता है।',
      whyPoints: [
        {
          title: 'आम लोगों के लिए बनाया गया',
          body: 'किसानों, ग्रामीण परिवारों, ग्राम पंचायतों, मुखिया और स्वयंसेवी संगठनों के लिए सरल भाषा।',
        },
        {
          title: 'डेटा की सीमाओं में पारदर्शिता',
          body: 'ज़िला स्तरीय संदर्भ डेटा को कभी गाँव के बोरवेल माप की तरह नहीं दिखाया जाता।',
        },
        {
          title: 'स्थानीय भूगोल पर आधारित',
          body: 'पठार, मैदानी क्षेत्र, वृष्टि-छाया इलाके और पहाड़ी ढलानों के अनुसार अलग-अलग सुझाव।',
        },
      ],
      infoTitle: 'NIRA क्या जानकारी देता है',
      infoSubtitle: 'चार सरल हिस्से जो बारिश, भूजल, नदियों और खेती की माँग का रिश्ता स्पष्ट करते हैं।',
      infoCards: [
        {
          title: 'वर्षा और मानसून',
          body: 'ओपन-मीटियो से पिछले 30 दिन की लाइव बारिश व 7-दिन का पूर्वानुमान और मौसमी पैटर्न।',
        },
        {
          title: 'भूजल स्थिति',
          body: 'मानसून से पहले व बाद के जल स्तर का रुझान, दबाव श्रेणी और पुनर्भरण जानकारी।',
        },
        {
          title: 'नदियाँ, तालाब और बाँध',
          body: 'आसपास की झीलों, नदियों, पारंपरिक तालाबों और जलाशयों की अनुमानित दूरी व स्थिति।',
        },
        {
          title: 'सामुदायिक जल माँग',
          body: 'खेती, घरेलू उपयोग और उद्योगों के बीच पानी के बँटवारे की स्पष्ट तस्वीर।',
        },
      ],
      logicTitle: 'सुझाव कैसे तय किए जाते हैं',
      logicBody:
        'NIRA किसी काल्पनिक अनुमान से सुझाव नहीं देता। हर सुझाव आपके क्षेत्र की बारिश, भू-संरचना, ढलान, भूजल दबाव और कृषि माँग पर लागू स्पष्ट नियमों से चुना जाता है।',
      logicSteps: [
        'नियम-आधारित जाँच मानसून की सघनता, निकासी दबाव और उपलब्ध तालाबों की तुलना करती है।',
        'समाधान तीन समूहों में बँटे हैं: तत्काल कम लागत, मध्यम अवधि और दीर्घकालिक योजना।',
        'जटिल निर्माण कार्यों में इंजीनियरिंग जाँच व सरकारी अनुमति की स्पष्ट चेतावनी दी जाती है।',
      ],
      mapPreviewTitle: 'भारत भर की जल स्थिति देखें',
      mapPreviewBody:
        'दस विभिन्न भारतीय क्षेत्रों में वर्षा, भूजल, जल संकट, नदियों, बाँधों और कृषि माँग की परतें बदलकर देखें।',
      missionTitle: 'समुदाय के लिए निःशुल्क। विस्तार के लिए तैयार।',
      missionBody:
        'सामान्य लोगों व ग्रामीण परिवारों के लिए मुख्य जानकारी और सुझाव हमेशा निःशुल्क रहेंगे। भविष्य में NGO, CSR, FPO और स्थानीय निकायों के साथ मिलकर यह ग्राम-स्तरीय जल योजना में सहयोग कर सकता है।',
      ctaTitle: 'अपने क्षेत्र से शुरुआत करें',
      ctaBody: 'हिंदी और अंग्रेज़ी आवाज़ सहायता के साथ अपने पानी की पूरी स्थिति जानें।',
    },
    myWater: {
      title: 'स्थानीय जल विश्लेषण',
      resolutionNotice:
        'स्पष्टता सूचना: संदर्भ वर्षा, भूजल और माँग संकेतक ज़िला-स्तरीय जानकारी हैं—ये किसी गाँव या व्यक्तिगत बोरवेल के सटीक माप नहीं हैं।',
      demoTag: 'प्रदर्शन संदर्भ डेटा',
      liveTag: 'लाइव ओपन-मीटियो डेटा',
      rainfallTitle: 'वर्षा और मानसून पैटर्न',
      rainfallSub: 'मौसमी चक्र, वार्षिक रुझान और हाल के लाइव मौसम आँकड़े।',
      normalAnnual: 'सामान्य वार्षिक वर्षा',
      monsoonShare: 'मानसून का हिस्सा',
      variability: 'अस्थिरता',
      liveSectionTitle: 'हाल की वर्षा और 7-दिन का पूर्वानुमान',
      past30Days: 'पिछले 30 दिन कुल',
      rainyDays: 'वर्षा वाले दिन (≥1 मिमी)',
      forecast7Title: 'अगले 7 दिन का पूर्वानुमान',
      monthlyPattern: 'मासिक मौसमी पैटर्न (मिमी)',
      annualTrend: '10-वर्षीय संदर्भ रुझान (मिमी)',
      groundwaterTitle: 'भूजल स्थिति',
      groundwaterSub: 'ज़मीन के नीचे पानी की गहराई (मीटर)। कम संख्या मतलब पानी ऊपर है।',
      stressLevel: 'दबाव श्रेणी',
      extractionStage: 'निकासी स्तर',
      seasonalSwing: 'मौसमी उतार-चढ़ाव',
      rechargePotential: 'पुनर्भरण क्षमता',
      preMonsoon: 'मानसून पूर्व गहराई',
      postMonsoon: 'मानसून बाद गहराई',
      surfaceTitle: 'आसपास का सतही जल',
      surfaceSub: 'ज़िले से जुड़ी नदियाँ, झीलें, पारंपरिक तालाब, जलाशय और बाँध।',
      approxDist: 'अनुमानित दूरी',
      demandTitle: 'जल माँग विवरण',
      demandSub: 'खेती, घरेलू उपयोग और उद्योगों में पानी का अनुमानित अनुपात।',
      population: 'अनुमानित जनसंख्या',
      lakhs: 'लाख',
      agriculture: 'कृषि',
      domestic: 'घरेलू / पेयजल',
      industrial: 'औद्योगिक',
      dominantCrops: 'प्रमुख स्थानीय फ़सलें',
      overallTitle: 'समग्र जल स्थिति',
      overallSub: 'ऊपर दिए गए संकेतकों पर आधारित सरल सारांश।',
      aiSummaryTitle: 'सरल भाषा में व्याख्या',
      aiSummaryNote: 'केवल इस पृष्ठ पर मौजूद जाँचे हुए संकेतकों को समझाती है—कोई नया आँकड़ा नहीं बनाती।',
      opportunitiesTitle: 'संरक्षण के प्रमुख अवसर',
      watchoutsTitle: 'ध्यान रखने योग्य बातें',
      traceTitle: 'ये निष्कर्ष कैसे निकले',
      sourcesTitle: 'डेटा स्रोत और पारदर्शिता',
      sourcesSubtitle: 'हर डेटासेट का स्रोत, समय-अवधि, पैमाना और सीमाएँ यहाँ स्पष्ट हैं।',
    },
    mapPage: {
      title: 'इंटरैक्टिव भारत जल मानचित्र',
      subtitle: 'ज़ूम करें, परतें बदलें, खोजें और किसी भी क्षेत्र को विश्लेषण के लिए चुनें।',
      demoNotice:
        'प्रदर्शन मोड: क्षेत्रीय हीटमैप और ज़िला संकेतक प्रोटोटाइप हेतु उदाहरण डेटा हैं, जिन्हें लाइव OpenStreetMap मानचित्र पर दिखाया गया है।',
      layersTitle: 'मानचित्र परतें',
      legendTitle: 'संकेत सूची',
      selectedAreaTitle: 'चयनित क्षेत्र',
      clickTip: 'विवरण देखने के लिए किसी भी चिह्न या क्षेत्र पर क्लिक करें।',
      resetIndia: 'पूरा भारत देखें',
      layers: {
        rainfall: 'वर्षा वितरण',
        groundwater: 'भूजल स्थिति',
        stress: 'जल-संकट संकेतक',
        rivers: 'नदियाँ और जल स्रोत',
        dams: 'जलाशय और बाँध',
        agri: 'कृषि जल माँग',
      },
    },
    understand: {
      title: 'मेरे पानी को समझें',
      subtitle: 'सरल चित्रों और छोटे पैराग्राफ़ में जानें कि आपके क्षेत्र में ऐसी जल स्थिति क्यों है।',
      topics: {
        groundwater: 'भूजल स्तर क्यों गिर सकता है',
        rainfall: 'वर्षा जल उपलब्धता को कैसे तय करती है',
        agriculture: 'खेती की माँग का पानी पर असर',
        seasonal: 'मौसमी जल संकट क्यों होता है',
        surface: 'नदियाँ और तालाब कैसे मदद करते हैं',
        conservation: 'ये उपाय आपके क्षेत्र के लिए क्यों उपयोगी हैं',
      },
    },
    solutions: {
      title: 'जल समाधान एवं सुझाव',
      subtitle: 'आपके क्षेत्र की बारिश, मिट्टी/चट्टान, ढलान और भूजल दबाव के अनुसार व्यावहारिक कदम।',
      horizonLabel: 'समय अवधि',
      actorLabel: 'कौन करेगा',
      horizons: {
        all: 'सभी अवधियाँ',
        immediate: 'तत्काल · कम निवेश',
        medium: 'मध्यम अवधि',
        long: 'दीर्घकालिक',
      },
      actors: {
        all: 'सभी समूह',
        individual: 'व्यक्तिगत',
        farmer: 'किसान',
        community: 'समुदाय',
        panchayat: 'ग्राम पंचायत',
        government: 'सरकारी / विशेषज्ञ आधारित',
      },
      fields: {
        problem: 'किस समस्या का हल',
        whyHere: 'यहाँ क्यों उपयोगी है',
        benefit: 'अपेक्षित लाभ',
        investment: 'अनुमानित निवेश श्रेणी',
        difficulty: 'कठिनाई स्तर',
        timeline: 'अनुमानित समय',
        resources: 'आवश्यक संसाधन व शर्तें',
        responsible: 'ज़िम्मेदार पक्ष',
        basis: 'चयन का आधार',
        engineeringTag: 'इंजीनियरिंग जाँच या आधिकारिक अनुमति आवश्यक',
      },
      statuses: {
        saved: 'सहेजा गया',
        planned: 'योजनाबद्ध',
        in_progress: 'कार्य जारी',
        completed: 'पूर्ण',
      },
      noMatch: 'इन दोनों फ़िल्टर से कोई सुझाव मेल नहीं खाता।',
      savedCountLabel: 'ट्रैकिंग हेतु सहेजे गए',
      disclaimer:
        'नोट: वास्तविक जल बचत व भूजल पुनर्भरण स्थानीय मिट्टी, बारिश, रखरखाव और जन-भागीदारी पर निर्भर करते हैं। किसी निश्चित परिणाम की गारंटी नहीं दी जाती।',
    },
    progress: {
      title: 'मेरी जल प्रगति',
      subtitle: 'सहेजे गए सुझाव, स्थानीय गतिविधियाँ और सत्यापित बनाम स्व-घोषित जानकारी का साफ़ रिकॉर्ड।',
      honestyBanner:
        'तथ्य पारदर्शिता: NIRA बिना समर्थित माप व सत्यापन के कभी यह दावा नहीं करता कि भूजल बढ़ गया या पानी बच गया।',
      metrics: {
        saved: 'सहेजे समाधान',
        planned: 'योजनाबद्ध',
        inProgress: 'कार्य जारी',
        completed: 'पूर्ण',
        communityLogs: 'गतिविधि लॉग',
        verifiedLogs: 'आधिकारिक / सत्यापित',
      },
      formTitle: 'नई गतिविधि या अपडेट दर्ज करें',
      entryTitle: 'गतिविधि का नाम',
      entryTitlePlaceholder: 'जैसे: ग्राम हैंडपंप चबूतरे के रिसाव की मरम्मत',
      category: 'श्रेणी',
      status: 'वर्तमान स्थिति',
      verification: 'जानकारी का स्रोत / सत्यापन प्रकार',
      evidenceNote: 'स्रोत संदर्भ या माप टिप्पणी',
      evidencePlaceholder: 'जैसे: पंचायत रजिस्टर प्रविष्टि #14, फोटो तिथि, या अवलोकन नोट',
      observation: 'क्या किया या देखा गया?',
      observationPlaceholder: 'ईमानदारी से लिखें कि क्या काम शुरू हुआ, पूरा हुआ या आगे क्या ज़रूरी है...',
      submitEntry: 'प्रविष्टि सहेजें',
      savedSolutionsTitle: 'चयनित समाधान की स्थिति',
      activityLogTitle: 'परियोजना एवं सामुदायिक गतिविधि लॉग',
      emptyTitle: 'अभी कोई प्रगति दर्ज नहीं की गई है',
      emptyBody:
        'मेरे समाधान पृष्ठ पर सुझाव सहेजें या ऊपर अपनी पहली वर्षा जल संचयन, तालाब मरम्मत या संरक्षण गतिविधि दर्ज करें।',
      categories: {
        rainwater_harvesting: 'वर्षा जल संचयन',
        pond_restoration: 'तालाब पुनरुद्धार',
        water_conservation: 'जल संरक्षण',
        community_participation: 'सामुदायिक भागीदारी',
        other: 'अन्य स्थानीय प्रयास',
      },
      verifications: {
        user_reported: 'उपयोगकर्ता द्वारा दर्ज',
        officially_recorded: 'आधिकारिक रूप से दर्ज',
        independently_verified: 'स्वतंत्र रूप से सत्यापित',
      },
    },
    voice: {
      reading: 'पढ़ा जा रहा है',
      paused: 'रुका हुआ',
      unavailable: 'इस ब्राउज़र में आवाज़ सुविधा उपलब्ध नहीं है।',
      noHindiVoice: 'आपके डिवाइस पर हिंदी आवाज़ इंस्टॉल नहीं है। ब्राउज़र अपनी डिफ़ॉल्ट आवाज़ उपयोग करेगा।',
      noEnglishVoice: 'समर्पित अंग्रेज़ी आवाज़ नहीं मिली। ब्राउज़र डिफ़ॉल्ट आवाज़ उपयोग करेगा।',
      languageLabel: 'आवाज़',
    },
    footer: {
      about: 'छात्र द्वारा विकसित जल सूचना मंच जो समुदायों को पानी के डेटा से सरल रोज़मर्रा के कदमों तक पहुँचाता है।',
      transparency: 'ओपन-मीटियो लाइव वर्षा अनुमान देता है; क्षेत्रीय भूजल व माँग आँकड़े स्पष्ट रूप से चिह्नित प्रदर्शन डेटा हैं।',
      enterpriseNote: 'मुख्य सामुदायिक उपकरण निःशुल्क हैं। भविष्य में NGO, FPO, CSR व स्थानीय निकायों हेतु संस्थागत योजनाएँ जोड़ी जा सकती हैं।',
      rights: 'NIRA · भारत के समुदायों के लिए',
    },
  },
};
