import { DataProvenance, LocationProfile, SurfaceWaterBody } from '../types/water';

function buildProvenance(districtEn: string, districtHi: string): DataProvenance[] {
  return [
    {
      datasetKey: 'live_rainfall',
      sourceName: {
        en: 'Open-Meteo Public Weather API (Live)',
        hi: 'ओपन-मीटियो सार्वजनिक मौसम एपीआई (लाइव)',
      },
      lastUpdated: 'Fetched on request (30-min cache)',
      observationPeriod: 'Past 30 days & 7-day forecast',
      resolution: {
        en: 'Approx. 9–11 km gridded weather model',
        hi: 'लगभग 9–11 किमी ग्रिड मौसम मॉडल',
      },
      availability: 'live',
      limitations: {
        en: 'Model-based estimate; local cloudbursts or rain gauges can differ from village readings.',
        hi: 'मॉडल-आधारित अनुमान; गाँव के स्थानीय वर्षा मापक से आँकड़े थोड़े अलग हो सकते हैं।',
      },
    },
    {
      datasetKey: 'historical_rainfall',
      sourceName: {
        en: 'IMD-style Regional Reference (Demonstration Dataset)',
        hi: 'आईएमडी-शैली क्षेत्रीय संदर्भ (प्रदर्शन डेटासेट)',
      },
      lastUpdated: 'Reference baseline · 2025',
      observationPeriod: '2016–2025 (10-year illustrative series)',
      resolution: {
        en: `District context (${districtEn}) — not village gauge data`,
        hi: `ज़िला स्तर संदर्भ (${districtHi}) — गाँव स्तर का सटीक माप नहीं`,
      },
      availability: 'demonstration',
      limitations: {
        en: 'Illustrative demonstration dataset modelled on broad agro-climatic patterns. Connect India WRIS / IMD gridded API for official figures.',
        hi: 'यह क्षेत्रीय जलवायु पैटर्न पर आधारित प्रदर्शन डेटा है। आधिकारिक आँकड़ों हेतु IMD/India-WRIS डेटा जोड़ें।',
      },
    },
    {
      datasetKey: 'groundwater',
      sourceName: {
        en: 'CGWB-style Observation Reference (Demonstration Dataset)',
        hi: 'सीजीडब्ल्यूबी-शैली भूजल संदर्भ (प्रदर्शन डेटासेट)',
      },
      lastUpdated: 'Reference baseline · Post-Monsoon 2024',
      observationPeriod: '2018–2024 (illustrative pre/post-monsoon trend)',
      resolution: {
        en: `District average (${districtEn}) — not individual borewell depth`,
        hi: `ज़िला औसत (${districtHi}) — व्यक्तिगत बोरवेल की गहराई नहीं`,
      },
      availability: 'demonstration',
      limitations: {
        en: 'Actual water table varies sharply between nearby villages and aquifers. Replace with CGWB / Atal Bhujal official station records.',
        hi: 'पास के गाँवों में भी भूजल स्तर अलग हो सकता है। आधिकारिक CGWB/अटल भूजल डेटा से सत्यापन आवश्यक है।',
      },
    },
    {
      datasetKey: 'surface_demand',
      sourceName: {
        en: 'CWC / Census / Agriculture Reference (Demonstration Dataset)',
        hi: 'सीडब्ल्यूसी / जनगणना / कृषि संदर्भ (प्रदर्शन डेटासेट)',
      },
      lastUpdated: 'Reference baseline · 2024',
      observationPeriod: 'Indicative district shares',
      resolution: {
        en: 'District-level indicator only',
        hi: 'केवल ज़िला-स्तरीय संकेतक',
      },
      availability: 'demonstration',
      limitations: {
        en: 'Approximate public locations and demand proportions for prototype demonstration. Connect State Irrigation & Census datasets for official planning.',
        hi: 'यह प्रोटोटाइप प्रदर्शन हेतु अनुमानित अनुपात हैं। आधिकारिक योजना हेतु राज्य सिंचाई व जनगणना डेटा जोड़ें।',
      },
    },
  ];
}

function makeMonthly(
  pattern: [number, number, number, number, number, number, number, number, number, number, number, number],
  recentFactor: number
) {
  const months = [
    ['Jan', 'जन'],
    ['Feb', 'फ़र'],
    ['Mar', 'मार्च'],
    ['Apr', 'अप्रै'],
    ['May', 'मई'],
    ['Jun', 'जून'],
    ['Jul', 'जुला'],
    ['Aug', 'अग'],
    ['Sep', 'सित'],
    ['Oct', 'अक्टू'],
    ['Nov', 'नव'],
    ['Dec', 'दिस'],
  ];
  return months.map(([m, mh], i) => {
    const wobble = i === 6 ? 1.08 : i === 7 ? 0.92 : i === 8 ? 0.96 : 1;
    const recent = Math.max(0, Math.round(pattern[i] * recentFactor * wobble));
    return {
      month: m,
      monthHi: mh,
      avgMm: pattern[i],
      recentMm: recent,
      isMonsoon: i >= 5 && i <= 8,
    };
  });
}

function makeAnnual(normal: number, factors: number[]) {
  return factors.map((f, idx) => ({
    year: 2016 + idx,
    totalMm: Math.round(normal * f),
    normalMm: normal,
  }));
}

export const INDIA_LOCATIONS: LocationProfile[] = [
  {
    id: 'rj-jaipur',
    state: { en: 'Rajasthan', hi: 'राजस्थान' },
    stateCode: 'RJ',
    district: { en: 'Jaipur', hi: 'जयपुर' },
    lat: 26.9124,
    lng: 75.7873,
    agroClimaticZone: { en: 'Semi-Arid Eastern Plains', hi: 'अर्ध-शुष्क पूर्वी मैदान' },
    geology: 'arid-sandy',
    terrain: 'semi-arid',
    basin: { en: 'Banganga–Banas Sub-basin', hi: 'बाणगंगा-बनास उप-बेसिन' },
    blocks: [
      {
        id: 'amer',
        name: { en: 'Amer', hi: 'आमेर' },
        villages: [
          { id: 'kukas', name: { en: 'Kukas', hi: 'कूकस' } },
          { id: 'chanda', name: { en: 'Chanda', hi: 'चांदा' } },
          { id: 'achrol', name: { en: 'Achrol', hi: 'अचरोल' } },
        ],
      },
      {
        id: 'sanganer',
        name: { en: 'Sanganer', hi: 'सांगानेर' },
        villages: [
          { id: 'muhana', name: { en: 'Muhana', hi: 'मुहाना' } },
          { id: 'vatika', name: { en: 'Vatika', hi: 'वाटिका' } },
        ],
      },
      {
        id: 'chomu',
        name: { en: 'Chomu', hi: 'चौमूं' },
        villages: [
          { id: 'govindgarh', name: { en: 'Govindgarh', hi: 'गोविंदगढ़' } },
          { id: 'samod', name: { en: 'Samod', hi: 'सामोद' } },
        ],
      },
    ],
    rainfall: {
      normalAnnualMm: 560,
      monsoonSharePct: 86,
      variabilityIndex: 'high',
      unusualNote: {
        en: 'Most rain arrives in a short June–September window, with dry spells and occasional intense downpours.',
        hi: 'अधिकांश वर्षा जून–सितंबर के छोटे समय में होती है; बीच में लंबे सूखे अंतराल और अचानक तेज़ बारिश देखी जाती है।',
      },
      monthly: makeMonthly([6, 8, 5, 4, 14, 58, 185, 168, 72, 20, 8, 12], 0.91),
      annualTrend: makeAnnual(560, [0.89, 0.78, 0.94, 1.05, 0.82, 0.91, 1.12, 0.86, 0.95, 0.88]),
    },
    groundwater: {
      stressCategory: 'over-exploited',
      extractionStagePct: 162,
      rechargePotential: 'moderate',
      seasonalSwingM: 3.8,
      observationDate: 'Post-monsoon 2024 (reference)',
      coverageNote: {
        en: 'District-level illustrative indicator across alluvial and fractured zones.',
        hi: 'जलोढ़ व चट्टानी क्षेत्रों का ज़िला-स्तरीय प्रदर्शन संकेतक।',
      },
      history: [
        { year: 2018, preMonsoonM: 32.4, postMonsoonM: 29.1 },
        { year: 2019, preMonsoonM: 33.8, postMonsoonM: 30.2 },
        { year: 2020, preMonsoonM: 35.1, postMonsoonM: 31.0 },
        { year: 2021, preMonsoonM: 36.2, postMonsoonM: 32.6 },
        { year: 2022, preMonsoonM: 37.9, postMonsoonM: 33.8 },
        { year: 2023, preMonsoonM: 38.6, postMonsoonM: 34.9 },
        { year: 2024, preMonsoonM: 40.1, postMonsoonM: 36.3 },
      ],
    },
    surfaceWater: [
      {
        id: 'sw-rj-1',
        name: { en: 'Ramgarh Lake (seasonal/dry bed)', hi: 'रामगढ़ झील (मौसमी)' },
        type: 'lake',
        lat: 27.018,
        lng: 76.074,
        approxDistanceKm: 32,
        seasonalNote: {
          en: 'Historically important reservoir; reduced inflows require catchment restoration.',
          hi: 'ऐतिहासिक रूप से महत्वपूर्ण जलाशय; जल प्रवाह कम होने से जलग्रहण क्षेत्र सुधार की आवश्यकता है।',
        },
        isDemo: true,
      },
      {
        id: 'sw-rj-2',
        name: { en: 'Bisalpur Dam (regional supply)', hi: 'बीसलपुर बाँध (क्षेत्रीय आपूर्ति)' },
        type: 'dam',
        lat: 25.926,
        lng: 75.462,
        approxDistanceKm: 118,
        seasonalNote: {
          en: 'Key drinking-water reservoir supporting urban and rural schemes across the district.',
          hi: 'ज़िले की पेयजल योजनाओं का प्रमुख जलाशय।',
        },
        isDemo: true,
      },
      {
        id: 'sw-rj-3',
        name: { en: 'Amanishah Nallah / Dravyavati Channel', hi: 'द्रव्यवती जल मार्ग' },
        type: 'river',
        lat: 26.86,
        lng: 75.79,
        approxDistanceKm: 6,
        seasonalNote: {
          en: 'Mostly seasonal storm-water drainage channel with rehabilitated stretches.',
          hi: 'मुख्यतः मौसमी वर्षाती नाला, जिसके कुछ हिस्सों का पुनरुद्धार किया गया है।',
        },
        isDemo: true,
      },
    ],
    demand: {
      approxPopulationLakhs: 72,
      agricultureSharePct: 68,
      domesticSharePct: 24,
      industrialSharePct: 8,
      dominantCrops: { en: 'Wheat, Bajra, Mustard, Vegetables', hi: 'गेहूँ, बाजरा, सरसों, सब्ज़ियाँ' },
      irrigationNote: {
        en: 'Heavy reliance on borewells during Rabi winter season increases stress on deeper aquifers.',
        hi: 'रबी के मौसम में बोरवेल पर अधिक निर्भरता से गहरे भूजल पर दबाव बढ़ता है।',
      },
      municipalNote: {
        en: 'Growing peri-urban demand competes with farm groundwater pumping.',
        hi: 'बढ़ती शहरी व अर्ध-शहरी माँग कृषि भूजल पंपिंग के साथ प्रतिस्पर्धा करती है।',
      },
      industrialNote: {
        en: 'Textiles, small manufacturing, and construction require careful water reuse.',
        hi: 'कपड़ा, लघु उद्योग व निर्माण कार्यों में जल पुनर्चक्रण आवश्यक है।',
      },
    },
    dataProvenance: buildProvenance('Jaipur', 'जयपुर'),
  },
  {
    id: 'mh-ahmednagar',
    state: { en: 'Maharashtra', hi: 'महाराष्ट्र' },
    stateCode: 'MH',
    district: { en: 'Ahmednagar (Ahilyanagar)', hi: 'अहमदनगर (अहिल्यानगर)' },
    lat: 19.0948,
    lng: 74.748,
    agroClimaticZone: { en: 'Rain-Shadow Scarcity Zone', hi: 'वृष्टि-छाया अभाव क्षेत्र' },
    geology: 'basalt',
    terrain: 'plateau',
    basin: { en: 'Godavari–Bhima Basin', hi: 'गोदावरी-भीमा बेसिन' },
    blocks: [
      {
        id: 'parner',
        name: { en: 'Parner', hi: 'पारनेर' },
        villages: [
          { id: 'ralegan', name: { en: 'Ralegan Siddhi', hi: 'रालेगण सिद्धि' } },
          { id: 'takli', name: { en: 'Takli Dhokeshwar', hi: 'टाकली ढोकेश्वर' } },
        ],
      },
      {
        id: 'nagar',
        name: { en: 'Nagar', hi: 'नगर' },
        villages: [
          { id: 'hiware', name: { en: 'Hiware Bazar', hi: 'हिवरे बाज़ार' } },
          { id: 'burudgaon', name: { en: 'Burudgaon', hi: 'बुरुडगाँव' } },
        ],
      },
    ],
    rainfall: {
      normalAnnualMm: 525,
      monsoonSharePct: 81,
      variabilityIndex: 'high',
      unusualNote: {
        en: 'Rain-shadow location causes frequent dry years and sharp differences between neighbouring valleys.',
        hi: 'वृष्टि-छाया क्षेत्र होने से अक्सर सूखे वर्ष आते हैं और पास की घाटियों में भी बारिश अलग होती है।',
      },
      monthly: makeMonthly([2, 1, 4, 9, 22, 92, 118, 96, 128, 42, 9, 2], 0.87),
      annualTrend: makeAnnual(525, [0.76, 0.92, 0.68, 1.15, 0.94, 0.81, 1.08, 0.72, 0.89, 0.84]),
    },
    groundwater: {
      stressCategory: 'critical',
      extractionStagePct: 96,
      rechargePotential: 'moderate',
      seasonalSwingM: 5.1,
      observationDate: 'Post-monsoon 2024 (reference)',
      coverageNote: {
        en: 'Deccan basalt hard-rock aquifers fill quickly in good rains but empty rapidly in summer.',
        hi: 'बेसाल्ट चट्टानी जलभृत अच्छी बारिश में भरते हैं पर गर्मियों में तेज़ी से खाली होते हैं।',
      },
      history: [
        { year: 2018, preMonsoonM: 16.5, postMonsoonM: 11.2 },
        { year: 2019, preMonsoonM: 17.8, postMonsoonM: 12.1 },
        { year: 2020, preMonsoonM: 15.9, postMonsoonM: 10.6 },
        { year: 2021, preMonsoonM: 17.2, postMonsoonM: 11.9 },
        { year: 2022, preMonsoonM: 18.4, postMonsoonM: 13.0 },
        { year: 2023, preMonsoonM: 19.6, postMonsoonM: 14.5 },
        { year: 2024, preMonsoonM: 20.4, postMonsoonM: 15.1 },
      ],
    },
    surfaceWater: [
      {
        id: 'sw-mh-1',
        name: { en: 'Mula Dam Reservoir', hi: 'मूला बाँध जलाशय' },
        type: 'reservoir',
        lat: 19.354,
        lng: 74.591,
        approxDistanceKm: 34,
        seasonalNote: {
          en: 'Major irrigation reservoir; summer drawdown limits tail-end canal reliability.',
          hi: 'प्रमुख सिंचाई जलाशय; गर्मियों में जल स्तर घटने से अंतिम छोर तक पानी कम पहुँचता है।',
        },
        isDemo: true,
      },
      {
        id: 'sw-mh-2',
        name: { en: 'Sina River', hi: 'सीना नदी' },
        type: 'river',
        lat: 19.06,
        lng: 74.73,
        approxDistanceKm: 5,
        seasonalNote: {
          en: 'Non-perennial river where small check dams help retain post-monsoon flow.',
          hi: 'मौसमी नदी; छोटे चेक डैम से बारिश के बाद पानी रोकने में मदद मिलती है।',
        },
        isDemo: true,
      },
      {
        id: 'sw-mh-3',
        name: { en: 'Bhandardara Reservoir', hi: 'भंडारदरा जलाशय' },
        type: 'dam',
        lat: 19.546,
        lng: 73.762,
        approxDistanceKm: 112,
        seasonalNote: {
          en: 'Upper Western Ghats dam feeding the Pravara river system.',
          hi: 'प्रवरा नदी प्रणाली को पानी देने वाला ऊपरी बाँध।',
        },
        isDemo: true,
      },
    ],
    demand: {
      approxPopulationLakhs: 48,
      agricultureSharePct: 81,
      domesticSharePct: 14,
      industrialSharePct: 5,
      dominantCrops: { en: 'Jowar, Sugarcane, Onion, Pomegranate', hi: 'ज्वार, गन्ना, प्याज़, अनार' },
      irrigationNote: {
        en: 'Water-intensive crops in low-rainfall blocks strongly shape seasonal scarcity.',
        hi: 'कम वर्षा वाले क्षेत्रों में अधिक पानी वाली फ़सलें मौसमी संकट को बढ़ाती हैं।',
      },
      municipalNote: {
        en: 'Several upland villages rely on summer water tankers in weak-monsoon years.',
        hi: 'कमज़ोर मानसून में ऊँचे गाँवों को गर्मियों में टैंकर पर निर्भर रहना पड़ता है।',
      },
      industrialNote: {
        en: 'Agro-processing and sugar units create localized seasonal water demand.',
        hi: 'कृषि-प्रसंस्करण व चीनी मिलों से मौसमी जल माँग बढ़ती है।',
      },
    },
    dataProvenance: buildProvenance('Ahmednagar', 'अहमदनगर'),
  },
  {
    id: 'pb-ludhiana',
    state: { en: 'Punjab', hi: 'पंजाब' },
    stateCode: 'PB',
    district: { en: 'Ludhiana', hi: 'लुधियाना' },
    lat: 30.901,
    lng: 75.8573,
    agroClimaticZone: { en: 'Central Alluvial Plains', hi: 'मध्य जलोढ़ मैदान' },
    geology: 'alluvial',
    terrain: 'plains',
    basin: { en: 'Sutlej Basin', hi: 'सतलुज बेसिन' },
    blocks: [
      {
        id: 'jagran',
        name: { en: 'Jagraon', hi: 'जगराओं' },
        villages: [
          { id: 'sidhwan', name: { en: 'Sidhwan Bet', hi: 'सिधवां बेट' } },
          { id: 'galib', name: { en: 'Galib Kalan', hi: 'गालिब कलां' } },
        ],
      },
      {
        id: 'samrala',
        name: { en: 'Samrala', hi: 'समराला' },
        villages: [
          { id: 'machhiwara', name: { en: 'Machhiwara', hi: 'माछीवाड़ा' } },
        ],
      },
    ],
    rainfall: {
      normalAnnualMm: 690,
      monsoonSharePct: 76,
      variabilityIndex: 'moderate',
      unusualNote: {
        en: 'Receives both monsoon rain and mild winter showers, yet pumping far exceeds annual recharge.',
        hi: 'मानसून और हल्की सर्दी की वर्षा दोनों मिलती हैं, फिर भी जल निकासी पुनर्भरण से कहीं अधिक है।',
      },
      monthly: makeMonthly([26, 29, 24, 15, 18, 66, 212, 182, 86, 12, 7, 13], 0.94),
      annualTrend: makeAnnual(690, [0.92, 0.96, 1.04, 0.88, 0.85, 0.95, 1.02, 1.14, 0.87, 0.91]),
    },
    groundwater: {
      stressCategory: 'over-exploited',
      extractionStagePct: 178,
      rechargePotential: 'high',
      seasonalSwingM: 2.2,
      observationDate: 'Post-monsoon 2024 (reference)',
      coverageNote: {
        en: 'Deep alluvial sands store abundant water, but continuous heavy pumping lowers levels every year.',
        hi: 'गहरी जलोढ़ रेत में पर्याप्त जल है, पर लगातार तेज़ पंपिंग से स्तर हर वर्ष नीचे जा रहा है।',
      },
      history: [
        { year: 2018, preMonsoonM: 21.8, postMonsoonM: 20.1 },
        { year: 2019, preMonsoonM: 22.9, postMonsoonM: 21.0 },
        { year: 2020, preMonsoonM: 23.7, postMonsoonM: 21.9 },
        { year: 2021, preMonsoonM: 24.8, postMonsoonM: 22.8 },
        { year: 2022, preMonsoonM: 25.9, postMonsoonM: 23.9 },
        { year: 2023, preMonsoonM: 26.8, postMonsoonM: 24.6 },
        { year: 2024, preMonsoonM: 27.7, postMonsoonM: 25.5 },
      ],
    },
    surfaceWater: [
      {
        id: 'sw-pb-1',
        name: { en: 'Sutlej River', hi: 'सतलुज नदी' },
        type: 'river',
        lat: 30.992,
        lng: 75.812,
        approxDistanceKm: 13,
        seasonalNote: {
          en: 'Perennial Himalayan-fed river flowing north of the city.',
          hi: 'बारहमासी नदी, जो ज़िले के उत्तर भाग से बहती है।',
        },
        isDemo: true,
      },
      {
        id: 'sw-pb-2',
        name: { en: 'Sirhind Canal Branch', hi: 'सरहिंद नहर शाखा' },
        type: 'reservoir',
        lat: 30.86,
        lng: 75.94,
        approxDistanceKm: 9,
        seasonalNote: {
          en: 'Canal network offers surface irrigation potential to reduce tubewell pumping.',
          hi: 'नहर नेटवर्क ट्यूबवेल पंपिंग कम करने में सहायक हो सकता है।',
        },
        isDemo: true,
      },
    ],
    demand: {
      approxPopulationLakhs: 39,
      agricultureSharePct: 79,
      domesticSharePct: 12,
      industrialSharePct: 9,
      dominantCrops: { en: 'Paddy (Rice), Wheat, Maize, Potato', hi: 'धान, गेहूँ, मक्का, आलू' },
      irrigationNote: {
        en: 'Flood irrigation of paddy during hot May–June drives the sharpest groundwater withdrawal.',
        hi: 'मई–जून की गर्मी में धान की बाढ़-सिंचाई से सर्वाधिक भूजल निकाला जाता है।',
      },
      municipalNote: {
        en: 'Deepening tubewells raise electricity and household water costs.',
        hi: 'गहरे होते ट्यूबवेल से बिजली और जल आपूर्ति खर्च बढ़ता है।',
      },
      industrialNote: {
        en: 'Dyeing and manufacturing units require treatment and closed-loop recycling.',
        hi: 'रंगाई व औद्योगिक इकाइयों में उपचार व पुनर्चक्रण आवश्यक है।',
      },
    },
    dataProvenance: buildProvenance('Ludhiana', 'लुधियाना'),
  },
  {
    id: 'mp-chhatarpur',
    state: { en: 'Madhya Pradesh', hi: 'मध्य प्रदेश' },
    stateCode: 'MP',
    district: { en: 'Chhatarpur (Bundelkhand)', hi: 'छतरपुर (बुंदेलखंड)' },
    lat: 24.9168,
    lng: 79.5882,
    agroClimaticZone: { en: 'Bundelkhand Plateau', hi: 'बुंदेलखंड पठार' },
    geology: 'hard-rock',
    terrain: 'plateau',
    basin: { en: 'Ken–Dhasan Basin', hi: 'केन-धसान बेसिन' },
    blocks: [
      {
        id: 'rajnagar',
        name: { en: 'Rajnagar', hi: 'राजनगर' },
        villages: [
          { id: 'khajuraho-r', name: { en: 'Khajuraho Rural', hi: 'खजुराहो ग्रामीण' } },
          { id: 'bamitha', name: { en: 'Bamitha', hi: 'बमीठा' } },
        ],
      },
      {
        id: 'bijawar',
        name: { en: 'Bijawar', hi: 'बिजावर' },
        villages: [
          { id: 'satai', name: { en: 'Satai', hi: 'सटई' } },
        ],
      },
    ],
    rainfall: {
      normalAnnualMm: 980,
      monsoonSharePct: 89,
      variabilityIndex: 'high',
      unusualNote: {
        en: 'Moderate total rainfall falls quickly on sloped granite rock, causing rapid runoff unless traditional tanks slow it down.',
        hi: 'मध्यम कुल वर्षा कठोर पठारी ज़मीन पर तेज़ी से बह जाती है, जब तक पुराने तालाब इसे न रोकें।',
      },
      monthly: makeMonthly([14, 12, 8, 5, 11, 108, 310, 305, 165, 28, 8, 6], 0.9),
      annualTrend: makeAnnual(980, [0.81, 0.74, 0.95, 1.12, 0.96, 1.08, 0.84, 0.92, 1.05, 0.89]),
    },
    groundwater: {
      stressCategory: 'semi-critical',
      extractionStagePct: 78,
      rechargePotential: 'moderate',
      seasonalSwingM: 4.9,
      observationDate: 'Post-monsoon 2024 (reference)',
      coverageNote: {
        en: 'Granite fractures hold limited storage, making surface tanks and recharge wells crucial.',
        hi: 'ग्रेनाइट दरारों में भंडारण सीमित है; इसलिए तालाब और रिचार्ज कुएँ अत्यंत उपयोगी हैं।',
      },
      history: [
        { year: 2018, preMonsoonM: 12.6, postMonsoonM: 7.4 },
        { year: 2019, preMonsoonM: 13.4, postMonsoonM: 8.1 },
        { year: 2020, preMonsoonM: 12.9, postMonsoonM: 7.6 },
        { year: 2021, preMonsoonM: 13.8, postMonsoonM: 8.4 },
        { year: 2022, preMonsoonM: 14.2, postMonsoonM: 9.0 },
        { year: 2023, preMonsoonM: 14.9, postMonsoonM: 9.7 },
        { year: 2024, preMonsoonM: 15.6, postMonsoonM: 10.2 },
      ],
    },
    surfaceWater: [
      {
        id: 'sw-mp-1',
        name: { en: 'Ken River', hi: 'केन नदी' },
        type: 'river',
        lat: 24.83,
        lng: 79.92,
        approxDistanceKm: 36,
        seasonalNote: {
          en: 'Primary regional river draining plateau streams northward.',
          hi: 'पठारी नालों का जल उत्तर की ओर ले जाने वाली प्रमुख नदी।',
        },
        isDemo: true,
      },
      {
        id: 'sw-mp-2',
        name: { en: 'Traditional Chandela Tank Cluster', hi: 'पारंपरिक चंदेल तालाब समूह' },
        type: 'pond',
        lat: 24.94,
        lng: 79.64,
        approxDistanceKm: 8,
        seasonalNote: {
          en: 'Historic cascading village ponds offer high potential for desilting and repair.',
          hi: 'गाद सफाई व मरम्मत से इन ऐतिहासिक तालाबों की भंडारण क्षमता बेहतर की जा सकती है।',
        },
        isDemo: true,
      },
    ],
    demand: {
      approxPopulationLakhs: 19,
      agricultureSharePct: 84,
      domesticSharePct: 14,
      industrialSharePct: 2,
      dominantCrops: { en: 'Wheat, Gram (Chana), Sesame, Pulses', hi: 'गेहूँ, चना, तिल, दालें' },
      irrigationNote: {
        en: 'Strong seasonal shift: dry winter and summer depend heavily on stored tank water and shallow wells.',
        hi: 'सर्दियों और गर्मियों की सिंचाई तालाबों व उथले कुओं के पानी पर निर्भर करती है।',
      },
      municipalNote: {
        en: 'Drinking water availability drops sharply during April–June in rocky hamlets.',
        hi: 'चट्टानी टोलों में अप्रैल–जून में पेयजल की कमी बढ़ जाती है।',
      },
      industrialNote: {
        en: 'Limited industrial load; rural domestic and farm planning remain top priority.',
        hi: 'औद्योगिक माँग कम है; ग्रामीण पेयजल व खेती प्राथमिकता हैं।',
      },
    },
    dataProvenance: buildProvenance('Chhatarpur', 'छतरपुर'),
  },
  {
    id: 'tn-madurai',
    state: { en: 'Tamil Nadu', hi: 'तमिलनाडु' },
    stateCode: 'TN',
    district: { en: 'Madurai', hi: 'मदुरै' },
    lat: 9.9252,
    lng: 78.1198,
    agroClimaticZone: { en: 'Southern Hard-Rock Zone', hi: 'दक्षिणी कठोर चट्टान क्षेत्र' },
    geology: 'hard-rock',
    terrain: 'semi-arid',
    basin: { en: 'Vaigai River Basin', hi: 'वैगई नदी बेसिन' },
    blocks: [
      {
        id: 'melur',
        name: { en: 'Melur', hi: 'मेलुर' },
        villages: [
          { id: 'kottampatti', name: { en: 'Kottampatti', hi: 'कोट्टमपट्टी' } },
          { id: 'keelavalavu', name: { en: 'Keelavalavu', hi: 'कीलावलवु' } },
        ],
      },
      {
        id: 'usilampatti',
        name: { en: 'Usilampatti', hi: 'उसीलमपट्टी' },
        villages: [
          { id: 'chellampatti', name: { en: 'Chellampatti', hi: 'चेल्लमपट्टी' } },
        ],
      },
    ],
    rainfall: {
      normalAnnualMm: 840,
      monsoonSharePct: 58,
      variabilityIndex: 'moderate',
      unusualNote: {
        en: 'Distinct dual monsoon: receives moderate rain in June–Sept and heavy northeast monsoon showers in Oct–Dec.',
        hi: 'यहाँ दो मानसून होते हैं: जून–सितंबर में मध्यम और अक्टूबर–दिसंबर में अधिक वर्षा होती है।',
      },
      monthly: makeMonthly([16, 12, 18, 48, 68, 44, 52, 88, 124, 186, 134, 50], 0.96),
      annualTrend: makeAnnual(840, [0.72, 0.94, 0.86, 1.06, 0.98, 1.18, 1.09, 0.95, 1.02, 0.93]),
    },
    groundwater: {
      stressCategory: 'semi-critical',
      extractionStagePct: 84,
      rechargePotential: 'moderate',
      seasonalSwingM: 3.4,
      observationDate: 'Post-monsoon 2024 (reference)',
      coverageNote: {
        en: 'Historic eris/kanmai tanks remain the primary bridge between rainfall and groundwater.',
        hi: 'पारंपरिक तालाब (कनमई) वर्षा और भूजल के बीच सबसे अहम कड़ी हैं।',
      },
      history: [
        { year: 2018, preMonsoonM: 9.8, postMonsoonM: 6.5 },
        { year: 2019, preMonsoonM: 10.2, postMonsoonM: 6.9 },
        { year: 2020, preMonsoonM: 9.5, postMonsoonM: 6.2 },
        { year: 2021, preMonsoonM: 9.1, postMonsoonM: 5.8 },
        { year: 2022, preMonsoonM: 9.7, postMonsoonM: 6.4 },
        { year: 2023, preMonsoonM: 10.3, postMonsoonM: 6.9 },
        { year: 2024, preMonsoonM: 10.9, postMonsoonM: 7.4 },
      ],
    },
    surfaceWater: [
      {
        id: 'sw-tn-1',
        name: { en: 'Vaigai River', hi: 'वैगई नदी' },
        type: 'river',
        lat: 9.93,
        lng: 78.12,
        approxDistanceKm: 2,
        seasonalNote: {
          en: 'Seasonal river regulated by releases from Vaigai Dam.',
          hi: 'वैगई बाँध से पानी छोड़े जाने पर प्रवाह वाली मौसमी नदी।',
        },
        isDemo: true,
      },
      {
        id: 'sw-tn-2',
        name: { en: 'Vandiyur Kanmai (Tank)', hi: 'वंडियूर कनमई (तालाब)' },
        type: 'lake',
        lat: 9.918,
        lng: 78.165,
        approxDistanceKm: 6,
        seasonalNote: {
          en: 'Large urban-edge tank needing clean inlet channels to recharge nearby wells.',
          hi: 'आसपास के कुओं के पुनर्भरण हेतु साफ़ जल-मार्ग की आवश्यकता वाला प्रमुख तालाब।',
        },
        isDemo: true,
      },
      {
        id: 'sw-tn-3',
        name: { en: 'Vaigai Dam', hi: 'वैगई बाँध' },
        type: 'dam',
        lat: 10.054,
        lng: 77.59,
        approxDistanceKm: 62,
        seasonalNote: {
          en: 'Key storage reservoir serving irrigation and municipal water needs.',
          hi: 'सिंचाई व शहरी पेयजल का मुख्य जलाशय।',
        },
        isDemo: true,
      },
    ],
    demand: {
      approxPopulationLakhs: 32,
      agricultureSharePct: 72,
      domesticSharePct: 21,
      industrialSharePct: 7,
      dominantCrops: { en: 'Paddy, Banana, Sugarcane, Cotton, Jasmine', hi: 'धान, केला, गन्ना, कपास, चमेली' },
      irrigationNote: {
        en: 'Restoring feeder channels to traditional tanks lowers summer pumping pressure.',
        hi: 'पारंपरिक तालाबों की नालियों को सुधारने से गर्मियों में पंपिंग दबाव घटता है।',
      },
      municipalNote: {
        en: 'Growing town demand encourages rooftop rainwater harvesting across homes.',
        hi: 'बढ़ती शहरी माँग के कारण घरों में छत वर्षा जल संचयन महत्वपूर्ण है।',
      },
      industrialNote: {
        en: 'Small textile and food-processing units benefit from reuse planning.',
        hi: 'लघु वस्त्र व खाद्य इकाइयों में जल पुनर्चक्रण लाभदायक है।',
      },
    },
    dataProvenance: buildProvenance('Madurai', 'मदुरै'),
  },
  {
    id: 'br-gaya',
    state: { en: 'Bihar', hi: 'बिहार' },
    stateCode: 'BR',
    district: { en: 'Gaya', hi: 'गया' },
    lat: 24.7914,
    lng: 85.0002,
    agroClimaticZone: { en: 'South Bihar Alluvial Plains', hi: 'दक्षिण बिहार जलोढ़ मैदान' },
    geology: 'alluvial',
    terrain: 'plains',
    basin: { en: 'Phalgu–Punpun Sub-basin', hi: 'फल्गु-पुनपुन उप-बेसिन' },
    blocks: [
      {
        id: 'bodhgaya',
        name: { en: 'Bodh Gaya', hi: 'बोधगया' },
        villages: [
          { id: 'sujata', name: { en: 'Bakraur', hi: 'बकरौर' } },
          { id: 'mastipur', name: { en: 'Mastipur', hi: 'मस्तीपुर' } },
        ],
      },
      {
        id: 'wazirganj',
        name: { en: 'Wazirganj', hi: 'वजीरगंज' },
        villages: [
          { id: 'khemda', name: { en: 'Khemda', hi: 'खेमदा' } },
        ],
      },
    ],
    rainfall: {
      normalAnnualMm: 1090,
      monsoonSharePct: 86,
      variabilityIndex: 'moderate',
      unusualNote: {
        en: 'Strong monsoon rainfall contrasts with dry hot springs where traditional ahar-pyne systems once held water longer.',
        hi: 'अच्छी मानसून वर्षा के बावजूद गर्मियाँ सूखी रहती हैं; पारंपरिक आहर-पाइन प्रणाली जल को लंबे समय तक रोकती थी।',
      },
      monthly: makeMonthly([12, 14, 9, 8, 22, 134, 318, 294, 192, 58, 12, 17], 0.91),
      annualTrend: makeAnnual(1090, [0.95, 0.88, 0.78, 1.02, 1.14, 1.11, 0.79, 0.83, 0.96, 0.92]),
    },
    groundwater: {
      stressCategory: 'semi-critical',
      extractionStagePct: 71,
      rechargePotential: 'high',
      seasonalSwingM: 3.1,
      observationDate: 'Post-monsoon 2024 (reference)',
      coverageNote: {
        en: 'Shallower water tables near the Phalgu; deeper seasonal dips in southern upland blocks.',
        hi: 'फल्गु के पास उथला भूजल; दक्षिणी ऊँचे प्रखंडों में गर्मियों में अधिक गिरावट।',
      },
      history: [
        { year: 2018, preMonsoonM: 8.6, postMonsoonM: 5.2 },
        { year: 2019, preMonsoonM: 9.2, postMonsoonM: 5.8 },
        { year: 2020, preMonsoonM: 8.4, postMonsoonM: 5.0 },
        { year: 2021, preMonsoonM: 8.9, postMonsoonM: 5.5 },
        { year: 2022, preMonsoonM: 9.8, postMonsoonM: 6.4 },
        { year: 2023, preMonsoonM: 10.6, postMonsoonM: 7.2 },
        { year: 2024, preMonsoonM: 11.1, postMonsoonM: 7.6 },
      ],
    },
    surfaceWater: [
      {
        id: 'sw-br-1',
        name: { en: 'Phalgu River', hi: 'फल्गु नदी' },
        type: 'river',
        lat: 24.79,
        lng: 85.01,
        approxDistanceKm: 2,
        seasonalNote: {
          en: 'Wide sandy-bed river with seasonal flow and rubber-dam water retention stretch.',
          hi: 'चौड़े रेतीले तल वाली मौसमी नदी, जहाँ रबर डैम से पानी रोका जाता है।',
        },
        isDemo: true,
      },
      {
        id: 'sw-br-2',
        name: { en: 'Traditional Ahar-Pyne Channels', hi: 'पारंपरिक आहर-पाइन प्रणाली' },
        type: 'pond',
        lat: 24.71,
        lng: 85.04,
        approxDistanceKm: 11,
        seasonalNote: {
          en: 'Historic gravity-fed earthen tanks ideal for low-cost community restoration.',
          hi: 'कम लागत में सामुदायिक मरम्मत के लिए उपयुक्त पारंपरिक मिट्टी के जल-स्रोत।',
        },
        isDemo: true,
      },
    ],
    demand: {
      approxPopulationLakhs: 47,
      agricultureSharePct: 80,
      domesticSharePct: 17,
      industrialSharePct: 3,
      dominantCrops: { en: 'Paddy, Wheat, Pulses, Vegetables', hi: 'धान, गेहूँ, दालें, सब्ज़ियाँ' },
      irrigationNote: {
        en: 'Reviving earthen ahars and pynes can reduce diesel/electric groundwater pumping.',
        hi: 'आहर-पाइन के पुनरुद्धार से डीजल/बिजली पंपिंग पर निर्भरता घट सकती है।',
      },
      municipalNote: {
        en: 'Handpumps in upland pockets can run low during peak May heat.',
        hi: 'मई की तेज़ गर्मी में ऊँचे क्षेत्रों के हैंडपंपों में पानी कम हो सकता है।',
      },
      industrialNote: {
        en: 'Modest commercial demand focused around tourism and small grain mills.',
        hi: 'पर्यटन व छोटे मिलों से सीमित व्यावसायिक माँग।',
      },
    },
    dataProvenance: buildProvenance('Gaya', 'गया'),
  },
  {
    id: 'gj-rajkot',
    state: { en: 'Gujarat', hi: 'गुजरात' },
    stateCode: 'GJ',
    district: { en: 'Rajkot (Saurashtra)', hi: 'राजकोट (सौराष्ट्र)' },
    lat: 22.3039,
    lng: 70.8022,
    agroClimaticZone: { en: 'Saurashtra Semi-Arid', hi: 'सौराष्ट्र अर्ध-शुष्क क्षेत्र' },
    geology: 'basalt',
    terrain: 'semi-arid',
    basin: { en: 'Aji–Bhadar Basin', hi: 'आजी-भादर बेसिन' },
    blocks: [
      {
        id: 'jasdan',
        name: { en: 'Jasdan', hi: 'जसदण' },
        villages: [
          { id: 'vichia', name: { en: 'Vinchhiya', hi: 'विंछिया' } },
        ],
      },
      {
        id: 'gondal',
        name: { en: 'Gondal', hi: 'गोंडल' },
        villages: [
          { id: 'kotda', name: { en: 'Kotda Sangani', hi: 'कोटड़ा सांगाणी' } },
        ],
      },
    ],
    rainfall: {
      normalAnnualMm: 615,
      monsoonSharePct: 92,
      variabilityIndex: 'high',
      unusualNote: {
        en: 'Very high monsoon concentration: almost all rain falls in 10–14 weeks with erratic yearly totals.',
        hi: 'वर्षा अत्यधिक केंद्रित है: लगभग सारा पानी 10–14 हफ्तों में बरसता है और हर साल अलग होता है।',
      },
      monthly: makeMonthly([1, 1, 1, 2, 6, 98, 224, 152, 92, 26, 8, 4], 1.03),
      annualTrend: makeAnnual(615, [0.85, 0.91, 0.61, 1.32, 1.24, 0.96, 1.15, 0.98, 1.22, 0.94]),
    },
    groundwater: {
      stressCategory: 'critical',
      extractionStagePct: 91,
      rechargePotential: 'high',
      seasonalSwingM: 4.5,
      observationDate: 'Post-monsoon 2024 (reference)',
      coverageNote: {
        en: 'Well-known for community check-dam traditions that recharge shallow basalt wells.',
        hi: 'उथले बेसाल्ट कुओं के पुनर्भरण हेतु सामुदायिक चेक डैम परंपरा के लिए प्रसिद्ध।',
      },
      history: [
        { year: 2018, preMonsoonM: 18.2, postMonsoonM: 13.5 },
        { year: 2019, preMonsoonM: 16.4, postMonsoonM: 11.4 },
        { year: 2020, preMonsoonM: 15.8, postMonsoonM: 10.9 },
        { year: 2021, preMonsoonM: 16.6, postMonsoonM: 11.8 },
        { year: 2022, preMonsoonM: 17.1, postMonsoonM: 12.2 },
        { year: 2023, preMonsoonM: 17.8, postMonsoonM: 13.0 },
        { year: 2024, preMonsoonM: 18.4, postMonsoonM: 13.6 },
      ],
    },
    surfaceWater: [
      {
        id: 'sw-gj-1',
        name: { en: 'Aji Dam Reservoir', hi: 'आजी बाँध जलाशय' },
        type: 'dam',
        lat: 22.27,
        lng: 70.85,
        approxDistanceKm: 7,
        seasonalNote: {
          en: 'Primary local drinking-water storage supported by regional canal links.',
          hi: 'क्षेत्रीय नहर संपर्क से जुड़ा प्रमुख स्थानीय पेयजल जलाशय।',
        },
        isDemo: true,
      },
      {
        id: 'sw-gj-2',
        name: { en: 'Bhadar Dam', hi: 'भादर बाँध' },
        type: 'reservoir',
        lat: 21.755,
        lng: 70.725,
        approxDistanceKm: 63,
        seasonalNote: {
          en: 'Major Saurashtra irrigation and drinking water reservoir.',
          hi: 'सौराष्ट्र का प्रमुख सिंचाई और पेयजल जलाशय।',
        },
        isDemo: true,
      },
    ],
    demand: {
      approxPopulationLakhs: 40,
      agricultureSharePct: 71,
      domesticSharePct: 19,
      industrialSharePct: 10,
      dominantCrops: { en: 'Groundnut, Cotton, Wheat, Cumin', hi: 'मूंगफली, कपास, गेहूँ, जीरा' },
      irrigationNote: {
        en: 'Drip irrigation adoption helps stretch limited stored monsoon water.',
        hi: 'ड्रिप सिंचाई से सीमित संचित मानसून पानी का बेहतर उपयोग होता है।',
      },
      municipalNote: {
        en: 'High summer evaporation makes covered and deeper community storage helpful.',
        hi: 'गर्मियों में तेज़ वाष्पीकरण के कारण सुरक्षित भंडारण उपयोगी होता है।',
      },
      industrialNote: {
        en: 'Engineering and textile clusters benefit from rainwater recharge and reuse.',
        hi: 'इंजीनियरिंग व कपड़ा इकाइयों में वर्षा जल पुनर्भरण व पुनर्चक्रण उपयोगी है।',
      },
    },
    dataProvenance: buildProvenance('Rajkot', 'राजकोट'),
  },
  {
    id: 'kl-wayanad',
    state: { en: 'Kerala', hi: 'केरल' },
    stateCode: 'KL',
    district: { en: 'Wayanad', hi: 'वायनाड' },
    lat: 11.6854,
    lng: 76.132,
    agroClimaticZone: { en: 'High-Altitude Humid Western Ghats', hi: 'पश्चिमी घाट आर्द्र पर्वतीय क्षेत्र' },
    geology: 'laterite-hill',
    terrain: 'hills',
    basin: { en: 'Kabini–Cauvery Headwaters', hi: 'काबिनी-कावेरी उद्गम क्षेत्र' },
    blocks: [
      {
        id: 'sulthan-bathery',
        name: { en: 'Sulthan Bathery', hi: 'सुल्तान बाथेरी' },
        villages: [
          { id: 'nenmeni', name: { en: 'Nenmeni', hi: 'नेनमेनी' } },
          { id: 'noolpuzha', name: { en: 'Noolpuzha', hi: 'नूलपुझा' } },
        ],
      },
      {
        id: 'kalpetta',
        name: { en: 'Kalpetta', hi: 'कलपेट्टा' },
        villages: [
          { id: 'meppadi', name: { en: 'Meppadi', hi: 'मेप्पडी' } },
        ],
      },
    ],
    rainfall: {
      normalAnnualMm: 2320,
      monsoonSharePct: 79,
      variabilityIndex: 'moderate',
      unusualNote: {
        en: 'Abundant rain falls in heavy bursts, yet steep slopes shed water quickly—leaving localized dry spells in Feb–April.',
        hi: 'भारी बारिश के बावजूद ढलानदार भूमि से पानी तुरंत बह जाता है; फ़रवरी–अप्रैल में स्थानीय कमी हो सकती है।',
      },
      monthly: makeMonthly([12, 16, 38, 96, 138, 495, 680, 412, 205, 148, 62, 18], 1.05),
      annualTrend: makeAnnual(2320, [0.84, 0.92, 1.24, 1.16, 1.08, 0.98, 1.12, 0.88, 1.19, 1.02]),
    },
    groundwater: {
      stressCategory: 'safe',
      extractionStagePct: 38,
      rechargePotential: 'high',
      seasonalSwingM: 2.9,
      observationDate: 'Post-monsoon 2024 (reference)',
      coverageNote: {
        en: 'Overall stage is safe, though hilltops can experience short summer well drops.',
        hi: 'कुल भूजल स्थिति सुरक्षित है, पर ऊँची पहाड़ियों पर गर्मियों में कुएँ थोड़े सूख सकते हैं।',
      },
      history: [
        { year: 2018, preMonsoonM: 6.4, postMonsoonM: 3.1 },
        { year: 2019, preMonsoonM: 6.8, postMonsoonM: 3.4 },
        { year: 2020, preMonsoonM: 6.5, postMonsoonM: 3.2 },
        { year: 2021, preMonsoonM: 6.2, postMonsoonM: 3.0 },
        { year: 2022, preMonsoonM: 6.7, postMonsoonM: 3.5 },
        { year: 2023, preMonsoonM: 7.2, postMonsoonM: 3.9 },
        { year: 2024, preMonsoonM: 6.9, postMonsoonM: 3.6 },
      ],
    },
    surfaceWater: [
      {
        id: 'sw-kl-1',
        name: { en: 'Banasura Sagar Dam', hi: 'बाणासुर सागर बाँध' },
        type: 'dam',
        lat: 11.67,
        lng: 75.95,
        approxDistanceKm: 20,
        seasonalNote: {
          en: 'Large earthen dam reservoir supporting local drinking water and streams.',
          hi: 'स्थानीय पेयजल व धाराओं को सहयोग देने वाला प्रमुख मिट्टी का बाँध।',
        },
        isDemo: true,
      },
      {
        id: 'sw-kl-2',
        name: { en: 'Kabini River Tributary', hi: 'काबिनी नदी सहायक धारा' },
        type: 'river',
        lat: 11.79,
        lng: 76.09,
        approxDistanceKm: 13,
        seasonalNote: {
          en: 'Vital headwater river nourishing valley farms and forest ecosystems.',
          hi: 'घाटी की खेती और वन पारिस्थितिकी को जीवन देने वाली प्रमुख नदी।',
        },
        isDemo: true,
      },
      {
        id: 'sw-kl-3',
        name: { en: 'Karapuzha Reservoir', hi: 'करापुझा जलाशय' },
        type: 'reservoir',
        lat: 11.618,
        lng: 76.172,
        approxDistanceKm: 9,
        seasonalNote: {
          en: 'Scenic irrigation reservoir buffering dry-season moisture.',
          hi: 'सूखे मौसम में नमी बनाए रखने वाला सिंचाई जलाशय।',
        },
        isDemo: true,
      },
    ],
    demand: {
      approxPopulationLakhs: 8.5,
      agricultureSharePct: 62,
      domesticSharePct: 33,
      industrialSharePct: 5,
      dominantCrops: { en: 'Coffee, Pepper, Tea, Banana, Paddy', hi: 'कॉफी, काली मिर्च, चाय, केला, धान' },
      irrigationNote: {
        en: 'Focus is on slowing runoff safely without destabilising steep slopes, plus clean spring protection.',
        hi: 'ढलानों को सुरक्षित रखते हुए जल प्रवाह को धीरे करना और प्राकृतिक झरनों की रक्षा मुख्य लक्ष्य है।',
      },
      municipalNote: {
        en: 'Note: landslide safety requires expert review before deep recharge pits on steep hillsides.',
        hi: 'नोट: ढलान वाले क्षेत्रों में गहरे रिचार्ज गड्ढों से पहले भू-तकनीकी विशेषज्ञ की सलाह आवश्यक है।',
      },
      industrialNote: {
        en: 'Very low industrial extraction; tourism and spice processing require clean greywater management.',
        hi: 'औद्योगिक निकासी कम है; पर्यटन व मसाला प्रसंस्करण में साफ़ अपशिष्ट जल प्रबंधन आवश्यक है।',
      },
    },
    dataProvenance: buildProvenance('Wayanad', 'वायनाड'),
  },
  {
    id: 'up-jhansi',
    state: { en: 'Uttar Pradesh', hi: 'उत्तर प्रदेश' },
    stateCode: 'UP',
    district: { en: 'Jhansi', hi: 'झाँसी' },
    lat: 25.4484,
    lng: 78.5685,
    agroClimaticZone: { en: 'Bundelkhand Semi-Arid', hi: 'बुंदेलखंड अर्ध-शुष्क क्षेत्र' },
    geology: 'hard-rock',
    terrain: 'plateau',
    basin: { en: 'Betwa–Pahuj Basin', hi: 'बेतवा-पहुज बेसिन' },
    blocks: [
      {
        id: 'babina',
        name: { en: 'Babina', hi: 'बबीना' },
        villages: [
          { id: 'simra', name: { en: 'Simrawari', hi: 'सिमरावारी' } },
        ],
      },
      {
        id: 'maurani',
        name: { en: 'Mauranipur', hi: 'मऊरानीपुर' },
        villages: [
          { id: 'ranipur', name: { en: 'Ranipur', hi: 'रानीपुर' } },
        ],
      },
    ],
    rainfall: {
      normalAnnualMm: 860,
      monsoonSharePct: 88,
      variabilityIndex: 'high',
      unusualNote: {
        en: 'Short intense monsoon followed by hot, dry summers with rapid evaporation from open water.',
        hi: 'छोटा तेज़ मानसून और उसके बाद तेज़ गर्मी व खुले पानी का अधिक वाष्पीकरण।',
      },
      monthly: makeMonthly([11, 10, 7, 4, 12, 92, 268, 254, 148, 32, 11, 11], 0.89),
      annualTrend: makeAnnual(860, [0.74, 0.82, 0.91, 1.09, 0.94, 1.02, 0.88, 0.81, 0.99, 0.87]),
    },
    groundwater: {
      stressCategory: 'semi-critical',
      extractionStagePct: 76,
      rechargePotential: 'moderate',
      seasonalSwingM: 4.1,
      observationDate: 'Post-monsoon 2024 (reference)',
      coverageNote: {
        en: 'Hard crystalline bedrock limits deep storage; shallow dug wells depend on local pond levels.',
        hi: 'कठोर चट्टानों के कारण गहरा भंडारण सीमित है; उथले कुएँ स्थानीय तालाबों पर निर्भर करते हैं।',
      },
      history: [
        { year: 2018, preMonsoonM: 11.4, postMonsoonM: 7.3 },
        { year: 2019, preMonsoonM: 12.1, postMonsoonM: 7.8 },
        { year: 2020, preMonsoonM: 11.8, postMonsoonM: 7.5 },
        { year: 2021, preMonsoonM: 12.4, postMonsoonM: 8.1 },
        { year: 2022, preMonsoonM: 12.9, postMonsoonM: 8.6 },
        { year: 2023, preMonsoonM: 13.5, postMonsoonM: 9.2 },
        { year: 2024, preMonsoonM: 13.9, postMonsoonM: 9.6 },
      ],
    },
    surfaceWater: [
      {
        id: 'sw-up-1',
        name: { en: 'Matatila / Parichha Reservoir', hi: 'माताटीला / पारीछा जलाशय' },
        type: 'dam',
        lat: 25.512,
        lng: 78.755,
        approxDistanceKm: 20,
        seasonalNote: {
          en: 'Important Betwa river reservoir supporting irrigation and drinking supplies.',
          hi: 'बेतवा नदी पर स्थित प्रमुख जलाशय जो सिंचाई और पेयजल में सहायक है।',
        },
        isDemo: true,
      },
      {
        id: 'sw-up-2',
        name: { en: 'Pahuj River & Reservoir', hi: 'पहुज नदी एवं जलाशय' },
        type: 'lake',
        lat: 25.492,
        lng: 78.525,
        approxDistanceKm: 7,
        seasonalNote: {
          en: 'Local surface water source benefiting from desilting and embankment upkeep.',
          hi: 'गाद हटाने व मेड़ सुरक्षा से बेहतर होने वाला स्थानीय जल स्रोत।',
        },
        isDemo: true,
      },
    ],
    demand: {
      approxPopulationLakhs: 22,
      agricultureSharePct: 79,
      domesticSharePct: 17,
      industrialSharePct: 4,
      dominantCrops: { en: 'Wheat, Gram, Mustard, Groundnut', hi: 'गेहूँ, चना, सरसों, मूंगफली' },
      irrigationNote: {
        en: 'Farm ponds and drought-tolerant pulses match the region better than flood-irrigated crops.',
        hi: 'खेत तालाब व कम पानी वाली दालें यहाँ बाढ़-सिंचाई वाली फ़सलों से अधिक उपयुक्त हैं।',
      },
      municipalNote: {
        en: 'Summer drinking supply benefits from piped schemes linked with local tank recharge.',
        hi: 'स्थानीय तालाब पुनर्भरण के साथ पेयजल योजनाएँ गर्मियों में राहत देती हैं।',
      },
      industrialNote: {
        en: 'Low industrial share; focus on rural livelihood and village water storage.',
        hi: 'औद्योगिक माँग कम है; ग्रामीण आजीविका व ग्राम जल भंडारण प्राथमिकता हैं।',
      },
    },
    dataProvenance: buildProvenance('Jhansi', 'झाँसी'),
  },
  {
    id: 'ka-kolar',
    state: { en: 'Karnataka', hi: 'कर्नाटक' },
    stateCode: 'KA',
    district: { en: 'Kolar', hi: 'कोलार' },
    lat: 13.1367,
    lng: 78.1292,
    agroClimaticZone: { en: 'Eastern Dry Zone', hi: 'पूर्वी शुष्क क्षेत्र' },
    geology: 'hard-rock',
    terrain: 'plateau',
    basin: { en: 'Palar–Ponnaiyar Basin', hi: 'पालार-पोन्नैयार बेसिन' },
    blocks: [
      {
        id: 'mulbagal',
        name: { en: 'Mulbagal', hi: 'मुलबगल' },
        villages: [
          { id: 'avani', name: { en: 'Avani', hi: 'अवनि' } },
        ],
      },
      {
        id: 'malur',
        name: { en: 'Malur', hi: 'मालुर' },
        villages: [
          { id: 'tekal', name: { en: 'Tekal', hi: 'टेकल' } },
        ],
      },
    ],
    rainfall: {
      normalAnnualMm: 745,
      monsoonSharePct: 68,
      variabilityIndex: 'high',
      unusualNote: {
        en: 'No perennial river flows through the district; tanks and underground fractures carry almost the entire water load.',
        hi: 'ज़िले में कोई बारहमासी नदी नहीं है; तालाब और भूजल ही लगभग पूरी ज़रूरत पूरी करते हैं।',
      },
      monthly: makeMonthly([4, 6, 12, 34, 78, 56, 78, 114, 152, 146, 52, 13], 0.94),
      annualTrend: makeAnnual(745, [0.79, 1.05, 0.72, 0.88, 1.12, 1.28, 1.31, 0.86, 0.95, 0.91]),
    },
    groundwater: {
      stressCategory: 'over-exploited',
      extractionStagePct: 148,
      rechargePotential: 'low',
      seasonalSwingM: 4.4,
      observationDate: 'Post-monsoon 2024 (reference)',
      coverageNote: {
        en: 'Among India’s deepest hard-rock borewell belts; safe reuse and tank chain revival are key.',
        hi: 'देश के सबसे गहरे चट्टानी बोरवेल क्षेत्रों में से एक; तालाब शृंखला पुनरुद्धार और जल संरक्षण आवश्यक है।',
      },
      history: [
        { year: 2018, preMonsoonM: 44.2, postMonsoonM: 40.5 },
        { year: 2019, preMonsoonM: 46.1, postMonsoonM: 42.1 },
        { year: 2020, preMonsoonM: 47.0, postMonsoonM: 43.0 },
        { year: 2021, preMonsoonM: 46.2, postMonsoonM: 41.8 },
        { year: 2022, preMonsoonM: 44.8, postMonsoonM: 40.4 },
        { year: 2023, preMonsoonM: 46.5, postMonsoonM: 42.2 },
        { year: 2024, preMonsoonM: 47.9, postMonsoonM: 43.5 },
      ],
    },
    surfaceWater: [
      {
        id: 'sw-ka-1',
        name: { en: 'Kolaramma Lake', hi: 'कोलारम्मा झील' },
        type: 'lake',
        lat: 13.138,
        lng: 78.141,
        approxDistanceKm: 2,
        seasonalNote: {
          en: 'Central historic tank acting as a recharge focal point for surrounding areas.',
          hi: 'आसपास के क्षेत्रों के पुनर्भरण हेतु ऐतिहासिक झील।',
        },
        isDemo: true,
      },
      {
        id: 'sw-ka-2',
        name: { en: 'Markandeya Tank Chain', hi: 'मार्कंडेय तालाब शृंखला' },
        type: 'pond',
        lat: 13.06,
        lng: 78.21,
        approxDistanceKm: 13,
        seasonalNote: {
          en: 'Interconnected earthen tanks that capture monsoon runoff in sequence.',
          hi: 'वर्षा जल को क्रम से रोकने वाले आपस में जुड़े तालाब।',
        },
        isDemo: true,
      },
    ],
    demand: {
      approxPopulationLakhs: 16,
      agricultureSharePct: 82,
      domesticSharePct: 14,
      industrialSharePct: 4,
      dominantCrops: { en: 'Ragi, Tomato, Mango, Vegetables, Dairy', hi: 'रागी, टमाटर, आम, सब्ज़ियाँ, डेयरी' },
      irrigationNote: {
        en: 'Drip systems and mulching are widely helpful for horticultural crops.',
        hi: 'बागवानी फ़सलों के लिए ड्रिप सिंचाई व मल्चिंग विशेष रूप से उपयोगी हैं।',
      },
      municipalNote: {
        en: 'Strict household leak control and rooftop storage reduce tanker reliance.',
        hi: 'लीकेज रोकथाम व छत जल भंडारण से टैंकर निर्भरता घटती है।',
      },
      industrialNote: {
        en: 'Treated wastewater reuse schemes can support non-potable agricultural supply.',
        hi: 'उपचारित जल का पुनर्चक्रण गैर-पेयजल कृषि उपयोग में सहायक हो सकता है।',
      },
    },
    dataProvenance: buildProvenance('Kolar', 'कोलार'),
  },
  {
    id: 'as-jorhat',
    state: { en: 'Assam', hi: 'असम' },
    stateCode: 'AS',
    district: { en: 'Jorhat', hi: 'जोरहाट' },
    lat: 26.7509,
    lng: 94.2037,
    agroClimaticZone: { en: 'Upper Brahmaputra Valley', hi: 'ऊपरी ब्रह्मपुत्र घाटी' },
    geology: 'alluvial',
    terrain: 'floodplain',
    basin: { en: 'Brahmaputra Basin', hi: 'ब्रह्मपुत्र बेसिन' },
    blocks: [
      {
        id: 'titabor',
        name: { en: 'Titabor', hi: 'तीताबर' },
        villages: [
          { id: 'borholla', name: { en: 'Borholla', hi: 'बोरहोल्ला' } },
        ],
      },
      {
        id: 'teok',
        name: { en: 'Teok', hi: 'टेओक' },
        villages: [
          { id: 'koliapani', name: { en: 'Koliapani', hi: 'कोलियापानी' } },
        ],
      },
    ],
    rainfall: {
      normalAnnualMm: 2040,
      monsoonSharePct: 71,
      variabilityIndex: 'moderate',
      unusualNote: {
        en: 'High rainfall brings monsoon waterlogging and bank erosion—key focus is safe storage, drainage, and clean drinking water quality.',
        hi: 'अधिक वर्षा से मानसून में जलभराव व कटाव होता है; यहाँ सुरक्षित भंडारण, निकासी और स्वच्छ पेयजल मुख्य प्राथमिकता हैं।',
      },
      monthly: makeMonthly([22, 34, 78, 185, 272, 342, 418, 348, 224, 92, 16, 9], 1.01),
      annualTrend: makeAnnual(2040, [0.96, 1.05, 0.91, 1.08, 1.12, 0.98, 1.16, 0.94, 1.03, 1.01]),
    },
    groundwater: {
      stressCategory: 'safe',
      extractionStagePct: 21,
      rechargePotential: 'high',
      seasonalSwingM: 1.8,
      observationDate: 'Post-monsoon 2024 (reference)',
      coverageNote: {
        en: 'Abundant shallow groundwater; local iron/quality testing is more urgent than quantity shortage.',
        hi: 'प्रचुर उथला भूजल है; मात्रा की कमी से अधिक जल गुणवत्ता (जैसे आयरन) की जाँच आवश्यक है।',
      },
      history: [
        { year: 2018, preMonsoonM: 3.9, postMonsoonM: 2.1 },
        { year: 2019, preMonsoonM: 4.1, postMonsoonM: 2.2 },
        { year: 2020, preMonsoonM: 3.8, postMonsoonM: 2.0 },
        { year: 2021, preMonsoonM: 4.0, postMonsoonM: 2.1 },
        { year: 2022, preMonsoonM: 4.2, postMonsoonM: 2.3 },
        { year: 2023, preMonsoonM: 4.1, postMonsoonM: 2.2 },
        { year: 2024, preMonsoonM: 4.3, postMonsoonM: 2.4 },
      ],
    },
    surfaceWater: [
      {
        id: 'sw-as-1',
        name: { en: 'Brahmaputra River', hi: 'ब्रह्मपुत्र नदी' },
        type: 'river',
        lat: 26.86,
        lng: 94.18,
        approxDistanceKm: 13,
        seasonalNote: {
          en: 'Massive perennial river requiring seasonal flood and erosion preparedness.',
          hi: 'विशाल बारहमासी नदी; मानसून बाढ़ व कटाव सुरक्षा महत्वपूर्ण है।',
        },
        isDemo: true,
      },
      {
        id: 'sw-as-2',
        name: { en: 'Bhogdoi River', hi: 'भोगदोई नदी' },
        type: 'river',
        lat: 26.75,
        lng: 94.22,
        approxDistanceKm: 2,
        seasonalNote: {
          en: 'Town-side tributary important for urban drainage and bank protection.',
          hi: 'शहर से होकर बहने वाली सहायक नदी; स्वच्छता और तट सुरक्षा उपयोगी है।',
        },
        isDemo: true,
      },
    ],
    demand: {
      approxPopulationLakhs: 11,
      agricultureSharePct: 64,
      domesticSharePct: 28,
      industrialSharePct: 8,
      dominantCrops: { en: 'Tea, Paddy, Mustard, Bamboo', hi: 'चाय, धान, सरसों, बाँस' },
      irrigationNote: {
        en: 'Focus on natural wetlands (beels) to cushion excess monsoon water for winter crops.',
        hi: 'सर्दियों की फ़सलों के लिए मानसून के अतिरिक्त पानी को प्राकृतिक आर्द्रभूमि (बील) में सहेजना उपयोगी है।',
      },
      municipalNote: {
        en: 'Periodic water-quality testing and safe elevated storage protect families during floods.',
        hi: 'बाढ़ के दौरान सुरक्षित पेयजल भंडारण व नियमित गुणवत्ता जाँच आवश्यक है।',
      },
      industrialNote: {
        en: 'Tea estates and small processing units benefit from cleaner runoff management.',
        hi: 'चाय बागानों व लघु इकाइयों में स्वच्छ जल निकासी लाभदायक है।',
      },
    },
    dataProvenance: buildProvenance('Jorhat', 'जोरहाट'),
  },
  {
    id: 'od-koraput',
    state: { en: 'Odisha', hi: 'ओडिशा' },
    stateCode: 'OD',
    district: { en: 'Koraput', hi: 'कोरापुट' },
    lat: 18.8135,
    lng: 82.7123,
    agroClimaticZone: { en: 'Eastern Ghats Highland Zone', hi: 'पूर्वी घाट उच्चभूमि क्षेत्र' },
    geology: 'hard-rock',
    terrain: 'hills',
    basin: { en: 'Kolab–Indravati Basin', hi: 'कोलाब-इंद्रावती बेसिन' },
    blocks: [
      {
        id: 'semiliguda',
        name: { en: 'Semiliguda', hi: 'सेमिलिगुड़ा' },
        villages: [
          { id: 'kunduli', name: { en: 'Kunduli', hi: 'कुंडुली' } },
        ],
      },
      {
        id: 'jeypore',
        name: { en: 'Jeypore', hi: 'जयपुर (ओडिशा)' },
        villages: [
          { id: 'boipariguda', name: { en: 'Boipariguda', hi: 'बोइपारिगुड़ा' } },
        ],
      },
    ],
    rainfall: {
      normalAnnualMm: 1520,
      monsoonSharePct: 82,
      variabilityIndex: 'moderate',
      unusualNote: {
        en: 'Generous monsoon rain feeds hill streams, yet hilly terrain drains fast before the dry winter season.',
        hi: 'पर्याप्त मानसून वर्षा पहाड़ी झरनों को भरती है, पर ढलान से पानी सर्दियों से पहले बह जाता है।',
      },
      monthly: makeMonthly([10, 14, 24, 52, 88, 224, 382, 368, 232, 92, 24, 10], 0.98),
      annualTrend: makeAnnual(1520, [0.91, 0.96, 1.09, 1.02, 1.14, 0.94, 1.05, 0.98, 1.06, 0.97]),
    },
    groundwater: {
      stressCategory: 'safe',
      extractionStagePct: 32,
      rechargePotential: 'moderate',
      seasonalSwingM: 3.3,
      observationDate: 'Post-monsoon 2024 (reference)',
      coverageNote: {
        en: 'Low overall extraction; community spring protection and small gravity storage serve hill villages well.',
        hi: 'कुल निकासी कम है; झरना संरक्षण व छोटे गुरुत्वाकर्षण भंडारण पहाड़ी गाँवों के लिए उपयोगी हैं।',
      },
      history: [
        { year: 2018, preMonsoonM: 7.4, postMonsoonM: 4.1 },
        { year: 2019, preMonsoonM: 7.6, postMonsoonM: 4.3 },
        { year: 2020, preMonsoonM: 7.2, postMonsoonM: 4.0 },
        { year: 2021, preMonsoonM: 7.5, postMonsoonM: 4.2 },
        { year: 2022, preMonsoonM: 7.8, postMonsoonM: 4.5 },
        { year: 2023, preMonsoonM: 8.1, postMonsoonM: 4.7 },
        { year: 2024, preMonsoonM: 7.9, postMonsoonM: 4.5 },
      ],
    },
    surfaceWater: [
      {
        id: 'sw-od-1',
        name: { en: 'Upper Kolab Reservoir', hi: 'अपर कोलाब जलाशय' },
        type: 'reservoir',
        lat: 18.788,
        lng: 82.615,
        approxDistanceKm: 11,
        seasonalNote: {
          en: 'Major highland reservoir supporting hydropower and valley irrigation.',
          hi: 'जलविद्युत व घाटी सिंचाई का प्रमुख उच्चभूमि जलाशय।',
        },
        isDemo: true,
      },
      {
        id: 'sw-od-2',
        name: { en: 'Machkund River', hi: 'मछकुंड नदी' },
        type: 'river',
        lat: 18.54,
        lng: 82.55,
        approxDistanceKm: 35,
        seasonalNote: {
          en: 'Hill river sustaining biodiversity and terraced farming hamlets.',
          hi: 'सीढ़ीदार खेती और जैव-विविधता को सहारा देने वाली पहाड़ी नदी।',
        },
        isDemo: true,
      },
    ],
    demand: {
      approxPopulationLakhs: 14,
      agricultureSharePct: 76,
      domesticSharePct: 19,
      industrialSharePct: 5,
      dominantCrops: { en: 'Millets (Ragi), Paddy, Vegetables, Ginger', hi: 'मोटा अनाज (रागी), धान, सब्ज़ियाँ, अदरक' },
      irrigationNote: {
        en: 'Traditional low-water millets and small contour ponds fit highland slopes well.',
        hi: 'कम पानी वाले मोटे अनाज व छोटे तालाब पहाड़ी ढलानों के लिए उपयुक्त हैं।',
      },
      municipalNote: {
        en: 'Gravity-fed spring chambers help remote hamlets access safe water year-round.',
        hi: 'संरक्षित झरनों से दूरस्थ गाँवों को सालभर स्वच्छ जल मिल सकता है।',
      },
      industrialNote: {
        en: 'Localized mining and processing require strict downstream water-quality safeguards.',
        hi: 'स्थानीय खनन व प्रसंस्करण के लिए जल गुणवत्ता सुरक्षा आवश्यक है।',
      },
    },
    dataProvenance: buildProvenance('Koraput', 'कोरापुट'),
  },
  {
    id: 'dl-north',
    state: { en: 'Delhi (NCT)', hi: 'दिल्ली (एनसीटी)' },
    stateCode: 'DL',
    district: { en: 'North Delhi', hi: 'उत्तर दिल्ली' },
    lat: 28.7041,
    lng: 77.1925,
    agroClimaticZone: { en: 'Yamuna Alluvial Floodplain (Urban–Peri-urban)', hi: 'यमुना जलोढ़ बाढ़-मैदान (शहरी व उप-शहरी)' },
    geology: 'alluvial',
    terrain: 'floodplain',
    basin: { en: 'Upper Yamuna Floodplain (Wazirabad–Palla Reach)', hi: 'ऊपरी यमुना बाढ़-मैदान (वज़ीराबाद–पल्ला क्षेत्र)' },
    blocks: [
      {
        id: 'civil-lines',
        name: { en: 'Civil Lines & Model Town', hi: 'सिविल लाइंस व मॉडल टाउन' },
        villages: [
          { id: 'kamla-nagar', name: { en: 'Kamla Nagar', hi: 'कमला नगर' } },
          { id: 'timarpur', name: { en: 'Timarpur', hi: 'तिमारपुर' } },
          { id: 'mukherjee-nagar', name: { en: 'Mukherjee Nagar', hi: 'मुखर्जी नगर' } },
        ],
      },
      {
        id: 'alipur-narela',
        name: { en: 'Alipur & Narela Belt', hi: 'अलीपुर व नरेला क्षेत्र' },
        villages: [
          { id: 'palla', name: { en: 'Palla', hi: 'पल्ला' } },
          { id: 'burari', name: { en: 'Burari', hi: 'बुराड़ी' } },
          { id: 'bakhtawarpur', name: { en: 'Bakhtawarpur', hi: 'बख्तावरपुर' } },
        ],
      },
    ],
    rainfall: {
      normalAnnualMm: 790,
      monsoonSharePct: 81,
      variabilityIndex: 'high',
      unusualNote: {
        en: 'Short July–September cloudbursts bring heavy runoff across dense lanes while dry winters stress municipal supply.',
        hi: 'जुलाई–सितंबर की तेज़ बारिश सघन इलाकों में जलभराव लाती है, जबकि सूखी सर्दियाँ जलापूर्ति पर दबाव बढ़ाती हैं।',
      },
      monthly: makeMonthly([16, 19, 15, 11, 24, 72, 232, 238, 134, 15, 5, 9], 0.94),
      annualTrend: makeAnnual(790, [0.92, 0.88, 1.12, 0.81, 0.97, 1.24, 0.96, 1.16, 1.03, 0.94]),
    },
    groundwater: {
      stressCategory: 'critical',
      extractionStagePct: 96,
      rechargePotential: 'high',
      seasonalSwingM: 2.1,
      observationDate: 'Post-monsoon 2024 (reference)',
      coverageNote: {
        en: 'Yamuna floodplain (Palla–Burari) recharges strongly after monsoon, whereas inland colonies face brackish pockets and deeper pumping.',
        hi: 'पल्ला–बुराड़ी बाढ़-मैदान में मानसून बाद अच्छा रिचार्ज होता है, पर भीतरी कॉलोनियों में खारेपन व गहरे जलस्तर की चुनौती है।',
      },
      history: [
        { year: 2018, preMonsoonM: 9.8, postMonsoonM: 7.9 },
        { year: 2019, preMonsoonM: 10.2, postMonsoonM: 8.1 },
        { year: 2020, preMonsoonM: 9.9, postMonsoonM: 7.7 },
        { year: 2021, preMonsoonM: 10.4, postMonsoonM: 8.3 },
        { year: 2022, preMonsoonM: 10.8, postMonsoonM: 8.6 },
        { year: 2023, preMonsoonM: 10.5, postMonsoonM: 8.1 },
        { year: 2024, preMonsoonM: 11.1, postMonsoonM: 9.0 },
      ],
    },
    surfaceWater: [
      {
        id: 'sw-dln-1',
        name: { en: 'Yamuna River (Wazirabad–Palla Reach)', hi: 'यमुना नदी (वज़ीराबाद–पल्ला खंड)' },
        type: 'river',
        lat: 28.724,
        lng: 77.232,
        approxDistanceKm: 4,
        seasonalNote: {
          en: 'Primary raw-water lifeline for North Delhi; floodplain ponds aid monsoon recharge.',
          hi: 'उत्तर दिल्ली की मुख्य कच्चे जल रेखा; बाढ़-मैदान तालाब मानसून रिचार्ज में सहायक हैं।',
        },
        isDemo: true,
      },
      {
        id: 'sw-dln-2',
        name: { en: 'Bhalswa Lake', hi: 'भलस्वा झील' },
        type: 'lake',
        lat: 28.738,
        lng: 77.171,
        approxDistanceKm: 5,
        seasonalNote: {
          en: 'Urban oxbow lake needing catchment protection and stormwater filtration.',
          hi: 'शहरी झील जिसे कैचमेंट संरक्षण और बरसाती पानी के शोधन की आवश्यकता है।',
        },
        isDemo: true,
      },
    ],
    demand: {
      approxPopulationLakhs: 14,
      agricultureSharePct: 12,
      domesticSharePct: 74,
      industrialSharePct: 14,
      dominantCrops: { en: 'Floodplain Vegetables, Paddy, Wheat (Alipur–Narela belt)', hi: 'बाढ़-मैदान सब्ज़ियाँ, धान, गेहूँ (अलीपुर–नरेला पट्टी)' },
      irrigationNote: {
        en: 'Peri-urban vegetable farms near Palla rely on shallow alluvial aquifers.',
        hi: 'पल्ला के पास उप-शहरी सब्ज़ी खेती उथले जलोढ़ भूजल पर निर्भर है।',
      },
      municipalNote: {
        en: 'Dense residential wards rely heavily on piped Wazirabad WTP supply plus booster pumps.',
        hi: 'सघन आवासीय वार्ड मुख्यतः वज़ीराबाद जल संयंत्र व बूस्टर पंपों पर निर्भर हैं।',
      },
      industrialNote: {
        en: 'Small industrial clusters in Narela and Wazirpur require strict effluent treatment.',
        hi: 'नरेला व वज़ीरपुर औद्योगिक इकाइयों को अपशिष्ट जल शोधन पर ध्यान देना आवश्यक है।',
      },
    },
    jalBoardMetrics: {
      zoneLabel: { en: 'Delhi Jal Board · North Zone (Civil Lines / Alipur)', hi: 'दिल्ली जल बोर्ड · उत्तर ज़ोन (सिविल लाइंस / अलीपुर)' },
      waterSupplyMld: 205,
      demandMld: 248,
      pipedCoveragePct: 86,
      unaccountedWaterPct: 31,
      treatmentSource: { en: 'Wazirabad WTP, Chandrawal WTP & Palla Ranney Wells', hi: 'वज़ीराबाद व चंद्रावल जल शोधन संयंत्र एवं पल्ला रैनी कुएँ' },
      supplySchedule: { en: 'Morning (6–9 AM) & evening (6–8:30 PM); tankers in outer Burari/Narela pockets', hi: 'सुबह (6–9 बजे) व शाम (6–8:30 बजे); बाहरी बुराड़ी/नरेला में टैंकर सहायता' },
      tankerDependence: 'moderate',
      stpReuseNote: { en: 'Treated effluent from Coronation Pillar & Rithala STPs supports park horticulture.', hi: 'कोरोनेशन पिलर व रिठाला एसटीपी का शोधित पानी पार्क सिंचाई में प्रयुक्त हो सकता है।' },
      rwhMandateNote: { en: 'High recharge potential in Model Town/Civil Lines bungalows and colony parks.', hi: 'मॉडल टाउन व सिविल लाइंस के भवनों व पार्कों में वर्षा जल संचयन की उच्च क्षमता।' },
      primaryChallenge: { en: 'Peak summer raw-water turbidity/ammonia spikes at Wazirabad and distribution leaks.', hi: 'गर्मियों में वज़ीराबाद में कच्चे पानी में अमोनिया/गंदगी और पाइपलाइन रिसाव।' },
      helpline: '1916',
      isDemo: true,
    },
    dataProvenance: [
      ...buildProvenance('North Delhi', 'उत्तर दिल्ली'),
      {
        datasetKey: 'jal_board_north',
        sourceName: {
          en: 'Delhi Jal Board Zone Metrics (Reference Demonstration)',
          hi: 'दिल्ली जल बोर्ड ज़ोन संकेतक (प्रदर्शन संदर्भ)',
        },
        lastUpdated: 'Reference baseline · 2025',
        observationPeriod: 'Indicative zone supply vs demand',
        resolution: {
          en: 'North Delhi administrative zone indicator',
          hi: 'उत्तर दिल्ली प्रशासनिक क्षेत्र संकेतक',
        },
        availability: 'demonstration',
        limitations: {
          en: 'Illustrative DJB-style zone benchmarks modeled for urban water planning. Confirm ward-level schedules via DJB helpline 1916 or official portal.',
          hi: 'यह शहरी जल नियोजन हेतु प्रदर्शन संकेतक हैं। वार्ड-स्तरीय समय हेतु डीजेबी हेल्पलाइन 1916 या आधिकारिक पोर्टल देखें।',
        },
      },
    ],
  },
  {
    id: 'dl-south',
    state: { en: 'Delhi (NCT)', hi: 'दिल्ली (एनसीटी)' },
    stateCode: 'DL',
    district: { en: 'South Delhi', hi: 'दक्षिण दिल्ली' },
    lat: 28.5245,
    lng: 77.2066,
    agroClimaticZone: { en: 'Aravalli Quartzite Ridge (Urban Zone)', hi: 'अरावली क्वार्ट्ज़ाइट रिज (शहरी क्षेत्र)' },
    geology: 'hard-rock',
    terrain: 'plateau',
    basin: { en: 'South Delhi Ridge & Barapullah Drain Catchment', hi: 'दक्षिण दिल्ली रिज व बारापुला नाला क्षेत्र' },
    blocks: [
      {
        id: 'hauz-khas',
        name: { en: 'Hauz Khas & Saket', hi: 'हौज़ ख़ास व साकेत' },
        villages: [
          { id: 'malviya-nagar', name: { en: 'Malviya Nagar', hi: 'मालवीय नगर' } },
          { id: 'vasant-kunj', name: { en: 'Vasant Kunj', hi: 'वसंत कुंज' } },
          { id: 'green-park', name: { en: 'Green Park', hi: 'ग्रीन पार्क' } },
        ],
      },
      {
        id: 'mehrauli-sangam',
        name: { en: 'Mehrauli & Chattarpur', hi: 'महरौली व छतरपुर' },
        villages: [
          { id: 'sangam-vihar', name: { en: 'Sangam Vihar', hi: 'संगम विहार' } },
          { id: 'chattarpur-dl', name: { en: 'Chattarpur Enclave', hi: 'छतरपुर एन्क्लेव' } },
          { id: 'deoli', name: { en: 'Deoli', hi: 'देवली' } },
        ],
      },
    ],
    rainfall: {
      normalAnnualMm: 760,
      monsoonSharePct: 82,
      variabilityIndex: 'high',
      unusualNote: {
        en: 'Fast runoff over rocky ridge terrain and paved roads causes flash waterlogging while limiting natural infiltration.',
        hi: 'कठोर चट्टानी रिज व पक्की सड़कों पर पानी तेज़ी से बह जाता है, जिससे प्राकृतिक रिचार्ज कम होता है।',
      },
      monthly: makeMonthly([15, 17, 14, 10, 21, 68, 224, 229, 132, 16, 5, 9], 0.91),
      annualTrend: makeAnnual(760, [0.9, 0.85, 1.09, 0.78, 0.95, 1.2, 0.93, 1.13, 1.01, 0.92]),
    },
    groundwater: {
      stressCategory: 'over-exploited',
      extractionStagePct: 132,
      rechargePotential: 'moderate',
      seasonalSwingM: 3.4,
      observationDate: 'Post-monsoon 2024 (reference)',
      coverageNote: {
        en: 'Among Delhi’s deepest water tables; fractured Aravalli rock requires targeted rooftop RWH and historic baoli/lake revival.',
        hi: 'दिल्ली के सबसे गहरे जलस्तर वाले क्षेत्रों में से एक; यहाँ छत वर्षा संचयन व बावली/झील पुनर्जीवन अत्यंत आवश्यक है।',
      },
      history: [
        { year: 2018, preMonsoonM: 22.4, postMonsoonM: 19.6 },
        { year: 2019, preMonsoonM: 23.1, postMonsoonM: 20.1 },
        { year: 2020, preMonsoonM: 23.5, postMonsoonM: 20.4 },
        { year: 2021, preMonsoonM: 24.3, postMonsoonM: 21.0 },
        { year: 2022, preMonsoonM: 25.1, postMonsoonM: 21.9 },
        { year: 2023, preMonsoonM: 25.7, postMonsoonM: 22.3 },
        { year: 2024, preMonsoonM: 26.4, postMonsoonM: 23.0 },
      ],
    },
    surfaceWater: [
      {
        id: 'sw-dls-1',
        name: { en: 'Hauz Khas Lake (District Park)', hi: 'हौज़ ख़ास झील (डिस्ट्रिक्ट पार्क)' },
        type: 'lake',
        lat: 28.554,
        lng: 77.194,
        approxDistanceKm: 4,
        seasonalNote: {
          en: 'Rejuvenated urban lake fed by treated water and monsoon runoff, boosting local water levels.',
          hi: 'शोधित जल व मानसून बहाव से पुनर्जीवित झील जो स्थानीय भूजल को सहारा देती है।',
        },
        isDemo: true,
      },
      {
        id: 'sw-dls-2',
        name: { en: 'Rajokri / Sanjay Van Water Bodies', hi: 'संजय वन व रजोकरी जल स्रोत' },
        type: 'pond',
        lat: 28.529,
        lng: 77.177,
        approxDistanceKm: 6,
        seasonalNote: {
          en: 'Forested ridge ponds capture monsoon runoff and slow down erosion across South Delhi.',
          hi: 'वन क्षेत्र के तालाब मानसून जल रोककर रिचार्ज व मिट्टी संरक्षण में मदद करते हैं।',
        },
        isDemo: true,
      },
    ],
    demand: {
      approxPopulationLakhs: 28,
      agricultureSharePct: 3,
      domesticSharePct: 84,
      industrialSharePct: 13,
      dominantCrops: { en: 'Urban Horticulture, Green Parks & Ridge Flora', hi: 'शहरी बागवानी, पार्क व रिज वनस्पति' },
      irrigationNote: {
        en: 'Park watering should shift decisively to treated STP water instead of borewell pumping.',
        hi: 'पार्कों की सिंचाई बोरवेल के बजाय शोधित एसटीपी जल से की जानी चाहिए।',
      },
      municipalNote: {
        en: 'Sharp summer supply-demand gap in Sangam Vihar, Deoli, and Chattarpur drives heavy tanker usage.',
        hi: 'संगम विहार, देवली व छतरपुर में गर्मियों की कमी से टैंकर पर भारी निर्भरता रहती है।',
      },
      industrialNote: {
        en: 'Hospitals, universities, and malls offer strong dual-plumbing & greywater recycling gains.',
        hi: 'अस्पतालों, संस्थानों व मॉल्स में ग्रे-वॉटर पुनर्चक्रण से बड़ी बचत संभव है।',
      },
    },
    jalBoardMetrics: {
      zoneLabel: { en: 'Delhi Jal Board · South Zone (Hauz Khas / Mehrauli)', hi: 'दिल्ली जल बोर्ड · दक्षिण ज़ोन (हौज़ ख़ास / महरौली)' },
      waterSupplyMld: 242,
      demandMld: 325,
      pipedCoveragePct: 76,
      unaccountedWaterPct: 34,
      treatmentSource: { en: 'Sonia Vihar WTP & Okhla WTP (Supplementary)', hi: 'सोनिया विहार जल संयंत्र व ओखला जल संयंत्र' },
      supplySchedule: { en: 'Alternate/single morning shift in tail-end colonies; high summer tanker rotation', hi: 'अंतिम छोर की कॉलोनियों में एक समय आपूर्ति; गर्मियों में अधिक टैंकर फेरियाँ' },
      tankerDependence: 'high',
      stpReuseNote: { en: 'Okhla & Vasant Kunj STP effluent earmarked for parks, golf courses & lake recharge.', hi: 'ओखला व वसंत कुंज एसटीपी का जल पार्कों व झील पुनर्भरण हेतु उपयोगी।' },
      rwhMandateNote: { en: 'Critical priority: residential plots ≥100 sq m & RWAs should maintain active recharge pits before July.', hi: 'अत्यंत आवश्यक: 100 वर्ग मी. से बड़े भवनों व आरडब्ल्यूए को जुलाई से पूर्व रिचार्ज पिट साफ़ रखने चाहिए।' },
      primaryChallenge: { en: 'Severe groundwater depletion (>26 m) plus sharp supply gap in unplanned southern colonies.', hi: 'अत्यधिक गहरा भूजल स्तर (>26 मी.) और अनियमित कॉलोनियों में जलापूर्ति का बड़ा अंतर।' },
      helpline: '1916',
      isDemo: true,
    },
    dataProvenance: [
      ...buildProvenance('South Delhi', 'दक्षिण दिल्ली'),
      {
        datasetKey: 'jal_board_south',
        sourceName: {
          en: 'Delhi Jal Board Zone Metrics (Reference Demonstration)',
          hi: 'दिल्ली जल बोर्ड ज़ोन संकेतक (प्रदर्शन संदर्भ)',
        },
        lastUpdated: 'Reference baseline · 2025',
        observationPeriod: 'Indicative zone supply vs demand',
        resolution: {
          en: 'South Delhi administrative zone indicator',
          hi: 'दक्षिण दिल्ली प्रशासनिक क्षेत्र संकेतक',
        },
        availability: 'demonstration',
        limitations: {
          en: 'Illustrative DJB-style zone benchmarks modeled for urban water planning. Confirm ward-level schedules via DJB helpline 1916 or official portal.',
          hi: 'यह शहरी जल नियोजन हेतु प्रदर्शन संकेतक हैं। वार्ड-स्तरीय समय हेतु डीजेबी हेल्पलाइन 1916 या आधिकारिक पोर्टल देखें।',
        },
      },
    ],
  },
  {
    id: 'dl-new-delhi',
    state: { en: 'Delhi (NCT)', hi: 'दिल्ली (एनसीटी)' },
    stateCode: 'DL',
    district: { en: 'New Delhi', hi: 'नई दिल्ली' },
    lat: 28.6139,
    lng: 77.209,
    agroClimaticZone: { en: 'Central Ridge–Alluvial Transition (Civic Core)', hi: 'मध्य रिज–जलोढ़ संक्रमण क्षेत्र (केंद्रीय दिल्ली)' },
    geology: 'alluvial',
    terrain: 'plains',
    basin: { en: 'Central Yamuna–Barapullah Sub-basin', hi: 'मध्य यमुना–बारापुला उप-बेसिन' },
    blocks: [
      {
        id: 'ndmc-central',
        name: { en: 'NDMC & Connaught Place', hi: 'एनडीएमसी व कनॉट प्लेस' },
        villages: [
          { id: 'cp', name: { en: 'Connaught Place', hi: 'कनॉट प्लेस' } },
          { id: 'mandi-house', name: { en: 'Mandi House', hi: 'मंडी हाउस' } },
          { id: 'gole-market', name: { en: 'Gole Market', hi: 'गोल मार्केट' } },
        ],
      },
      {
        id: 'chanakyapuri-lodhi',
        name: { en: 'Chanakyapuri & Lodhi Estate', hi: 'चाणक्यपुरी व लोधी एस्टेट' },
        villages: [
          { id: 'lodhi-gardens', name: { en: 'Lodhi Gardens Belt', hi: 'लोधी गार्डन क्षेत्र' } },
          { id: 'sarojini-nagar', name: { en: 'Sarojini Nagar', hi: 'सरोजिनी नगर' } },
          { id: 'rk-puram', name: { en: 'R.K. Puram Sector', hi: 'आर.के. पुरम सेक्टर' } },
        ],
      },
    ],
    rainfall: {
      normalAnnualMm: 780,
      monsoonSharePct: 80,
      variabilityIndex: 'moderate',
      unusualNote: {
        en: 'Large tree-lined avenues and institutional lawns offer exceptional room for park recharge wells compared with denser wards.',
        hi: 'चौड़े वृक्षारोपित मार्ग और बड़े उद्यान अन्य सघन वार्डों की तुलना में रिचार्ज कुओं हेतु श्रेष्ठ अवसर देते हैं।',
      },
      monthly: makeMonthly([16, 18, 14, 11, 22, 70, 228, 232, 136, 17, 6, 10], 0.96),
      annualTrend: makeAnnual(780, [0.94, 0.89, 1.11, 0.82, 0.98, 1.22, 0.97, 1.15, 1.04, 0.95]),
    },
    groundwater: {
      stressCategory: 'critical',
      extractionStagePct: 104,
      rechargePotential: 'high',
      seasonalSwingM: 2.3,
      observationDate: 'Post-monsoon 2024 (reference)',
      coverageNote: {
        en: 'Large green cover (Lodhi, Nehru Park, India Gate lawns) helps moderate depletion, yet deep institutional extraction still warrants monitoring.',
        hi: 'बड़े हरित क्षेत्र भूजल गिरावट को कुछ धीमा रखते हैं, पर संस्थागत दोहन पर निगरानी व रिचार्ज पिट ज़रूरी हैं।',
      },
      history: [
        { year: 2018, preMonsoonM: 12.1, postMonsoonM: 10.0 },
        { year: 2019, preMonsoonM: 12.6, postMonsoonM: 10.4 },
        { year: 2020, preMonsoonM: 12.2, postMonsoonM: 9.9 },
        { year: 2021, preMonsoonM: 12.8, postMonsoonM: 10.5 },
        { year: 2022, preMonsoonM: 13.3, postMonsoonM: 11.0 },
        { year: 2023, preMonsoonM: 13.0, postMonsoonM: 10.6 },
        { year: 2024, preMonsoonM: 13.6, postMonsoonM: 11.3 },
      ],
    },
    surfaceWater: [
      {
        id: 'sw-dlnd-1',
        name: { en: 'Purana Qila / India Gate Boating Channels', hi: 'पुराना किला व इंडिया गेट जल कुंड' },
        type: 'pond',
        lat: 28.609,
        lng: 77.243,
        approxDistanceKm: 3,
        seasonalNote: {
          en: 'Civic water bodies & landscaped channels that support microclimate cooling and recharge.',
          hi: 'नागरिक जल कुंड जो सूक्ष्म जलवायु शीतलता व स्थानीय रिचार्ज में सहायक हैं।',
        },
        isDemo: true,
      },
      {
        id: 'sw-dlnd-2',
        name: { en: 'Yamuna River (Central Reach · ITO)', hi: 'यमुना नदी (मध्य खंड · आईटीओ)' },
        type: 'river',
        lat: 28.627,
        lng: 77.253,
        approxDistanceKm: 5,
        seasonalNote: {
          en: 'Eastern boundary of Central/New Delhi; floodplains serve as critical ecological buffers.',
          hi: 'मध्य/नई दिल्ली की पूर्वी सीमा; इसके बाढ़-मैदान महत्वपूर्ण पारिस्थितिक बफ़र हैं।',
        },
        isDemo: true,
      },
    ],
    demand: {
      approxPopulationLakhs: 4,
      agricultureSharePct: 1,
      domesticSharePct: 68,
      industrialSharePct: 31,
      dominantCrops: { en: 'Public Gardens, Avenues & Institutional Landscaping', hi: 'सार्वजनिक उद्यान, लॉन व सरकारी परिसर' },
      irrigationNote: {
        en: 'Massive lawn and boulevard watering should run exclusively on recycled STP water.',
        hi: 'विशाल लॉन व उद्यानों की सिंचाई पूर्णतः शोधित एसटीपी जल से होनी चाहिए।',
      },
      municipalNote: {
        en: 'Highest piped reliability in Delhi, with major daily daytime office and visitor water load.',
        hi: 'दिल्ली में सर्वाधिक नियमित पाइपलाइन आपूर्ति, पर दिन के समय कार्यालयों की बड़ी माँग।',
      },
      industrialNote: {
        en: 'Commercial offices, embassies, and hotels can lead city-wide smart metering and greywater reuse.',
        hi: 'कार्यालयों, दूतावासों व होटलों में स्मार्ट मीटरिंग व ग्रे-वॉटर पुनर्चक्रण का उत्कृष्ट अवसर।',
      },
    },
    jalBoardMetrics: {
      zoneLabel: { en: 'Delhi Jal Board · Bulk Supply & NDMC Civic Zone', hi: 'दिल्ली जल बोर्ड · थोक आपूर्ति व एनडीएमसी क्षेत्र' },
      waterSupplyMld: 132,
      demandMld: 145,
      pipedCoveragePct: 97,
      unaccountedWaterPct: 21,
      treatmentSource: { en: 'Chandrawal WTP & Wazirabad WTP (Bulk to NDMC)', hi: 'चंद्रावल व वज़ीराबाद जल शोधन संयंत्र (एनडीएमसी थोक आपूर्ति)' },
      supplySchedule: { en: 'High-pressure twice-daily piped supply with automated SCADA monitoring in NDMC pockets', hi: 'दिन में दो बार नियमित पाइपलाइन आपूर्ति व एनडीएमसी में आधुनिक निगरानी' },
      tankerDependence: 'low',
      stpReuseNote: { en: 'Decentralised STP units inside Lodhi/Chanakyapuri gardens can offset fresh-water lawn irrigation.', hi: 'लोधी व चाणक्यपुरी उद्यानों में विकेंद्रीकृत एसटीपी से पेयजल की बड़ी बचत संभव।' },
      rwhMandateNote: { en: 'Flagship opportunity: large government & office roofs can recharge millions of litres per monsoon.', hi: 'बड़े सरकारी व कार्यालय भवनों की छतों से हर मानसून लाखों लीटर जल रिचार्ज संभव।' },
      primaryChallenge: { en: 'Replacing potable water used in lawn horticulture and cooling towers with treated STP water.', hi: 'उद्यानों व कूलिंग टावरों में पेयजल के बजाय शोधित जल का पूर्ण उपयोग सुनिश्चित करना।' },
      helpline: '1916',
      isDemo: true,
    },
    dataProvenance: [
      ...buildProvenance('New Delhi', 'नई दिल्ली'),
      {
        datasetKey: 'jal_board_new_delhi',
        sourceName: {
          en: 'Delhi Jal Board / NDMC Zone Metrics (Reference Demonstration)',
          hi: 'दिल्ली जल बोर्ड / एनडीएमसी संकेतक (प्रदर्शन संदर्भ)',
        },
        lastUpdated: 'Reference baseline · 2025',
        observationPeriod: 'Indicative zone supply vs demand',
        resolution: {
          en: 'New Delhi administrative zone indicator',
          hi: 'नई दिल्ली प्रशासनिक क्षेत्र संकेतक',
        },
        availability: 'demonstration',
        limitations: {
          en: 'Illustrative DJB/NDMC-style zone benchmarks modeled for urban water planning. Confirm live updates via DJB helpline 1916 or NDMC portal.',
          hi: 'यह शहरी जल नियोजन हेतु प्रदर्शन संकेतक हैं। आधिकारिक जानकारी हेतु हेल्पलाइन 1916 या एनडीएमसी पोर्टल देखें।',
        },
      },
    ],
  },
  {
    id: 'dl-dwarka',
    state: { en: 'Delhi (NCT)', hi: 'दिल्ली (एनसीटी)' },
    stateCode: 'DL',
    district: { en: 'Dwarka (South West Delhi)', hi: 'द्वारका (दक्षिण-पश्चिम दिल्ली)' },
    lat: 28.5921,
    lng: 77.046,
    agroClimaticZone: { en: 'Najafgarh Basin Alluvial Plain (Sub-city)', hi: 'नजफ़गढ़ बेसिन जलोढ़ मैदान (उपनगर)' },
    geology: 'alluvial',
    terrain: 'plains',
    basin: { en: 'Najafgarh Drain & Sahibi River Palaeo-channel', hi: 'नजफ़गढ़ नाला व साहिबी नदी घाटी' },
    blocks: [
      {
        id: 'dwarka-subcity',
        name: { en: 'Dwarka Sectors 1–23', hi: 'द्वारका सेक्टर 1–23' },
        villages: [
          { id: 'sec-6-10', name: { en: 'Sector 6 & 10', hi: 'सेक्टर 6 व 10' } },
          { id: 'sec-12-14', name: { en: 'Sector 12 & 14', hi: 'सेक्टर 12 व 14' } },
          { id: 'sec-19-23', name: { en: 'Sector 19 & 23', hi: 'सेक्टर 19 व 23' } },
        ],
      },
      {
        id: 'palam-najafgarh',
        name: { en: 'Palam & Najafgarh Fringe', hi: 'पालम व नजफ़गढ़ सीमा' },
        villages: [
          { id: 'palam', name: { en: 'Palam Village', hi: 'पालम गाँव' } },
          { id: 'matiala', name: { en: 'Matiala', hi: 'मटियाला' } },
          { id: 'chhawla', name: { en: 'Chhawla', hi: 'छावला' } },
        ],
      },
    ],
    rainfall: {
      normalAnnualMm: 710,
      monsoonSharePct: 83,
      variabilityIndex: 'high',
      unusualNote: {
        en: 'Slightly drier than central Delhi; housing-society rooftops and park depressions are ideal for capturing concentrated July–August rain.',
        hi: 'मध्य दिल्ली से थोड़ा शुष्क क्षेत्र; ग्रुप हाउसिंग सोसाइटी की छतें व पार्क जुलाई–अगस्त की वर्षा सहेजने हेतु आदर्श हैं।',
      },
      monthly: makeMonthly([13, 15, 12, 9, 19, 62, 208, 218, 126, 15, 5, 8], 0.9),
      annualTrend: makeAnnual(710, [0.89, 0.84, 1.07, 0.77, 0.94, 1.18, 0.92, 1.11, 0.99, 0.91]),
    },
    groundwater: {
      stressCategory: 'critical',
      extractionStagePct: 118,
      rechargePotential: 'high',
      seasonalSwingM: 2.8,
      observationDate: 'Post-monsoon 2024 (reference)',
      coverageNote: {
        en: 'Historic steep decline across CGHS sectors; active society RWH recharge shafts and Najafgarh wetland revival help stabilize local wells.',
        hi: 'हाउसिंग सोसाइटी क्षेत्रों में ऐतिहासिक गिरावट रही; सक्रिय रिचार्ज पिट व नजफ़गढ़ झील संरक्षण से सुधार संभव है।',
      },
      history: [
        { year: 2018, preMonsoonM: 18.8, postMonsoonM: 16.3 },
        { year: 2019, preMonsoonM: 19.2, postMonsoonM: 16.7 },
        { year: 2020, preMonsoonM: 18.9, postMonsoonM: 16.2 },
        { year: 2021, preMonsoonM: 19.6, postMonsoonM: 16.9 },
        { year: 2022, preMonsoonM: 20.1, postMonsoonM: 17.3 },
        { year: 2023, preMonsoonM: 19.8, postMonsoonM: 16.8 },
        { year: 2024, preMonsoonM: 20.4, postMonsoonM: 17.6 },
      ],
    },
    surfaceWater: [
      {
        id: 'sw-dldw-1',
        name: { en: 'Najafgarh Jheel / Wetland Buffer', hi: 'नजफ़गढ़ झील / आर्द्रभूमि क्षेत्र' },
        type: 'lake',
        lat: 28.518,
        lng: 76.968,
        approxDistanceKm: 11,
        seasonalNote: {
          en: 'Major inter-state seasonal wetland recharging western Delhi aquifers during monsoon.',
          hi: 'प्रमुख मौसमी आर्द्रभूमि जो मानसून में पश्चिमी दिल्ली के भूजल को पुनर्भरित करती है।',
        },
        isDemo: true,
      },
      {
        id: 'sw-dldw-2',
        name: { en: 'Bharat Vandana / Dwarka Sector Parks & Retention Ponds', hi: 'द्वारका सेक्टर पार्क व जल संरक्षण कुंड' },
        type: 'pond',
        lat: 28.579,
        lng: 77.057,
        approxDistanceKm: 2,
        seasonalNote: {
          en: 'Planned green corridors suited for stormwater retention and society-level recharge.',
          hi: 'बरसाती जल रोकने व सोसाइटी-स्तरीय रिचार्ज हेतु उपयुक्त हरित क्षेत्र।',
        },
        isDemo: true,
      },
    ],
    demand: {
      approxPopulationLakhs: 16,
      agricultureSharePct: 8,
      domesticSharePct: 81,
      industrialSharePct: 11,
      dominantCrops: { en: 'Peri-urban Wheat, Mustard & Horticulture (Chhawla–Najafgarh)', hi: 'गेहूँ, सरसों व बागवानी (छावला–नजफ़गढ़ सीमा)' },
      irrigationNote: {
        en: 'Fringe villages benefit from shifting flood irrigation to sprinkler/drip plots.',
        hi: 'सीमावर्ती गाँवों में खुली सिंचाई की जगह ड्रिप/स्प्रिंकलर अधिक उपयोगी है।',
      },
      municipalNote: {
        en: 'Planned CGHS apartments rely heavily on Dwarka WTP & DDA/DJB bulk tanks; outer colonies still call tankers.',
        hi: 'सोसाइटी फ्लैट्स द्वारका जल संयंत्र पर निर्भर हैं, जबकि बाहरी कॉलोनियों में टैंकर की ज़रूरत पड़ती है।',
      },
      industrialNote: {
        en: 'Airport-corridor hospitality & commercial towers offer strong dual-plumbing STP reuse.',
        hi: 'एयरपोर्ट कॉरिडोर के होटलों व टावरों में एसटीपी जल के दोहरे उपयोग की बड़ी संभावना।',
      },
    },
    jalBoardMetrics: {
      zoneLabel: { en: 'Delhi Jal Board · Dwarka Sub-city & South-West Zone', hi: 'दिल्ली जल बोर्ड · द्वारका उपनगर व दक्षिण-पश्चिम ज़ोन' },
      waterSupplyMld: 185,
      demandMld: 235,
      pipedCoveragePct: 83,
      unaccountedWaterPct: 28,
      treatmentSource: { en: 'Dwarka WTP (Munak / Carrier-Lined Canal feed)', hi: 'द्वारका जल शोधन संयंत्र (मुनक / सीएलसी नहर आपूर्ति)' },
      supplySchedule: { en: 'Morning/evening bulk supply to CGHS sumps; tanker support in Matiala & Palam fringe', hi: 'सोसाइटी टैंकों में सुबह/शाम आपूर्ति; मटियाला व पालम सीमा में टैंकर सहायता' },
      tankerDependence: 'moderate',
      stpReuseNote: { en: 'Pappankalan & Dwarka STPs supply treated water for DDA parks and median greenery.', hi: 'पप्पनकलाँ व द्वारका एसटीपी से डीडीए पार्कों हेतु शोधित जल उपलब्ध।' },
      rwhMandateNote: { en: 'Dwarka leads Delhi in society RWH awareness—regular filter cleaning before June keeps shafts working.', hi: 'द्वारका में सोसाइटी वर्षा जल संचयन जागरूकता अच्छी है—जून से पूर्व फ़िल्टर सफाई ज़रूरी है।' },
      primaryChallenge: { en: 'High dependence on distant Munak Canal inflow and summer peak demand in high-rise societies.', hi: 'मुनक नहर की दूरस्थ आपूर्ति पर निर्भरता और गर्मियों में बहुमंज़िला सोसाइटियों की बढ़ती माँग।' },
      helpline: '1916',
      isDemo: true,
    },
    dataProvenance: [
      ...buildProvenance('Dwarka', 'द्वारका'),
      {
        datasetKey: 'jal_board_dwarka',
        sourceName: {
          en: 'Delhi Jal Board Zone Metrics (Reference Demonstration)',
          hi: 'दिल्ली जल बोर्ड ज़ोन संकेतक (प्रदर्शन संदर्भ)',
        },
        lastUpdated: 'Reference baseline · 2025',
        observationPeriod: 'Indicative zone supply vs demand',
        resolution: {
          en: 'Dwarka administrative zone indicator',
          hi: 'द्वारका प्रशासनिक क्षेत्र संकेतक',
        },
        availability: 'demonstration',
        limitations: {
          en: 'Illustrative DJB-style zone benchmarks modeled for urban water planning. Confirm ward-level schedules via DJB helpline 1916 or official portal.',
          hi: 'यह शहरी जल नियोजन हेतु प्रदर्शन संकेतक हैं। वार्ड-स्तरीय समय हेतु डीजेबी हेल्पलाइन 1916 या आधिकारिक पोर्टल देखें।',
        },
      },
    ],
  },
];

export const DEFAULT_LOCATION_ID = 'rj-jaipur';

export function findLocationById(id?: string | null): LocationProfile {
  return INDIA_LOCATIONS.find((loc) => loc.id === id) ?? INDIA_LOCATIONS[0];
}

export function findNearestLocation(lat: number, lng: number): {
  location: LocationProfile;
  distanceKm: number;
} {
  let best = INDIA_LOCATIONS[0];
  let minDist = Number.POSITIVE_INFINITY;
  for (const loc of INDIA_LOCATIONS) {
    const dist = haversineKm(lat, lng, loc.lat, loc.lng);
    if (dist < minDist) {
      minDist = dist;
      best = loc;
    }
  }
  return { location: best, distanceKm: Math.round(minDist) };
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export interface MapOverlayFeature {
  id: string;
  locationId: string;
  name: { en: string; hi: string };
  lat: number;
  lng: number;
  kind: 'rainfall' | 'groundwater' | 'stress' | 'river' | 'dam' | 'agri';
  valueLabel: { en: string; hi: string };
  intensity: number; // 0..1 for circle styling
}

export const ALL_SURFACE_MARKERS: Array<SurfaceWaterBody & { locationId: string }> =
  INDIA_LOCATIONS.flatMap((loc) =>
    loc.surfaceWater.map((sw) => ({ ...sw, locationId: loc.id }))
  );
