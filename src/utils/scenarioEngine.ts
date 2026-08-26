import { VesselType, FishingZone, MarineAlert, PlottedVesselRoute, LocationPoint } from '../types/marine';

export interface VesselThresholds {
  type: VesselType;
  maxSafeWaveHeight: number; // meters
  maxSafeWindSpeed: number; // km/h
  maxSafeWindGust: number; // km/h
  cruisingSpeed: number; // knots
  fuelBurnRate: number; // L/h
  description: string;
}

export const VESSEL_THRESHOLDS: Record<VesselType, VesselThresholds> = {
  'Artisanal FRP': {
    type: 'Artisanal FRP',
    maxSafeWaveHeight: 1.2,
    maxSafeWindSpeed: 28,
    maxSafeWindGust: 38,
    cruisingSpeed: 10,
    fuelBurnRate: 5,
    description: '28-32ft FRP craft with Outboard Motor. Day-trip coastal fishery.'
  },
  'Mechanized Trawler': {
    type: 'Mechanized Trawler',
    maxSafeWaveHeight: 2.2,
    maxSafeWindSpeed: 42,
    maxSafeWindGust: 55,
    cruisingSpeed: 7.5,
    fuelBurnRate: 20,
    description: '45-65ft Inboard Diesel displacement hull. Multi-day mechanized fishery.'
  },
  'Longliner': {
    type: 'Longliner',
    maxSafeWaveHeight: 2.8,
    maxSafeWindSpeed: 52,
    maxSafeWindGust: 68,
    cruisingSpeed: 12,
    fuelBurnRate: 28,
    description: '50-85ft Deep-draft pelagic vessel. Deep ocean tuna and pelagic longlining.'
  }
};

export interface ScenarioInputParams {
  waveHeight: number; // m
  windSpeed: number; // km/h
  windGust: number; // km/h
  sst: number; // °C
  chlorophyll: number; // mg/m³
  departureTime: string; // e.g. "05:30 AM"
  vesselType: VesselType;
  selectedZone: FishingZone;
}

export interface BaselineConditions {
  sst: number;
  waveHeight: number;
  windSpeed: number;
  windGust: number;
  currentSpeed: number;
  chlorophyll: number;
  marineRisk: 'LOW' | 'MODERATE' | 'HIGH';
  fishingPotential: number;
  vesselType: VesselType;
  selectedZone: FishingZone;
  departureTime: string;
}

export type VoyageDecisionVerdict = 'GO' | 'GO_WITH_CAUTION' | 'DO_NOT_DEPART';

export interface AgentImpact {
  id: 'ocean' | 'weather' | 'marine' | 'geospatial' | 'fishing' | 'safety' | 'reasoning';
  name: string;
  role: string;
  status: 'favorable' | 'caution' | 'critical';
  statusBadge: string;
  confidence: number;
  summary: string;
  iconName: string;
}

export interface DecisionContributingFactor {
  parameter: string;
  metric: string;
  statusText: string;
  isWarning: boolean;
  status: 'ok' | 'caution' | 'danger';
}

export interface ScenarioEvaluationResult {
  marineRisk: 'LOW' | 'MODERATE' | 'HIGH';
  marineRiskReason: string;
  fishingPotential: number; // 0-100%
  fishingPotentialAssessment: string;
  vesselSafety: {
    status: 'OPTIMAL' | 'WARNING' | 'CRITICAL';
    waveRatio: number; // wave / maxSafeWave
    windRatio: number; // wind / maxSafeWind
    summary: string;
  };
  recommendedFishingWindow: string;
  isDepartureWindowOptimal: boolean;
  routeSafety: {
    status: 'SAFE' | 'CAUTION' | 'HAZARDOUS';
    transitDifficulty: string;
    summary: string;
  };
  voyageDecision: {
    verdict: VoyageDecisionVerdict;
    verdictTitle: string;
    verdictBadge: string;
    primaryReason: string;
    actionAdvice: string;
    riskLevel: 'LOW' | 'MODERATE' | 'HIGH';
  };
  factors: {
    label: string;
    scenarioValue: string;
    baselineValue: string;
    status: 'optimal' | 'acceptable' | 'warning' | 'critical';
    delta: 'up' | 'down' | 'same';
    explanation: string;
    isChanged: boolean;
  }[];
  agentImpacts: AgentImpact[];
  contributingFactors: DecisionContributingFactor[];
}

/**
 * Deterministic Scenario Engine
 * Evaluates marine risk, fishing potential, vessel safety, 7-agent impact analysis,
 * and voyage decision without calling any external AI model or API.
 */
export function evaluateWhatIfScenario(
  scenario: ScenarioInputParams,
  baseline: BaselineConditions,
  activeAlerts: MarineAlert[] = []
): ScenarioEvaluationResult {
  const thresholds = VESSEL_THRESHOLDS[scenario.vesselType] || VESSEL_THRESHOLDS['Artisanal FRP'];
  const { waveHeight, windSpeed, windGust, sst, chlorophyll, departureTime, vesselType, selectedZone } = scenario;

  // 1. Vessel Threshold Ratios
  const waveRatio = waveHeight / thresholds.maxSafeWaveHeight;
  const windRatio = windSpeed / thresholds.maxSafeWindSpeed;
  const gustRatio = windGust / thresholds.maxSafeWindGust;

  // 2. Vessel Safety State
  let vesselSafetyStatus: 'OPTIMAL' | 'WARNING' | 'CRITICAL' = 'OPTIMAL';
  let vesselSafetySummary = `Conditions are within safe operating limits for ${vesselType}.`;

  if (waveRatio > 1.0 || windRatio > 1.0 || gustRatio > 1.0) {
    vesselSafetyStatus = 'CRITICAL';
    vesselSafetySummary = `CRITICAL LIMIT EXCEEDED: Simulated wave/wind values exceed ${vesselType} safety thresholds. High capsizing and swamping risk.`;
  } else if (waveRatio > 0.8 || windRatio > 0.75 || gustRatio > 0.8) {
    vesselSafetyStatus = 'WARNING';
    vesselSafetySummary = `CAUTION: Conditions approaching ${vesselType} maximum thresholds (${(waveRatio * 100).toFixed(0)}% wave capacity). High helm vigilance required.`;
  }

  // 3. Deterministic Marine Risk Rating
  let marineRisk: 'LOW' | 'MODERATE' | 'HIGH' = 'LOW';
  let marineRiskReason = 'Calm sea state with safe maneuvering margins.';

  if (waveHeight >= 2.5 || windSpeed >= 45 || windGust >= 60 || activeAlerts.some(a => a.severity === 'high')) {
    marineRisk = 'HIGH';
    marineRiskReason = 'Hazardous sea state: Rough swell and strong convective gusts active.';
  } else if (waveHeight >= 1.5 || windSpeed >= 28 || windGust >= 38 || activeAlerts.length > 0) {
    marineRisk = 'MODERATE';
    marineRiskReason = 'Moderate coastal chop and breezy conditions requiring experienced handling.';
  }

  // 4. Deterministic Fishing Potential Score (0–100%)
  let baseScore = selectedZone?.suitabilityScore ?? 85;

  // SST penalty/bonus
  let sstDelta = 0;
  if (sst >= 27.5 && sst <= 29.0) {
    sstDelta = +6;
  } else if (sst >= 26.5 && sst <= 30.0) {
    sstDelta = +2;
  } else if (sst > 31.0 || sst < 24.5) {
    sstDelta = -18;
  } else {
    sstDelta = -8;
  }

  // Chlorophyll bonus/penalty
  let chloroDelta = 0;
  if (chlorophyll >= 2.0) {
    chloroDelta = +10;
  } else if (chlorophyll >= 1.2) {
    chloroDelta = +5;
  } else if (chlorophyll < 0.6) {
    chloroDelta = -12;
  }

  // Wave/Wind rough water penalty
  let turbulencePenalty = 0;
  if (waveHeight > 2.2) {
    turbulencePenalty = -22;
  } else if (waveHeight > 1.4) {
    turbulencePenalty = -10;
  }
  if (windSpeed > 35) {
    turbulencePenalty -= 12;
  }

  let fishingPotential = Math.max(15, Math.min(99, Math.round(baseScore + sstDelta + chloroDelta + turbulencePenalty)));

  let fishingPotentialAssessment = 'High Catch Potential';
  if (fishingPotential >= 75) {
    fishingPotentialAssessment = 'Favorable Oceanographic Convergence';
  } else if (fishingPotential >= 50) {
    fishingPotentialAssessment = 'Moderate Catch Likelihood (Marginal Hydrodynamics)';
  } else {
    fishingPotentialAssessment = 'Low Catch Feasibility (Unfavorable Thermal/Swell Front)';
  }

  // 5. Evaluate Departure Time & Daylight Window
  const matchDep = departureTime.match(/(\d+):(\d+)\s*(AM|PM)?/i);
  let depHour = 5;
  if (matchDep) {
    depHour = parseInt(matchDep[1], 10);
    const meridiem = (matchDep[3] || '').toUpperCase();
    if (meridiem === 'PM' && depHour < 12) depHour += 12;
    if (meridiem === 'AM' && depHour === 12) depHour = 0;
  }
  const isDepartureWindowOptimal = depHour >= 4 && depHour <= 12;
  const recommendedFishingWindow = waveHeight > 2.2 || windSpeed > 35
    ? 'Postpone transit — await squall subsidence'
    : selectedZone?.recommendedWindow || '05:00 AM – 11:30 AM (Low Swell Transit)';

  // 6. Route Safety & Transit Assessment
  let routeSafetyStatus: 'SAFE' | 'CAUTION' | 'HAZARDOUS' = 'SAFE';
  let transitDifficulty = 'Direct Track Clear';
  let routeSummary = 'Smooth navigation track with favorable drift vectors.';

  if (waveRatio > 1.0 || windRatio > 1.0 || waveHeight >= 2.5) {
    routeSafetyStatus = 'HAZARDOUS';
    transitDifficulty = 'Severe Swell & Squall Risk';
    routeSummary = `Dangerous navigation along open transect for ${vesselType}. Extreme roll and spray.`;
  } else if (waveRatio > 0.8 || windRatio > 0.75 || waveHeight >= 1.4) {
    routeSafetyStatus = 'CAUTION';
    transitDifficulty = 'Moderate Coastal Chop';
    routeSummary = 'Manageable chop; reduce cruising speed by 15–20% to prevent hull slamming.';
  }

  // 7. Safety-Aware Voyage Decision
  let verdict: VoyageDecisionVerdict = 'GO';
  let verdictTitle = '🟢 GO — CONDITIONS FAVORABLE';
  let verdictBadge = 'CONDITIONS FAVORABLE';
  let primaryReason = `All simulated hydrodynamic and weather parameters remain within safe operational limits for ${vesselType}.`;
  let actionAdvice = 'Proceed with planned transit. Maintain standard navigation and VHF Channel 16 watch.';
  let decisionRisk: 'LOW' | 'MODERATE' | 'HIGH' = 'LOW';

  if (waveRatio > 1.0 || windRatio > 1.0 || gustRatio > 1.0 || waveHeight >= 2.8 || windSpeed >= 50) {
    verdict = 'DO_NOT_DEPART';
    verdictTitle = '🔴 DO NOT DEPART — UNSAFE CONDITIONS';
    verdictBadge = 'UNSAFE CONDITIONS';
    decisionRisk = 'HIGH';

    if (waveRatio > 1.0) {
      primaryReason = `Wave height (${waveHeight.toFixed(1)}m) exceeds the ${vesselType} safe operating threshold (${thresholds.maxSafeWaveHeight}m).`;
      actionAdvice = `Cancel or delay departure until wave height drops below ${thresholds.maxSafeWaveHeight}m. Consider upgrading to a larger mechanized vessel class.`;
    } else if (windRatio > 1.0) {
      primaryReason = `Wind speed (${windSpeed.toFixed(0)} km/h) exceeds the ${vesselType} safe maneuvering limit (${thresholds.maxSafeWindSpeed} km/h).`;
      actionAdvice = 'Harbor hold advisory in effect. Avoid offshore transit during active wind shear.';
    } else {
      primaryReason = `Severe oceanographic conditions with extreme swell and squall intensity.`;
      actionAdvice = 'All vessel departures suspended under current simulated storm profile.';
    }
  } else if (
    waveRatio > 0.8 || 
    windRatio > 0.75 || 
    gustRatio > 0.8 || 
    marineRisk === 'MODERATE' || 
    !isDepartureWindowOptimal ||
    fishingPotential < 45
  ) {
    verdict = 'GO_WITH_CAUTION';
    verdictTitle = '🟡 GO WITH CAUTION — MONITOR CONDITIONS';
    verdictBadge = 'MONITOR CONDITIONS';
    decisionRisk = 'MODERATE';

    if (waveRatio > 0.8) {
      primaryReason = `Wave height (${waveHeight.toFixed(1)}m) is near the ${vesselType} operational ceiling (${thresholds.maxSafeWaveHeight}m).`;
      actionAdvice = 'Mandatory lifejacket deployment and bilge watch. Restrict operations to morning daylight hours.';
    } else if (!isDepartureWindowOptimal) {
      primaryReason = `Simulated departure time (${departureTime}) falls outside the primary low-swell morning window.`;
      actionAdvice = 'Expect thermal sea breeze buildup. Plan return leg before afternoon squall cycle.';
    } else {
      primaryReason = `Moderate coastal swell and breezy conditions requiring heightened helm vigilance.`;
      actionAdvice = 'Maintain active radio watch on VHF Channel 16 and verify emergency distress beacon.';
    }
  }

  // 8. 7-AGENT IMPACT ANALYSIS
  // (Concise evidence summaries only - NO internal chain of thought)
  const agentImpacts: AgentImpact[] = [
    // 1. SAFETY AGENT
    {
      id: 'safety',
      name: 'Safety Agent',
      role: 'Vessel Stability & Hull Envelope Watch',
      status: verdict === 'DO_NOT_DEPART' ? 'critical' : verdict === 'GO_WITH_CAUTION' ? 'caution' : 'favorable',
      statusBadge: verdict === 'DO_NOT_DEPART' 
        ? 'Risk increased to CRITICAL' 
        : verdict === 'GO_WITH_CAUTION' 
          ? 'Risk elevated to MODERATE' 
          : 'Risk remains LOW',
      confidence: 94,
      summary: verdict === 'DO_NOT_DEPART'
        ? `Operating limits exceeded for ${vesselType}. Harbor hold mandatory.`
        : verdict === 'GO_WITH_CAUTION'
          ? `Elevated risk level for ${vesselType}. Enhanced safety watch advised.`
          : `All parameters within standard DG Shipping safety envelope.`,
      iconName: 'ShieldCheck'
    },
    // 2. WEATHER AGENT
    {
      id: 'weather',
      name: 'Weather Agent',
      role: 'Atmospheric Wind & Squall Monitor',
      status: windRatio > 1.0 || gustRatio > 1.0 ? 'critical' : windRatio > 0.75 || gustRatio > 0.8 ? 'caution' : 'favorable',
      statusBadge: windRatio > 1.0 
        ? 'Wind exceeds safe limit' 
        : (windRatio > 0.75 || gustRatio > 0.8) 
          ? 'Wind approaching caution threshold' 
          : 'Wind vector favorable',
      confidence: 91,
      summary: windRatio > 1.0
        ? `Simulated sustained winds (${windSpeed.toFixed(0)} km/h) exceed ${thresholds.maxSafeWindSpeed} km/h limit.`
        : (windRatio > 0.75 || gustRatio > 0.8)
          ? `Wind (${windSpeed.toFixed(0)} km/h) approaching ${vesselType} limit (${thresholds.maxSafeWindSpeed} km/h).`
          : `Stable atmospheric boundary layer with manageable breeze (${windSpeed.toFixed(0)} km/h).`,
      iconName: 'Wind'
    },
    // 3. MARINE AGENT
    {
      id: 'marine',
      name: 'Marine Agent',
      role: 'Hydrodynamic Wave & Swell Watch',
      status: waveRatio > 1.0 ? 'critical' : waveRatio > 0.8 ? 'caution' : 'favorable',
      statusBadge: waveRatio > 1.0 
        ? 'Wave height exceeds vessel envelope' 
        : waveRatio > 0.8 
          ? 'Wave height near safe ceiling' 
          : 'Wave height within safe limits',
      confidence: 96,
      summary: waveRatio > 1.0
        ? `Wave height (${waveHeight.toFixed(1)}m) exceeds ${vesselType} limit (${thresholds.maxSafeWaveHeight}m). Heavy slamming risk.`
        : waveRatio > 0.8
          ? `Wave height (${waveHeight.toFixed(1)}m) at ${(waveRatio * 100).toFixed(0)}% of ${vesselType} capacity.`
          : `Low sea surface chop (${waveHeight.toFixed(1)}m) comfortably inside envelope.`,
      iconName: 'Waves'
    },
    // 4. FISHING AGENT
    {
      id: 'fishing',
      name: 'Fishing Agent',
      role: 'Biomass Aggregation & Catch Forecaster',
      status: fishingPotential >= 75 ? 'favorable' : fishingPotential >= 50 ? 'caution' : 'critical',
      statusBadge: fishingPotential >= 75 
        ? 'High fishing potential' 
        : fishingPotential >= 50 
          ? 'Fishing potential moderate' 
          : 'Fishing potential reduced',
      confidence: 87,
      summary: fishingPotential >= 75
        ? `High catch probability (${fishingPotential}%) backed by nutrient plumes and thermal gradient.`
        : fishingPotential >= 50
          ? `Moderate catch yield (${fishingPotential}%). Marginal school concentration.`
          : `Fishing potential reduced to ${fishingPotential}% due to sea turbulence dispersing baitfish.`,
      iconName: 'Fish'
    },
    // 5. OCEAN AGENT
    {
      id: 'ocean',
      name: 'Ocean Agent',
      role: 'Thermal Gradient & Upwelling Analyzer',
      status: (sst >= 27.0 && sst <= 29.5) ? 'favorable' : (sst > 31.0 || sst < 25.0) ? 'critical' : 'caution',
      statusBadge: (sst >= 27.0 && sst <= 29.5) 
        ? 'SST remains favorable' 
        : 'Thermal boundary altered',
      confidence: 89,
      summary: (sst >= 27.0 && sst <= 29.5)
        ? `Simulated SST (${sst.toFixed(1)}°C) in optimal range for pelagic species.`
        : `SST (${sst.toFixed(1)}°C) deviates from prime aggregation band (${chlorophyll.toFixed(2)} mg/m³ chl-a).`,
      iconName: 'Thermometer'
    },
    // 6. GEOSPATIAL AGENT
    {
      id: 'geospatial',
      name: 'Geospatial Agent',
      role: 'Corridor & Transit Route Feasibility',
      status: routeSafetyStatus === 'HAZARDOUS' ? 'critical' : routeSafetyStatus === 'CAUTION' ? 'caution' : 'favorable',
      statusBadge: routeSafetyStatus === 'HAZARDOUS' 
        ? 'Transit corridor hazardous' 
        : routeSafetyStatus === 'CAUTION' 
          ? 'Route manageable with caution' 
          : 'Route remains feasible',
      confidence: 92,
      summary: routeSafetyStatus === 'HAZARDOUS'
        ? `Navigation track to ${selectedZone?.name || 'PFZ'} compromised by severe wave-current interaction.`
        : routeSafetyStatus === 'CAUTION'
          ? `Route feasible with 20% speed reduction for ${vesselType}.`
          : `Direct track clear of hazards; drift vectors aligned with course.`,
      iconName: 'Compass'
    },
    // 7. REASONING AGENT
    {
      id: 'reasoning',
      name: 'Reasoning Agent',
      role: 'Multi-Agent Consensus & Master Arbiter',
      status: verdict === 'DO_NOT_DEPART' ? 'critical' : verdict === 'GO_WITH_CAUTION' ? 'caution' : 'favorable',
      statusBadge: `Overall decision: ${verdictTitle.split('—')[0].trim()}`,
      confidence: 95,
      summary: verdict === 'DO_NOT_DEPART'
        ? `Multi-agent consensus: DO NOT DEPART. Vessel stability envelope breached.`
        : verdict === 'GO_WITH_CAUTION'
          ? `Multi-agent consensus: GO WITH CAUTION. Marginal envelope requiring vigilance.`
          : `Multi-agent consensus: GO. Favorable conditions across all 6 domain agents.`,
      iconName: 'BrainCircuit'
    }
  ];

  // 9. WHY THIS DECISION? (Major contributing factors)
  const contributingFactors: DecisionContributingFactor[] = [
    {
      parameter: 'Wave Height',
      metric: `${waveHeight.toFixed(1)} m / ${thresholds.maxSafeWaveHeight} m vessel limit`,
      statusText: waveRatio > 1.0 ? '⚠ Exceeds threshold' : waveRatio > 0.8 ? '⚠ Approaching threshold' : '✓ Safe envelope',
      isWarning: waveRatio > 0.8,
      status: waveRatio > 1.0 ? 'danger' : waveRatio > 0.8 ? 'caution' : 'ok'
    },
    {
      parameter: 'Wind',
      metric: `${windSpeed.toFixed(0)} km/h (Limit: ${thresholds.maxSafeWindSpeed} km/h)`,
      statusText: windRatio > 1.0 ? '⚠ Exceeds threshold' : windRatio > 0.75 ? '⚠ Approaching caution threshold' : '✓ Light to moderate',
      isWarning: windRatio > 0.75,
      status: windRatio > 1.0 ? 'danger' : windRatio > 0.75 ? 'caution' : 'ok'
    },
    {
      parameter: 'Marine Alert',
      metric: activeAlerts.length > 0 ? activeAlerts[0].title : 'None Active',
      statusText: activeAlerts.length > 0 ? '⚠ Active advisory' : '✓ No severe alert',
      isWarning: activeAlerts.length > 0,
      status: activeAlerts.length > 0 ? 'caution' : 'ok'
    },
    {
      parameter: 'Fishing Window',
      metric: isDepartureWindowOptimal ? '05:00–11:30' : `${departureTime} (Outside primary)`,
      statusText: isDepartureWindowOptimal ? '✓ Suitable' : '⚠ Sub-optimal departure window',
      isWarning: !isDepartureWindowOptimal,
      status: isDepartureWindowOptimal ? 'ok' : 'caution'
    },
    {
      parameter: 'SST / Front',
      metric: `${sst.toFixed(1)} °C`,
      statusText: (sst >= 27.0 && sst <= 29.5) ? '✓ Favorable temperature band' : '⚠ Sub-optimal thermal band',
      isWarning: sst > 31.0 || sst < 25.0,
      status: (sst >= 27.0 && sst <= 29.5) ? 'ok' : (sst > 31.0 || sst < 25.0) ? 'danger' : 'caution'
    },
    {
      parameter: 'Chlorophyll-a',
      metric: `${chlorophyll.toFixed(2)} mg/m³`,
      statusText: chlorophyll >= 1.8 ? '✓ High plankton convergence' : chlorophyll >= 1.0 ? '✓ Moderate productivity' : '⚠ Low biological density',
      isWarning: chlorophyll < 1.0,
      status: chlorophyll >= 1.8 ? 'ok' : chlorophyll >= 1.0 ? 'ok' : 'caution'
    }
  ];

  // 10. Breakdown Factors for Side-by-Side Comparison
  const factors = [
    {
      label: 'Wave Height',
      scenarioValue: `${waveHeight.toFixed(1)} m`,
      baselineValue: `${baseline.waveHeight.toFixed(1)} m`,
      status: waveRatio > 1.0 ? 'critical' as const : waveRatio > 0.8 ? 'warning' as const : 'optimal' as const,
      delta: waveHeight > baseline.waveHeight ? 'up' as const : waveHeight < baseline.waveHeight ? 'down' as const : 'same' as const,
      explanation: waveRatio > 1.0 
        ? `Exceeds ${vesselType} limit (${thresholds.maxSafeWaveHeight}m)` 
        : `Within ${vesselType} safe envelope (${thresholds.maxSafeWaveHeight}m)`,
      isChanged: Math.abs(waveHeight - baseline.waveHeight) >= 0.05
    },
    {
      label: 'Wind Speed',
      scenarioValue: `${windSpeed.toFixed(0)} km/h`,
      baselineValue: `${baseline.windSpeed.toFixed(0)} km/h`,
      status: windRatio > 1.0 ? 'critical' as const : windRatio > 0.75 ? 'warning' as const : 'acceptable' as const,
      delta: windSpeed > baseline.windSpeed ? 'up' as const : windSpeed < baseline.windSpeed ? 'down' as const : 'same' as const,
      explanation: windRatio > 1.0 
        ? `Exceeds ${vesselType} limit (${thresholds.maxSafeWindSpeed} km/h)` 
        : `Acceptable vector for ${vesselType}`,
      isChanged: Math.abs(windSpeed - baseline.windSpeed) >= 1
    },
    {
      label: 'Wind Gust',
      scenarioValue: `${windGust.toFixed(0)} km/h`,
      baselineValue: `${baseline.windGust.toFixed(0)} km/h`,
      status: gustRatio > 1.0 ? 'critical' as const : gustRatio > 0.8 ? 'warning' as const : 'optimal' as const,
      delta: windGust > baseline.windGust ? 'up' as const : windGust < baseline.windGust ? 'down' as const : 'same' as const,
      explanation: gustRatio > 1.0 
        ? `Gust hazard exceeds limit (${thresholds.maxSafeWindGust} km/h)` 
        : `Normal peak gusts for ${thresholds.description.split('.')[0]}`,
      isChanged: Math.abs(windGust - baseline.windGust) >= 1
    },
    {
      label: 'Sea Surface Temp (SST)',
      scenarioValue: `${sst.toFixed(1)} °C`,
      baselineValue: `${baseline.sst.toFixed(1)} °C`,
      status: (sst >= 27.0 && sst <= 29.5) ? 'optimal' as const : (sst > 31.0 || sst < 25.0) ? 'warning' as const : 'acceptable' as const,
      delta: sst > baseline.sst ? 'up' as const : sst < baseline.sst ? 'down' as const : 'same' as const,
      explanation: (sst >= 27.0 && sst <= 29.5) 
        ? 'Optimal pelagic fish foraging temperature band' 
        : 'Marginal temperature front for target species',
      isChanged: Math.abs(sst - baseline.sst) >= 0.1
    },
    {
      label: 'Chlorophyll-a',
      scenarioValue: `${chlorophyll.toFixed(2)} mg/m³`,
      baselineValue: `${baseline.chlorophyll.toFixed(2)} mg/m³`,
      status: chlorophyll >= 1.8 ? 'optimal' as const : chlorophyll >= 1.0 ? 'acceptable' as const : 'warning' as const,
      delta: chlorophyll > baseline.chlorophyll ? 'up' as const : chlorophyll < baseline.chlorophyll ? 'down' as const : 'same' as const,
      explanation: chlorophyll >= 1.8 
        ? 'High plankton density supporting baitfish aggregations' 
        : 'Low to moderate biological productivity',
      isChanged: Math.abs(chlorophyll - baseline.chlorophyll) >= 0.05
    },
    {
      label: 'Marine Risk',
      scenarioValue: marineRisk,
      baselineValue: baseline.marineRisk,
      status: marineRisk === 'HIGH' ? 'critical' as const : marineRisk === 'MODERATE' ? 'warning' as const : 'optimal' as const,
      delta: (marineRisk === 'HIGH' && baseline.marineRisk !== 'HIGH') || (marineRisk === 'MODERATE' && baseline.marineRisk === 'LOW') 
        ? 'up' as const 
        : (marineRisk === 'LOW' && baseline.marineRisk !== 'LOW') 
          ? 'down' as const 
          : 'same' as const,
      explanation: marineRiskReason,
      isChanged: marineRisk !== baseline.marineRisk
    },
    {
      label: 'Fishing Potential',
      scenarioValue: `${fishingPotential}%`,
      baselineValue: `${baseline.fishingPotential}%`,
      status: fishingPotential >= 75 ? 'optimal' as const : fishingPotential >= 50 ? 'acceptable' as const : 'warning' as const,
      delta: fishingPotential > baseline.fishingPotential ? 'up' as const : fishingPotential < baseline.fishingPotential ? 'down' as const : 'same' as const,
      explanation: fishingPotentialAssessment,
      isChanged: Math.abs(fishingPotential - baseline.fishingPotential) >= 2
    },
    {
      label: 'Vessel Safe Wave Limit',
      scenarioValue: `${thresholds.maxSafeWaveHeight} m`,
      baselineValue: `${(VESSEL_THRESHOLDS[baseline.vesselType] || VESSEL_THRESHOLDS['Artisanal FRP']).maxSafeWaveHeight} m`,
      status: waveRatio > 1.0 ? 'critical' as const : waveRatio > 0.8 ? 'warning' as const : 'optimal' as const,
      delta: thresholds.maxSafeWaveHeight > (VESSEL_THRESHOLDS[baseline.vesselType] || VESSEL_THRESHOLDS['Artisanal FRP']).maxSafeWaveHeight ? 'up' as const : thresholds.maxSafeWaveHeight < (VESSEL_THRESHOLDS[baseline.vesselType] || VESSEL_THRESHOLDS['Artisanal FRP']).maxSafeWaveHeight ? 'down' as const : 'same' as const,
      explanation: `${vesselType} hull threshold: ${thresholds.maxSafeWaveHeight}m maximum wave limit`,
      isChanged: vesselType !== baseline.vesselType
    }
  ];

  return {
    marineRisk,
    marineRiskReason,
    fishingPotential,
    fishingPotentialAssessment,
    vesselSafety: {
      status: vesselSafetyStatus,
      waveRatio,
      windRatio,
      summary: vesselSafetySummary
    },
    recommendedFishingWindow,
    isDepartureWindowOptimal,
    routeSafety: {
      status: routeSafetyStatus,
      transitDifficulty,
      summary: routeSummary
    },
    voyageDecision: {
      verdict,
      verdictTitle,
      verdictBadge,
      primaryReason,
      actionAdvice,
      riskLevel: decisionRisk
    },
    factors,
    agentImpacts,
    contributingFactors
  };
}

/**
 * Creates a PlottedVesselRoute object representing the scenario transit
 * for direct visualization on the existing ORCA map and route planner.
 */
export function createScenarioPlottedRoute(
  scenario: ScenarioInputParams,
  departurePoint: LocationPoint,
  evaluation: ScenarioEvaluationResult
): PlottedVesselRoute {
  const destZone = scenario.selectedZone;
  const depLat = departurePoint.lat;
  const depLng = departurePoint.lng;
  const dstLat = destZone.lat;
  const dstLng = destZone.lng;

  // Approximate Haversine distance
  const R_km = 6371;
  const dLat = (dstLat - depLat) * (Math.PI / 180);
  const dLon = (dstLng - depLng) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(depLat * (Math.PI / 180)) * Math.cos(dstLat * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const km = R_km * c;
  const nm = Number((km * 0.539957).toFixed(1));

  // Compass Bearing
  const y = Math.sin(dLon) * Math.cos(dstLat * (Math.PI / 180));
  const x = Math.cos(depLat * (Math.PI / 180)) * Math.sin(dstLat * (Math.PI / 180)) -
            Math.sin(depLat * (Math.PI / 180)) * Math.cos(dstLat * (Math.PI / 180)) * Math.cos(dLon);
  let brng = (Math.atan2(y, x) * 180) / Math.PI;
  brng = Math.round((brng + 360) % 360);

  const speedKnots = VESSEL_THRESHOLDS[scenario.vesselType].cruisingSpeed;
  const transitHours = nm / speedKnots;
  const hours = Math.floor(transitHours);
  const minutes = Math.round((transitHours - hours) * 60);

  const matchDep = scenario.departureTime.match(/(\d+):(\d+)\s*(AM|PM)?/i);
  let depH = 5;
  let depM = 30;
  if (matchDep) {
    depH = parseInt(matchDep[1], 10);
    depM = parseInt(matchDep[2], 10);
    const meridiem = (matchDep[3] || '').toUpperCase();
    if (meridiem === 'PM' && depH < 12) depH += 12;
    if (meridiem === 'AM' && depH === 12) depH = 0;
  }

  const arrivalTotalMinutes = depH * 60 + depM + Math.round(transitHours * 60);
  const arrH24 = Math.floor((arrivalTotalMinutes / 60) % 24);
  const arrM = arrivalTotalMinutes % 60;
  const arrMeridiem = arrH24 >= 12 ? 'PM' : 'AM';
  const arrH12 = arrH24 % 12 === 0 ? 12 : arrH24 % 12;
  const arrivalEta = `${arrH12.toString().padStart(2, '0')}:${arrM.toString().padStart(2, '0')} ${arrMeridiem}`;

  const fuelEstimateLiters = Number((transitHours * 2 * VESSEL_THRESHOLDS[scenario.vesselType].fuelBurnRate).toFixed(1));

  return {
    departurePort: {
      name: departurePoint.name,
      lat: depLat,
      lng: depLng,
      locationId: departurePoint.id
    },
    destinationZone: destZone,
    vesselType: scenario.vesselType,
    cruiseSpeedKnots: speedKnots,
    distanceNm: nm,
    distanceKm: Number(km.toFixed(1)),
    bearingDeg: brng,
    estimatedTransitTimeHours: Number(transitHours.toFixed(2)),
    estimatedTransitTimeFormatted: `${hours}h ${minutes}m`,
    fuelConsumptionLiters: fuelEstimateLiters,
    fuelRatePerHour: VESSEL_THRESHOLDS[scenario.vesselType].fuelBurnRate,
    fuelSafetyReserveLiters: Number((fuelEstimateLiters * 0.25).toFixed(1)),
    recommendedDepartureWindow: evaluation.recommendedFishingWindow,
    weatherRisk: {
      level: evaluation.voyageDecision.verdict === 'DO_NOT_DEPART' ? 'HIGH' : evaluation.voyageDecision.verdict === 'GO_WITH_CAUTION' ? 'CAUTION' : 'LOW',
      summary: evaluation.voyageDecision.primaryReason,
      waveStatus: `${scenario.waveHeight.toFixed(1)}m waves (${scenario.waveHeight > VESSEL_THRESHOLDS[scenario.vesselType].maxSafeWaveHeight ? 'Exceeds limit' : 'Safe'})`,
      windStatus: `${scenario.windSpeed.toFixed(0)} km/h wind`,
      vesselWarning: evaluation.vesselSafety.summary
    },
    departureTime: scenario.departureTime,
    arrivalEta,
    isActive: true
  };
}
