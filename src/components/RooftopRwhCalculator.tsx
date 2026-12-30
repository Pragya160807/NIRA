import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BookmarkPlus,
  Check,
  CloudRain,
  Droplets,
  Home,
  IndianRupee,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INDIA_LOCATIONS } from '../data/indiaLocations';
import { LocationProfile } from '../types/water';
import { DataProvenanceNote } from './DataProvenanceNote';

type AreaUnit = 'sqm' | 'sqft' | 'sqyd';
type RoofMaterialKey = 'concrete' | 'metal' | 'tiled' | 'courtyard';
type StormIntensityKey = 'light' | 'heavy' | 'extreme';

const ROOF_MATERIALS: Record<
  RoofMaterialKey,
  { coeff: number; en: string; hi: string }
> = {
  concrete: { coeff: 0.85, en: 'RCC / Concrete Flat Roof', hi: 'आरसीसी / पक्की समतल छत' },
  metal: { coeff: 0.9, en: 'Metal / GI Sheet Roof', hi: 'मेटल / टिन की छत' },
  tiled: { coeff: 0.75, en: 'Sloped Tiled Roof', hi: 'ढलान वाली खपरैल छत' },
  courtyard: { coeff: 0.65, en: 'Paved Terrace / Courtyard', hi: 'पक्का आँगन / टेरेस' },
};

const STORM_PRESETS: Record<
  StormIntensityKey,
  { mmPerHr: number; en: string; hi: string }
> = {
  light: { mmPerHr: 15, en: 'Light Shower (15 mm/hr)', hi: 'हल्की बारिश (15 मिमी/घं)' },
  heavy: { mmPerHr: 45, en: 'Heavy Monsoon (45 mm/hr)', hi: 'तेज़ मानसून (45 मिमी/घं)' },
  extreme: { mmPerHr: 75, en: 'Cloudburst Peak (75 mm/hr)', hi: 'मूसलाधार / बादल फटना (75 मिमी/घं)' },
};

const UNIT_TO_SQM: Record<AreaUnit, number> = {
  sqm: 1,
  sqft: 0.092903,
  sqyd: 0.836127,
};

function formatIndianNumber(value: number): string {
  return Math.round(value).toLocaleString('en-IN');
}

interface RooftopRwhCalculatorProps {
  activeLocation: LocationProfile;
}

export const RooftopRwhCalculator: React.FC<RooftopRwhCalculatorProps> = ({
  activeLocation,
}) => {
  const { language, addProgressEntry, locationDisplayName } = useApp();
  const delhiZones = useMemo(
    () => INDIA_LOCATIONS.filter((l) => l.stateCode === 'DL'),
    []
  );

  // Sync rainfall profile to active location, allowing quick switch between Delhi zones
  const [zoneId, setZoneId] = useState<string>(activeLocation.id);
  const [areaInput, setAreaInput] = useState<number>(120);
  const [unit, setUnit] = useState<AreaUnit>('sqm');
  const [material, setMaterial] = useState<RoofMaterialKey>('concrete');
  const [stormKey, setStormKey] = useState<StormIntensityKey>('heavy');
  const [householdSize, setHouseholdSize] = useState<number>(4);
  const [savedToProgress, setSavedToProgress] = useState(false);

  // Financial savings estimator inputs (all editable planning assumptions)
  const [billingMode, setBillingMode] = useState<'tanker' | 'piped'>('tanker');
  const [tankerCostInr, setTankerCostInr] = useState<number>(800); // per 10,000 L tanker
  const [pipedRatePerKl, setPipedRatePerKl] = useState<number>(40); // INR per 1,000 L (kL)
  const [monthlyWaterBill, setMonthlyWaterBill] = useState<number>(1200);
  const [applyDjbRebate, setApplyDjbRebate] = useState<boolean>(true);
  const [customSetupCost, setCustomSetupCost] = useState<number | null>(null);

  useEffect(() => {
    setZoneId(activeLocation.id);
    setSavedToProgress(false);
  }, [activeLocation.id]);

  const targetLoc = useMemo(
    () => INDIA_LOCATIONS.find((l) => l.id === zoneId) ?? activeLocation,
    [zoneId, activeLocation]
  );

  const calc = useMemo(() => {
    const safeArea = Number.isFinite(areaInput) && areaInput > 0 ? areaInput : 0;
    const areaSqm = safeArea * UNIT_TO_SQM[unit];
    const coeff = ROOF_MATERIALS[material].coeff;
    const annualRainMm = targetLoc.rainfall.normalAnnualMm;
    const monsoonRainMm = Math.round((annualRainMm * targetLoc.rainfall.monsoonSharePct) / 100);
    const stormMmPerHr = STORM_PRESETS[stormKey].mmPerHr;

    // 1 mm rainfall on 1 sq m = 1 litre of water
    const annualLitres = areaSqm * annualRainMm * coeff;
    const monsoonLitres = areaSqm * monsoonRainMm * coeff;
    const oneHourStormLitres = areaSqm * stormMmPerHr * coeff;
    const peakFlowLpm = oneHourStormLitres / 60;

    // Reference household usage: 135 LPCD (CPHEEO urban domestic benchmark)
    const dailyHouseholdNeedL = Math.max(1, householdSize) * 135;
    const householdDaysCovered = annualLitres / dailyHouseholdNeedL;
    const tankersEquivalent = annualLitres / 10000; // standard 10,000 L tanker

    // Basic suggested pipe size from peak flow (litres/min)
    const recommendedPipe =
      peakFlowLpm <= 90
        ? '75 mm (3")'
        : peakFlowLpm <= 190
          ? '100 mm (4")'
          : peakFlowLpm <= 360
            ? '125 mm (5")'
            : '150 mm (6")+ / dual downpipes';

    // Indicative suggested storage or recharge pit volume (rough single-storm retention)
    const suggestedTankL = Math.max(
      1000,
      Math.round(Math.min(oneHourStormLitres * 1.15, 50000) / 500) * 500
    );

    const monthlySeries = targetLoc.rainfall.monthly.map((m) => ({
      label: language === 'hi' ? m.monthHi : m.month,
      litres: Math.round(areaSqm * m.avgMm * coeff),
      rainMm: m.avgMm,
    }));

    const meetsDelhiMandate = targetLoc.stateCode === 'DL' && areaSqm >= 100;

    // Financial savings estimate (clearly editable assumptions)
    const usableShare = 0.85; // account for first-flush bypass & minor overflow loss
    const usableAnnualKl = (annualLitres * usableShare) / 1000;
    const directWaterSavingsInr =
      billingMode === 'tanker'
        ? (usableAnnualKl / 10) * Math.max(0, tankerCostInr)
        : usableAnnualKl * Math.max(0, pipedRatePerKl);
    const rebateSavingsInr =
      meetsDelhiMandate && applyDjbRebate ? Math.max(0, monthlyWaterBill) * 12 * 0.1 : 0;
    const totalAnnualSavingsInr = directWaterSavingsInr + rebateSavingsInr;

    // Indicative setup cost heuristic based on roof area (editable by user)
    const defaultSetupCostInr = Math.max(
      18000,
      Math.round((16000 + areaSqm * 240) / 1000) * 1000
    );
    const setupCostInr =
      customSetupCost !== null && Number.isFinite(customSetupCost) && customSetupCost >= 0
        ? customSetupCost
        : defaultSetupCostInr;
    const paybackYears =
      totalAnnualSavingsInr > 0 ? setupCostInr / totalAnnualSavingsInr : null;
    const fiveYearNetSavingsInr = totalAnnualSavingsInr * 5 - setupCostInr;

    return {
      areaSqm,
      coeff,
      annualRainMm,
      monsoonRainMm,
      stormMmPerHr,
      annualLitres,
      monsoonLitres,
      oneHourStormLitres,
      peakFlowLpm,
      householdDaysCovered,
      tankersEquivalent,
      recommendedPipe,
      suggestedTankL,
      monthlySeries,
      meetsDelhiMandate,
      usableAnnualKl,
      directWaterSavingsInr,
      rebateSavingsInr,
      totalAnnualSavingsInr,
      defaultSetupCostInr,
      setupCostInr,
      paybackYears,
      fiveYearNetSavingsInr,
    };
  }, [
    areaInput,
    unit,
    material,
    stormKey,
    householdSize,
    targetLoc,
    language,
    billingMode,
    tankerCostInr,
    pipedRatePerKl,
    monthlyWaterBill,
    applyDjbRebate,
    customSetupCost,
  ]);

  const maxSlider = unit === 'sqm' ? 600 : unit === 'sqyd' ? 720 : 6500;
  const stepSlider = unit === 'sqft' ? 50 : 5;

  const handleUnitChange = (nextUnit: AreaUnit) => {
    if (nextUnit === unit) return;
    const currentSqm = (Number.isFinite(areaInput) ? areaInput : 0) * UNIT_TO_SQM[unit];
    const converted = Math.round(currentSqm / UNIT_TO_SQM[nextUnit]);
    setUnit(nextUnit);
    setAreaInput(Math.max(10, converted));
  };

  const handleSaveGoal = () => {
    addProgressEntry({
      locationId: targetLoc.id,
      locationLabel:
        targetLoc.id === activeLocation.id
          ? locationDisplayName
          : `${targetLoc.district[language]}, ${targetLoc.state[language]}`,
      category: 'rainwater_harvesting',
      title:
        language === 'hi'
          ? `छत वर्षा संचयन लक्ष्य (${Math.round(calc.areaSqm)} वर्ग मी. · ~${formatIndianNumber(calc.annualLitres)} ली./वर्ष)`
          : `Rooftop RWH Plan (${Math.round(calc.areaSqm)} sq m · ~${formatIndianNumber(calc.annualLitres)} L/yr)`,
      status: 'planned',
      verification: 'user_reported',
      evidenceNote:
        language === 'hi' ? 'NIRA RWH कैलकुलेटर अनुमान' : 'Estimated via NIRA RWH Calculator',
      reportedObservation:
        language === 'hi'
          ? `${ROOF_MATERIALS[material].hi}, सामान्य वर्षा ${calc.annualRainMm} मिमी, अनुमानित टैंक/रिचार्ज आकार ~${formatIndianNumber(calc.suggestedTankL)} लीटर, अनुमानित वार्षिक बचत ₹${formatIndianNumber(calc.totalAnnualSavingsInr)}।`
          : `${ROOF_MATERIALS[material].en}, baseline rain ${calc.annualRainMm} mm/yr, peak ${calc.stormMmPerHr} mm/hr (~${Math.round(calc.peakFlowLpm)} L/min), recommended downpipe ${calc.recommendedPipe}, estimated annual savings ₹${formatIndianNumber(calc.totalAnnualSavingsInr)}/yr.`,
      date: new Date().toISOString().slice(0, 10),
    });
    setSavedToProgress(true);
  };

  return (
    <section className="sketch-card p-6 sm:p-7 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b-[1.6px] border-dashed border-[#9DBB9A]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#287C91]">
            <CloudRain className="w-5 h-5" strokeWidth={2} />
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#263F46]">
              {language === 'hi'
                ? 'छत वर्षा जल संचयन (RWH) कैलकुलेटर'
                : 'Rooftop Rainwater Harvesting Calculator'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#4C6870]">
            {language === 'hi'
              ? 'अपनी छत का क्षेत्रफल और स्थानीय वर्षा तीव्रता डालकर सालाना व मानसून जल बचत का अनुमान देखें।'
              : 'Estimate harvestable water, peak storm runoff, and pipe/storage sizing using your roof area and local rainfall.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveGoal}
          disabled={savedToProgress || calc.areaSqm <= 0}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default ${
            savedToProgress ? 'sketch-btn-secondary text-[#4E724C]' : 'sketch-btn-primary'
          }`}
        >
          {savedToProgress ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'प्रगति में सहेजा गया' : 'Saved to Progress'}</span>
            </>
          ) : (
            <>
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'लक्ष्य सहेजें' : 'Save RWH Plan'}</span>
            </>
          )}
        </button>
      </div>

      {/* Quick Delhi Zone Rainfall Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#4C6870] mr-1">
          {language === 'hi' ? 'वर्षा संदर्भ:' : 'Rainfall profile:'}
        </span>
        {activeLocation.stateCode !== 'DL' && (
          <button
            type="button"
            onClick={() => {
              setZoneId(activeLocation.id);
              setSavedToProgress(false);
            }}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border cursor-pointer ${
              zoneId === activeLocation.id
                ? 'bg-[#287C91] text-white border-[#263F46]'
                : 'bg-white text-[#263F46] border-[#C8DFDD] hover:bg-[#DCEFEB]'
            }`}
          >
            {activeLocation.district[language]} ({activeLocation.rainfall.normalAnnualMm} mm)
          </button>
        )}
        {delhiZones.map((dz) => {
          const shortLabel =
            dz.id === 'dl-dwarka'
              ? language === 'hi'
                ? 'द्वारका'
                : 'Dwarka'
              : dz.district[language];
          const active = zoneId === dz.id;
          return (
            <button
              key={dz.id}
              type="button"
              onClick={() => {
                setZoneId(dz.id);
                setSavedToProgress(false);
              }}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border cursor-pointer tabular-nums ${
                active
                  ? 'bg-[#287C91] text-white border-[#263F46]'
                  : 'bg-white text-[#263F46] border-[#C8DFDD] hover:bg-[#DCEFEB]'
              }`}
            >
              {shortLabel} ({dz.rainfall.normalAnnualMm} mm)
            </button>
          );
        })}
      </div>

      {/* Main Split: Inputs + Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <div className="lg:col-span-5 sketch-card-soft p-5 space-y-5">
          {/* Roof area + unit toggle */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#263F46] flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5 text-[#287C91]" />
                <span>{language === 'hi' ? 'छत का क्षेत्रफल' : 'Roof Area'}</span>
              </label>
              <div className="inline-flex rounded-lg border border-[#C8DFDD] bg-white p-0.5 text-[11px]">
                {([
                  { id: 'sqm', label: 'sq m' },
                  { id: 'sqft', label: 'sq ft' },
                  { id: 'sqyd', label: language === 'hi' ? 'गज' : 'sq yd' },
                ] as const).map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleUnitChange(u.id)}
                    className={`px-2 py-0.5 rounded-md font-semibold cursor-pointer ${
                      unit === u.id ? 'bg-[#DCEFEB] text-[#1F6273]' : 'text-[#4C6870]'
                    }`}
                  >
                    {u.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="range"
                min={unit === 'sqft' ? 100 : 15}
                max={maxSlider}
                step={stepSlider}
                value={Math.min(Math.max(areaInput, unit === 'sqft' ? 100 : 15), maxSlider)}
                onChange={(e) => {
                  setAreaInput(Number(e.target.value));
                  setSavedToProgress(false);
                }}
                className="flex-1 accent-[#287C91] cursor-pointer"
                aria-label="Roof area slider"
              />
              <input
                type="number"
                min={1}
                max={50000}
                value={areaInput}
                onChange={(e) => {
                  setAreaInput(Number(e.target.value));
                  setSavedToProgress(false);
                }}
                className="w-24 px-2.5 py-1.5 text-sm font-mono text-right sketch-input text-[#263F46] tabular-nums"
                aria-label="Roof area numeric input"
              />
            </div>
            <p className="text-[11px] text-[#4C6870] tabular-nums">
              ≈ <strong className="text-[#263F46]">{Math.round(calc.areaSqm)} sq m</strong> (
              {Math.round(calc.areaSqm / UNIT_TO_SQM.sqft).toLocaleString('en-IN')} sq ft)
            </p>
          </div>

          {/* Roof surface type */}
          <div className="space-y-1.5">
            <label htmlFor="rwh-material" className="block text-xs font-bold text-[#263F46]">
              {language === 'hi' ? 'छत की सतह (बहाव गुणांक)' : 'Roof Surface (Runoff Coefficient)'}
            </label>
            <select
              id="rwh-material"
              value={material}
              onChange={(e) => {
                setMaterial(e.target.value as RoofMaterialKey);
                setSavedToProgress(false);
              }}
              className="w-full px-3 py-2 text-xs sm:text-sm sketch-input text-[#263F46]"
            >
              {(Object.keys(ROOF_MATERIALS) as RoofMaterialKey[]).map((key) => (
                <option key={key} value={key}>
                  {ROOF_MATERIALS[key][language]} ({ROOF_MATERIALS[key].coeff})
                </option>
              ))}
            </select>
          </div>

          {/* Storm rainfall intensity */}
          <div className="space-y-1.5">
            <span className="block text-xs font-bold text-[#263F46]">
              {language === 'hi' ? 'दिल्ली वर्षा तीव्रता परिदृश्य' : 'Rainfall Intensity Scenario'}
            </span>
            <div className="grid grid-cols-1 gap-1.5">
              {(Object.keys(STORM_PRESETS) as StormIntensityKey[]).map((key) => {
                const active = stormKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setStormKey(key);
                      setSavedToProgress(false);
                    }}
                    className={`text-left px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#DCEFEB] text-[#1F6273] border-[#287C91]'
                        : 'bg-white text-[#4C6870] border-[#C8DFDD] hover:text-[#263F46]'
                    }`}
                  >
                    {STORM_PRESETS[key][language]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Household size */}
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-dashed border-[#C8DFDD]">
            <span className="text-xs font-semibold text-[#263F46]">
              {language === 'hi' ? 'परिवार के सदस्य' : 'Household members'}
            </span>
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => setHouseholdSize((n) => Math.max(1, n - 1))}
                className="w-7 h-7 rounded-md border border-[#C8DFDD] bg-white text-sm font-bold text-[#263F46] cursor-pointer hover:bg-[#DCEFEB]"
                aria-label="Decrease household size"
              >
                −
              </button>
              <span className="w-6 text-center text-sm font-mono font-bold text-[#263F46] tabular-nums">
                {householdSize}
              </span>
              <button
                type="button"
                onClick={() => setHouseholdSize((n) => Math.min(40, n + 1))}
                className="w-7 h-7 rounded-md border border-[#C8DFDD] bg-white text-sm font-bold text-[#263F46] cursor-pointer hover:bg-[#DCEFEB]"
                aria-label="Increase household size"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Outputs & Monthly Chart */}
        <div className="lg:col-span-7 space-y-4">
          {/* Primary Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="sketch-card-aqua p-3.5 space-y-0.5 col-span-2">
              <div className="text-[11px] font-medium text-[#1F6273] flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5" />
                <span>
                  {language === 'hi' ? 'वार्षिक संचयन क्षमता' : 'Annual Harvestable Water'}
                </span>
              </div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#263F46] tabular-nums">
                {formatIndianNumber(calc.annualLitres)}{' '}
                <span className="text-sm font-medium text-[#4C6870]">L</span>
              </div>
              <div className="text-[11px] text-[#4C6870] tabular-nums">
                ≈ {calc.tankersEquivalent.toFixed(1)}{' '}
                {language === 'hi' ? 'टैंकर (10,000 L)' : 'tankers (10,000 L)'} ·{' '}
                {Math.round(calc.householdDaysCovered)}{' '}
                {language === 'hi' ? 'दिन की घरेलू ज़रूरत' : 'days household supply'}
              </div>
            </div>

            <div className="sketch-card-soft p-3.5 space-y-0.5">
              <div className="text-[11px] text-[#4C6870]">
                {language === 'hi' ? 'मानसून संचयन' : 'Monsoon Yield'}
              </div>
              <div className="font-display text-lg font-bold text-[#287C91] tabular-nums">
                {(calc.monsoonLitres / 1000).toFixed(1)} kL
              </div>
              <div className="text-[10px] text-[#4C6870] tabular-nums">
                {calc.monsoonRainMm} mm (Jun–Sep)
              </div>
            </div>

            <div className="sketch-card-soft p-3.5 space-y-0.5">
              <div className="text-[11px] text-[#4C6870]">
                {language === 'hi' ? 'अधिकतम बहाव' : 'Peak Storm Flow'}
              </div>
              <div className="font-display text-lg font-bold text-[#9A5F24] tabular-nums">
                {Math.round(calc.peakFlowLpm)} <span className="text-xs font-medium">L/m</span>
              </div>
              <div className="text-[10px] text-[#4C6870] tabular-nums">
                ~{formatIndianNumber(calc.oneHourStormLitres)} L / hr
              </div>
            </div>
          </div>

          {/* Sizing recommendation strip */}
          <div className="sketch-card-soft p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#4C6870]">
            <div>
              <span className="block text-[11px] font-semibold text-[#263F46]">
                {language === 'hi' ? 'सुझावित डाउनपाइप आकार' : 'Suggested downpipe size'}
              </span>
              <span className="font-mono font-bold text-[#287C91] text-sm">
                {calc.recommendedPipe}
              </span>
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-[#263F46]">
                {language === 'hi' ? 'संदर्भ टैंक / रिचार्ज पिट क्षमता' : '1-hour storm buffer / pit size'}
              </span>
              <span className="font-mono font-bold text-[#4E724C] text-sm tabular-nums">
                ~{formatIndianNumber(calc.suggestedTankL)} L ({(calc.suggestedTankL / 1000).toFixed(1)} m³)
              </span>
            </div>
          </div>

          {/* Delhi 100 sq m RWH mandate notice */}
          {calc.meetsDelhiMandate && (
            <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#9DBB9A]/20 border border-[#4E724C]/50 text-xs text-[#263F46]">
              <Info className="w-4 h-4 text-[#4E724C] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                {language === 'hi'
                  ? `आपकी छत ${Math.round(calc.areaSqm)} वर्ग मीटर है (100 वर्ग मीटर से अधिक)—दिल्ली जल बोर्ड नियमों के अंतर्गत सक्रिय वर्षा जल संचयन प्रणाली अनिवार्य है व इससे जल बिल में छूट का लाभ लिया जा सकता है।`
                  : `Your roof is ~${Math.round(calc.areaSqm)} sq m (≥100 sq m): under Delhi Jal Board norms, functional RWH is mandatory and eligible properties can verify tariff rebate guidelines with DJB.`}
              </p>
            </div>
          )}

          {/* Monthly Harvestable Chart */}
          <div className="sketch-card-soft p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#263F46]">
                {language === 'hi'
                  ? `${targetLoc.district.hi} — मासिक संचयन अनुमान (लीटर)`
                  : `${targetLoc.district.en} — Monthly Harvestable Potential (Litres)`}
              </span>
              <span className="font-mono text-[11px] text-[#4C6870] tabular-nums">
                {calc.annualRainMm} mm/yr · c={calc.coeff}
              </span>
            </div>
            <div className="h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={calc.monthlySeries} margin={{ top: 8, right: 6, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCEFEB" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#4C6870', fontSize: 10 }} axisLine={{ stroke: '#C8DFDD' }} tickLine={false} />
                  <YAxis
                    tick={{ fill: '#4C6870', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`)}
                  />
                  <Tooltip
                    formatter={(val) => [`${Number(val).toLocaleString('en-IN')} L`, language === 'hi' ? 'संचयन' : 'Harvestable']}
                    contentStyle={{
                      backgroundColor: '#F7FBFA',
                      borderColor: '#C8DFDD',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="litres" fill="#287C91" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Savings & Payback Estimator (INR) */}
      <div className="sketch-card-aqua p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#263F46] flex items-center gap-1.5">
              <IndianRupee className="w-4 h-4 text-[#287C91]" strokeWidth={2.4} />
              <span>
                {language === 'hi'
                  ? 'अनुमानित वार्षिक बिल बचत (₹)'
                  : 'Estimated Annual Utility Savings (₹)'}
              </span>
            </h3>
            <p className="text-xs text-[#4C6870]">
              {language === 'hi'
                ? '85% उपयोग योग्य संचयन मानकर अपनी दरें बदलें और अनुमानित बचत व पेबैक समय देखें।'
                : 'Based on ~85% usable capture after first-flush diversion. Adjust local rates to match your bill.'}
            </p>
          </div>

          <div className="inline-flex rounded-lg border-[1.6px] border-[#263F46] bg-white p-0.5 text-xs shrink-0 self-start">
            <button
              type="button"
              onClick={() => {
                setBillingMode('tanker');
                setSavedToProgress(false);
              }}
              className={`px-3 py-1 rounded-md font-semibold cursor-pointer ${
                billingMode === 'tanker' ? 'bg-[#287C91] text-white' : 'text-[#4C6870]'
              }`}
            >
              {language === 'hi' ? 'टैंकर बचत' : 'Tanker offset'}
            </button>
            <button
              type="button"
              onClick={() => {
                setBillingMode('piped');
                setSavedToProgress(false);
              }}
              className={`px-3 py-1 rounded-md font-semibold cursor-pointer ${
                billingMode === 'piped' ? 'bg-[#287C91] text-white' : 'text-[#4C6870]'
              }`}
            >
              {language === 'hi' ? 'पाइपलाइन बिल' : 'Piped tariff'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Editable rate controls */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {billingMode === 'tanker' ? (
              <label className="sketch-card-soft p-3 space-y-1">
                <span className="block font-semibold text-[#263F46]">
                  {language === 'hi' ? 'टैंकर लागत (₹ / 10,000 L)' : 'Tanker cost (₹ / 10,000 L)'}
                </span>
                <input
                  type="number"
                  min={0}
                  max={10000}
                  step={50}
                  value={tankerCostInr}
                  onChange={(e) => {
                    setTankerCostInr(Math.max(0, Number(e.target.value) || 0));
                    setSavedToProgress(false);
                  }}
                  className="w-full px-2.5 py-1.5 text-sm font-mono sketch-input text-[#263F46] tabular-nums"
                />
              </label>
            ) : (
              <label className="sketch-card-soft p-3 space-y-1">
                <span className="block font-semibold text-[#263F46]">
                  {language === 'hi' ? 'पानी दर (₹ / 1,000 L)' : 'Water tariff (₹ / kL)'}
                </span>
                <input
                  type="number"
                  min={0}
                  max={500}
                  step={5}
                  value={pipedRatePerKl}
                  onChange={(e) => {
                    setPipedRatePerKl(Math.max(0, Number(e.target.value) || 0));
                    setSavedToProgress(false);
                  }}
                  className="w-full px-2.5 py-1.5 text-sm font-mono sketch-input text-[#263F46] tabular-nums"
                />
              </label>
            )}

            <label className="sketch-card-soft p-3 space-y-1">
              <span className="block font-semibold text-[#263F46]">
                {language === 'hi' ? 'अनुमानित निर्माण लागत (₹)' : 'Est. installation cost (₹)'}
              </span>
              <input
                type="number"
                min={0}
                max={2000000}
                step={1000}
                value={calc.setupCostInr}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomSetupCost(val === '' ? null : Math.max(0, Number(val) || 0));
                  setSavedToProgress(false);
                }}
                className="w-full px-2.5 py-1.5 text-sm font-mono sketch-input text-[#263F46] tabular-nums"
              />
            </label>

            {calc.meetsDelhiMandate && (
              <div className="sm:col-span-2 sketch-card-soft p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <label className="inline-flex items-center gap-2 font-semibold text-[#263F46] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyDjbRebate}
                    onChange={(e) => {
                      setApplyDjbRebate(e.target.checked);
                      setSavedToProgress(false);
                    }}
                    className="accent-[#287C91] w-4 h-4 cursor-pointer"
                  />
                  <span>
                    {language === 'hi'
                      ? 'DJB 10% RWH छूट शामिल करें'
                      : 'Include est. 10% DJB RWH rebate'}
                  </span>
                </label>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-[#4C6870] whitespace-nowrap">
                    {language === 'hi' ? 'मासिक बिल ₹' : 'Monthly bill ₹'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={200000}
                    step={100}
                    disabled={!applyDjbRebate}
                    value={monthlyWaterBill}
                    onChange={(e) => {
                      setMonthlyWaterBill(Math.max(0, Number(e.target.value) || 0));
                      setSavedToProgress(false);
                    }}
                    className="w-24 px-2 py-1 text-xs font-mono text-right sketch-input text-[#263F46] tabular-nums disabled:opacity-50"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Rupee KPI results */}
          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="sketch-card-soft p-3.5 space-y-0.5 col-span-2 sm:col-span-1 bg-white">
              <div className="text-[11px] font-medium text-[#4C6870]">
                {language === 'hi' ? 'वार्षिक बचत' : 'Annual savings'}
              </div>
              <div className="font-display text-xl sm:text-2xl font-bold text-[#4E724C] tabular-nums">
                ₹{formatIndianNumber(calc.totalAnnualSavingsInr)}
              </div>
              <div className="text-[10px] text-[#4C6870] tabular-nums">
                {calc.rebateSavingsInr > 0
                  ? language === 'hi'
                    ? `₹${formatIndianNumber(calc.directWaterSavingsInr)} जल + ₹${formatIndianNumber(calc.rebateSavingsInr)} छूट`
                    : `₹${formatIndianNumber(calc.directWaterSavingsInr)} + ₹${formatIndianNumber(calc.rebateSavingsInr)} rebate`
                  : `${calc.usableAnnualKl.toFixed(1)} kL ${language === 'hi' ? 'बचत' : 'offset'}`}
              </div>
            </div>

            <div className="sketch-card-soft p-3.5 space-y-0.5 bg-white">
              <div className="text-[11px] font-medium text-[#4C6870]">
                {language === 'hi' ? 'अनुमानित पेबैक' : 'Est. payback'}
              </div>
              <div className="font-display text-lg sm:text-xl font-bold text-[#287C91] tabular-nums">
                {calc.paybackYears !== null && Number.isFinite(calc.paybackYears)
                  ? calc.paybackYears < 1
                    ? `${Math.max(1, Math.round(calc.paybackYears * 12))} mo`
                    : `${calc.paybackYears.toFixed(1)} yr`
                  : '—'}
              </div>
              <div className="text-[10px] text-[#4C6870]">
                {language === 'hi' ? 'लागत वसूली समय' : 'Simple break-even'}
              </div>
            </div>

            <div className="sketch-card-soft p-3.5 space-y-0.5 bg-white">
              <div className="text-[11px] font-medium text-[#4C6870]">
                {language === 'hi' ? '5-वर्षीय शुद्ध बचत' : '5-year net value'}
              </div>
              <div
                className={`font-display text-lg sm:text-xl font-bold tabular-nums ${
                  calc.fiveYearNetSavingsInr >= 0 ? 'text-[#263F46]' : 'text-[#9A5F24]'
                }`}
              >
                {calc.fiveYearNetSavingsInr >= 0 ? '' : '−'}₹
                {formatIndianNumber(Math.abs(calc.fiveYearNetSavingsInr))}
              </div>
              <div className="text-[10px] text-[#4C6870]">
                {language === 'hi' ? 'लागत घटाने के बाद' : 'After setup cost'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <DataProvenanceNote
        type="demo"
        text={
          language === 'hi'
            ? 'सूत्र: छत क्षेत्रफल (वर्ग मी.) × वर्षा (मिमी) × बहाव गुणांक (1 मिमी × 1 वर्ग मी. = 1 लीटर)। वित्तीय बचत व निर्माण लागत अनुमानित हैं; स्थानीय दरों, रखरखाव व DJB छूट नियमों की पुष्टि अवश्य करें।'
            : 'Formula: Roof area (sq m) × Rainfall (mm) × Runoff coefficient (1 mm × 1 sq m = 1 L). Rupee savings, setup cost, and rebate estimates are indicative planning figures—confirm local contractor quotes and current utility/DJB tariff rules.'
        }
      />
    </section>
  );
};
