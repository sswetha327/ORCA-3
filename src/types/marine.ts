export type DataStatus = 'Demonstration Dataset' | 'Live Telemetry' | 'Model Estimate' | 'Retrieved Satellite' | 'Prototype Simulation';
export type ConfidenceTier = 'high' | 'moderate' | 'low';
export type SafetyVerdict = 'Safe' | 'Moderately Safe' | 'Caution' | 'Hazardous';

export type VesselType = 'Artisanal FRP' | 'Mechanized Trawler' | 'Longliner';

export interface PlottedVesselRoute {
  departurePort: {
    name: string;
    lat: number;
    lng: number;
    locationId?: string;
  };
  destinationZone: FishingZone;
  vesselType: VesselType;
  cruiseSpeedKnots: number;
  distanceNm: number;
  distanceKm: number;
  bearingDeg: number;
  estimatedTransitTimeHours: number;
  estimatedTransitTimeFormatted: string;
  fuelConsumptionLiters: number;
  fuelRatePerHour: number;
  fuelSafetyReserveLiters: number;
  recommendedDepartureWindow: string;
  weatherRisk: {
    level: 'LOW' | 'MODERATE' | 'CAUTION' | 'HIGH';
    summary: string;
    waveStatus?: string;
    windStatus?: string;
    vesselWarning?: string;
  };
  departureTime: string;
  arrivalEta: string;
  isActive: boolean;
}

export interface LocationPoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  latitude?: number;
  longitude?: number;
  isPort?: boolean;
  state: string;
  country?: string;
  type?: 'city' | 'port' | 'ocean' | 'sea' | 'region';
  description: string;
  defaultZoom?: number;
  inDemoCoverage?: boolean;
  oceanRegion?: string;
  nearestPort?: string;
  portLat?: number;
  portLng?: number;
}

export interface MarineObservation {
  sst: { value: number; unit: string; label: string; normalMin: number; normalMax: number; status: 'Optimal' | 'Moderate' | 'Warm' };
  chlorophyll: { 
    value: number; 
    unit: string; 
    label: string; 
    status: 'High' | 'Moderate' | 'Low';
    source?: string;
    dataset?: string;
    observationTime?: string;
    dataStatus?: string;
  };
  salinity: { value: number; unit: string };
  dissolvedOxygen: { value: number; unit: string };
  depth: { value: number; unit: string };
  timestamp: string;
  source: string;
  status: DataStatus;
  confidence: number;
}

export interface WeatherObservation {
  windSpeed: { value: number; unit: string; direction: string; status: 'Light' | 'Moderate' | 'Strong' | 'Squally' };
  waveHeight: { value: number; unit: string; status: 'Calm' | 'Moderate' | 'Rough' | 'High' };
  swellPeriod: { value: number; unit: string };
  currentSpeed: { value: number; unit: string; direction: string };
  rainRisk: { value: number; unit: string; status: 'Nil' | 'Light' | 'Heavy' };
  weatherRisk: { level: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL'; summary: string };
  fishingSuitability: { score: number; level: 'High Potential' | 'Moderate' | 'Low Potential' };
  timestamp: string;
  source: string;
  status: DataStatus;
  confidence: number;
}

export interface FishingZone {
  id: string;
  name: string;
  code: string;
  lat: number;
  lng: number;
  radiusKm: number;
  suitabilityScore: number;
  tier: 'High Potential' | 'Medium Potential' | 'Caution';
  color: string;
  targetSpecies: string[];
  distanceFromChennaiKm: number;
  depthMeters: number;
  sst: number;
  chlorophyll: number;
  windSpeed: number;
  waveHeight: number;
  safetyStatus: SafetyVerdict;
  recommendedWindow: string;
  avoidWindow: string;
  summary: string;
  evidence: {
    thermalFront: string;
    bloomIntensity: string;
    oceanEddy: string;
    distanceFeasibility: string;
  };
  fuelEstLiters: number;
  projectedCatchKg: string;
  lastUpdated: string;
}

export interface MarineAlert {
  id: string;
  title: string;
  category: 'Weather' | 'PFZ Advisory' | 'High Swell' | 'Port Warning' | 'Ocean Current';
  severity: 'low' | 'moderate' | 'high' | 'severe';
  area: string;
  issuedAt: string;
  expiresAt: string;
  description: string;
  recommendations: string[];
  affectedPorts: string[];
  bulletinId: string;
}

export type AgentType = 
  | 'ocean'
  | 'weather'
  | 'marine'
  | 'geospatial'
  | 'fishing'
  | 'safety'
  | 'reasoning';

export interface AgentStage {
  id: AgentType;
  name: string;
  iconName: string;
  shortDesc: string;
  focus: string[];
  status: 'idle' | 'running' | 'completed' | 'failed';
  metricHighlight?: string;
  summary?: string;
  confidence?: number;
  executionTimeMs?: number;
}

export type QueryIntent =
  | 'WEATHER'
  | 'FISHING_ZONE'
  | 'SAFETY'
  | 'NAVIGATION'
  | 'COMPARE_ZONES'
  | 'BRIEFING'
  | 'WHAT_CHANGED'
  | 'SPECIES'
  | 'OCEAN_CONDITIONS'
  | 'SST'
  | 'CHLOROPHYLL'
  | 'WAVES'
  | 'WIND'
  | 'LOCATION_INTELLIGENCE'
  | 'HISTORICAL_ANALYSIS'
  | 'ALERTS'
  | 'GENERAL_MARINE'
  | 'UNKNOWN';

export interface FactorBreakdown {
  name: string;
  score: number;
  impact: 'positive' | 'neutral' | 'negative';
  description: string;
  weight: number;
}

export interface IntelligenceResponseCard {
  type: 'FISHING' | 'SAFETY' | 'WEATHER' | 'NAVIGATION' | 'COMPARISON' | 'BRIEFING' | 'WHAT_CHANGED' | 'SPECIES' | 'ALERTS' | 'GENERAL';
  title: string;
  subtitle?: string;
  confidence: number;
  risk: 'LOW' | 'MODERATE' | 'HIGH';
  potential?: 'HIGH' | 'MODERATE' | 'LOW' | 'FAVORABLE';
  departureWindow?: string;
  avoidWindow?: string;
  verdictText?: string;
  targetZoneName?: string;
  targetSpecies?: string[];
  navigation?: {
    distanceNm: number;
    distanceKm: number;
    etaMinutes: number;
    fuelLiters: number;
    heading: string;
  };
  comparison?: {
    headers: [string, string, string];
    rows: Array<{ metric: string; zoneA: string; zoneB: string; winner?: 'A' | 'B' | 'neutral' }>;
    winnerZone?: string;
    verdict?: string;
  };
  briefingSections?: Array<{
    title: string;
    status: string;
    detail: string;
    icon?: string;
    level?: 'optimal' | 'moderate' | 'caution';
  }>;
  deltaChanges?: Array<{
    parameter: string;
    change: string;
    trend: 'positive' | 'neutral' | 'negative';
    baseline: string;
    current: string;
  }>;
}

export interface MultiSensorEvidenceItem {
  label: string;
  value: string;
  assessment: string;
  highlight?: boolean;
}

export interface AgentConsensusItem {
  agentId: AgentType;
  name: string;
  score: number;
  verdict?: string;
}

export interface QuickActionItem {
  id: string;
  label: string;
  tabId?: string;
  iconName?: string;
  actionType?: string;
  zoneId?: string;
  zoneIds?: [string, string];
}

export interface AIRecommendation {
  id: string;
  query: string;
  intent?: QueryIntent;
  activeAgents?: AgentType[];
  locationName: string;
  targetCoords?: [number, number];
  targetZoom?: number;
  overallVerdict: SafetyVerdict;
  confidenceScore: number;
  confidenceTier: ConfidenceTier;
  title?: string;
  summary: string;
  conversationalAnswer?: string;
  recommendationCard?: IntelligenceResponseCard;
  multiSensorEvidence?: MultiSensorEvidenceItem[];
  agentConsensusList?: AgentConsensusItem[];
  consensusLevel?: 'HIGH' | 'ALIGNED' | 'MODERATE' | 'CAUTION';
  quickActions?: QuickActionItem[];
  keyMetrics?: Array<{ label: string; value: string; status?: string; highlight?: boolean }>;
  reasoningPoints: string[];
  recommendedWindow: string;
  avoidWindow: string;
  dataStatus: DataStatus;
  dataSource: string;
  dataFreshness: string;
  agentOutputs: Record<AgentType, {
    title: string;
    findings: string[];
    score: number;
    metrics: Record<string, string | number>;
  }>;
  factorBreakdown: FactorBreakdown[];
  highlightedZoneIds: string[];
  suggestedAction: string;
  timestamp: string;
  isLiveAI?: boolean;
  aiEngineLabel?: string;
}

export interface OceanFloatPoint {
  id: string;
  name: string;
  wmoId: string;
  type: 'Argo Subsurface Float' | 'INCOIS Waverider Buoy' | 'NIOT OMNI Deep-Sea Buoy' | 'Surface Drifter Float';
  lat: number;
  lng: number;
  seaRegion: string;
  agency: 'INCOIS / Argo India' | 'NIOT / MoES' | 'NOAA / INCOIS GDP' | 'INCOIS Coastal Network';
  deploymentDate: string;
  lastUplink: string;
  status: 'Active' | 'Transmitting' | 'Profiling';
  depthProfileMeters?: number;
  measurements: {
    surfaceTempC: number;
    subsurfaceTempC_100m?: number;
    salinityPsu: number;
    significantWaveHeightM?: number;
    wavePeriodSec?: number;
    currentSpeedKnots?: number;
    currentDirectionDeg?: number;
    oxygenUmolKg?: number;
    pressureDbar?: number;
  };
  transmissionLink: string;
  description: string;
}

export interface MapLayerSettings {
  sst: boolean;
  chlorophyll: boolean;
  wind: boolean;
  waves: boolean;
  currents: boolean;
  rainfall?: boolean;
  fishingZones: boolean;
  marineAlerts?: boolean;
  alerts?: boolean;
  communityPulse?: boolean;
  bathymetry: boolean;
  eezBoundary?: boolean;
  vessels?: boolean;
  oceanFloats?: boolean;
}

export interface CommunityReport {
  id: string;
  fishermanName: string;
  vesselName: string;
  vesselType: 'Country Craft' | 'Motorized OBM' | 'Mechanized Trawler' | 'Deep Sea Vessel';
  port: string;
  lat: number;
  lng: number;
  timeAgo: string;
  seaState: 'Calm' | 'Moderate' | 'Choppy';
  reportedSpecies: string;
  catchRate: 'High' | 'Good' | 'Moderate' | 'Low';
  notes: string;
  verified: boolean;
}

export type VesselCategory = 'artisanal_frp' | 'mechanized_trawler' | 'longliner';

export interface VesselSpec {
  id: VesselCategory;
  name: string;
  shortName: string;
  description: string;
  defaultSpeedKnots: number;
  fuelBurnLitersPerHour: number;
  engineHp: string;
  crewCapacity: string;
}

export interface PlannedRoute {
  departureLocation: LocationPoint;
  destinationZone: FishingZone;
  vesselType: VesselCategory;
  vesselName: string;
  cruiseSpeedKnots: number;
  distanceNm: number;
  distanceKm: number;
  bearingDeg: number;
  bearingCompass: string;
  travelTimeHours: number;
  travelTimeFormatted: string;
  fuelConsumptionLiters: number;
  roundTripFuelLiters: number;
  recommendedDepartureWindow: string;
  weatherRiskSummary: string;
  weatherRiskLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  departureTime: string;
  arrivalEta: string;
  routeKey: string;
}

// ==========================================
// VOYAGE / MISSION MODE TYPES
// ==========================================
export type VoyageDecisionVerdict = 'GO' | 'GO_WITH_CAUTION' | 'DO_NOT_DEPART';

export interface VesselConfig {
  type: VesselType;
  defaultSpeed: number; // knots
  minSpeed: number;
  maxSpeed: number;
  fuelRatePerHour: number; // liters/hour
  maxSafeWaveHeight: number; // meters
  maxSafeWindSpeed: number; // km/h
  description: string;
  hullClass: string;
}

export type MissionStatus = 'IDLE' | 'CONFIRMING' | 'IN_TRANSIT' | 'PAUSED' | 'COMPLETED' | 'ABORTED';

export interface SafetyEvent {
  id: string;
  timestamp: string;
  timeFormatted: string;
  type: 'info' | 'caution' | 'warning' | 'abort' | 'success';
  title: string;
  description: string;
}

export interface VoyageMissionState {
  id: string;
  status: MissionStatus;
  route: PlottedVesselRoute;
  departureLocationName: string;
  departurePortName: string;
  destinationZoneName: string;
  destinationZoneCode: string;
  vesselType: VesselType;
  
  // Progress & Movement
  progressPct: number; // 0 to 100
  currentPosition: {
    lat: number;
    lng: number;
    offshoreDistanceNm: number;
  };
  distanceTotalNm: number;
  distanceTotalKm: number;
  distanceTraveledNm: number;
  distanceRemainingNm: number;
  
  // Speed, Heading, Time
  cruiseSpeedKnots: number;
  currentSpeedKnots: number;
  headingDeg: number;
  compassHeading: string;
  elapsedSeconds: number;
  totalEstimatedSeconds: number;
  startTimeFormatted: string;
  initialEta: string;
  currentEta: string;
  
  // Fuel
  totalPlannedFuelLiters: number;
  fuelBurnRatePerHour: number;
  fuelUsedLiters: number;
  fuelRemainingLiters: number;
  fuelSafetyReserveLiters: number;
  
  // Dynamic Environment along transect
  currentWaveHeight: number;
  currentWindSpeed: number;
  weatherRiskLevel: 'LOW' | 'MODERATE' | 'CAUTION' | 'HIGH';
  weatherRiskSummary: string;
  
  // Safety Decision Engine Output (GO → CAUTION → RETURN / ABORT)
  safetyStatus: 'GO' | 'CAUTION' | 'RETURN / ABORT';
  safetyStatusReason: string;
  initialSafetyVerdict: string;
  consensusScore: number;
  
  // Log & Simulation controls
  safetyEvents: SafetyEvent[];
  simulationSpeedMultiplier: number; // 1, 2, 5, 10
  isWeatherEventSimulated: boolean;
  completedAt?: string;
  abortedAt?: string;
  abortReason?: string;
}

// Re-export Smart Alert types
export * from './smartAlert';

