export type Language = 'en' | 'hi';

export type PageRoute =
  | 'home'
  | 'my-water'
  | 'map'
  | 'understand'
  | 'solutions'
  | 'progress';

export type LocalizedText = {
  en: string;
  hi: string;
};

export type StressCategory = 'safe' | 'semi-critical' | 'critical' | 'over-exploited';
export type GeologyType = 'alluvial' | 'hard-rock' | 'basalt' | 'arid-sandy' | 'coastal' | 'laterite-hill';
export type TerrainType = 'plains' | 'plateau' | 'semi-arid' | 'hills' | 'coastal' | 'floodplain';

export type SolutionHorizon = 'immediate' | 'medium' | 'long';
export type SolutionActor =
  | 'individual'
  | 'farmer'
  | 'community'
  | 'panchayat'
  | 'government';

export type SolutionStatus = 'saved' | 'planned' | 'in_progress' | 'completed';

export type VerificationSource =
  | 'user_reported'
  | 'officially_recorded'
  | 'independently_verified';

export interface DataProvenance {
  datasetKey: string;
  sourceName: LocalizedText;
  lastUpdated: string;
  observationPeriod: string;
  resolution: LocalizedText;
  availability: 'live' | 'demonstration' | 'partial';
  limitations: LocalizedText;
}

export interface MonthlyRainfallPoint {
  month: string;
  monthHi: string;
  avgMm: number;
  recentMm: number;
  isMonsoon: boolean;
}

export interface AnnualRainfallPoint {
  year: number;
  totalMm: number;
  normalMm: number;
}

export interface GroundwaterObservation {
  year: number;
  preMonsoonM: number; // Depth below ground level in metres (higher = deeper/worse)
  postMonsoonM: number;
}

export interface SurfaceWaterBody {
  id: string;
  name: LocalizedText;
  type: 'river' | 'lake' | 'pond' | 'reservoir' | 'dam';
  lat: number;
  lng: number;
  approxDistanceKm: number;
  seasonalNote: LocalizedText;
  isDemo: boolean;
}

export interface BlockOption {
  id: string;
  name: LocalizedText;
  villages: Array<{
    id: string;
    name: LocalizedText;
  }>;
}

export interface JalBoardMetrics {
  zoneLabel: LocalizedText;
  waterSupplyMld: number;
  demandMld: number;
  pipedCoveragePct: number;
  unaccountedWaterPct: number;
  treatmentSource: LocalizedText;
  supplySchedule: LocalizedText;
  tankerDependence: 'low' | 'moderate' | 'high';
  stpReuseNote: LocalizedText;
  rwhMandateNote: LocalizedText;
  primaryChallenge: LocalizedText;
  helpline: string;
  isDemo: boolean;
}

export interface TankerScheduleEntry {
  id: string;
  zoneId: 'dl-dwarka' | 'dl-south' | 'dl-north' | 'dl-new-delhi';
  locality: LocalizedText;
  pipedMorning: LocalizedText;
  pipedEvening: LocalizedText;
  pressureLevel: 'steady' | 'moderate' | 'low';
  tankerWindow: LocalizedText;
  tankerPoint: LocalizedText;
  fillingStation: LocalizedText;
  tankerStatus: 'scheduled' | 'on_demand' | 'limited';
}

export interface LocationProfile {
  id: string;
  state: LocalizedText;
  stateCode: string;
  district: LocalizedText;
  lat: number;
  lng: number;
  agroClimaticZone: LocalizedText;
  geology: GeologyType;
  terrain: TerrainType;
  basin: LocalizedText;
  blocks: BlockOption[];
  rainfall: {
    normalAnnualMm: number;
    monsoonSharePct: number;
    variabilityIndex: 'low' | 'moderate' | 'high';
    unusualNote: LocalizedText;
    monthly: MonthlyRainfallPoint[];
    annualTrend: AnnualRainfallPoint[];
  };
  groundwater: {
    stressCategory: StressCategory;
    extractionStagePct: number;
    rechargePotential: 'low' | 'moderate' | 'high';
    seasonalSwingM: number;
    observationDate: string;
    coverageNote: LocalizedText;
    history: GroundwaterObservation[];
  };
  surfaceWater: SurfaceWaterBody[];
  demand: {
    approxPopulationLakhs: number;
    agricultureSharePct: number;
    domesticSharePct: number;
    industrialSharePct: number;
    dominantCrops: LocalizedText;
    irrigationNote: LocalizedText;
    municipalNote: LocalizedText;
    industrialNote: LocalizedText;
  };
  jalBoardMetrics?: JalBoardMetrics;
  dataProvenance: DataProvenance[];
}

export interface SelectedLocationRef {
  locationId: string;
  blockId?: string;
  villageId?: string;
}

export interface LiveRainfallPayload {
  status: 'live' | 'unavailable' | 'error';
  source: string;
  sourceUrl?: string;
  resolution?: string;
  fetchedAt?: string;
  cached?: boolean;
  message?: string;
  current?: {
    observedAt: string | null;
    temperatureC: number | null;
    humidityPct: number | null;
    precipitationMm: number;
  };
  past30TotalMm?: number;
  rainyDaysPast30?: number;
  past30Days?: Array<{
    date: string;
    precipitationMm: number;
    probabilityPct: number | null;
    maxTempC: number | null;
  }>;
  forecast7Days?: Array<{
    date: string;
    precipitationMm: number;
    probabilityPct: number | null;
    maxTempC: number | null;
  }>;
}

export interface AnalysisSummaryItem {
  key: string;
  label: LocalizedText;
  level: 'low' | 'moderate' | 'high';
  levelText: LocalizedText;
  note: LocalizedText;
  ruleBasis: LocalizedText;
}

export interface WaterAnalysisResult {
  locationId: string;
  headline: LocalizedText;
  overviewParagraph: LocalizedText;
  rainTrendPct: number;
  gwTrendChangeM: number; // positive means water table became deeper (decline)
  monsoonDependencyText: LocalizedText;
  dimensions: AnalysisSummaryItem[];
  opportunities: LocalizedText[];
  watchouts: LocalizedText[];
  ruleTrace: LocalizedText[];
  factsForExplainer: Record<string, unknown>;
}

export interface WaterRecommendation {
  id: string;
  horizon: SolutionHorizon;
  actors: SolutionActor[];
  primaryActor: SolutionActor;
  title: LocalizedText;
  simpleExplanation: LocalizedText;
  problemAddressed: LocalizedText;
  whyRelevantHere: LocalizedText;
  expectedBenefit: LocalizedText;
  investmentCategory: LocalizedText;
  difficulty: 'easy' | 'moderate' | 'complex';
  difficultyLabel: LocalizedText;
  timeline: LocalizedText;
  resourcesRequired: LocalizedText;
  responsibleParty: LocalizedText;
  requiresEngineeringOrPermit: boolean;
  engineeringNote?: LocalizedText;
  triggerRule: LocalizedText;
  sketchType: 'aquifer' | 'pond' | 'farm' | 'watershed';
}

export interface SavedSolutionRecord {
  solutionId: string;
  locationId: string;
  status: SolutionStatus;
  updatedAt: string;
  notes?: string;
}

export interface ProgressEntry {
  id: string;
  locationId: string;
  locationLabel: string;
  category:
    | 'rainwater_harvesting'
    | 'pond_restoration'
    | 'water_conservation'
    | 'community_participation'
    | 'other';
  title: string;
  status: SolutionStatus;
  verification: VerificationSource;
  evidenceNote: string;
  reportedObservation: string;
  date: string;
  isDemoSample?: boolean;
}

export type AIPlanPhase = 'this_week' | 'before_monsoon' | 'long_term';

export interface AIPlanStep {
  phase: AIPlanPhase;
  title: string;
  action: string;
  whyItFits: string;
  costTier: string;
  whoDoesIt: string;
  impactTip: string;
}

export interface AIWaterPlan {
  planTitle: string;
  strategySummary: string;
  priorityOrder: AIPlanStep[];
  watchout: string;
  whenToAskExpert: string;
  generatedAt: string;
  situationPrompt: string;
  rolePreset: string;
  budgetTier: string;
}

