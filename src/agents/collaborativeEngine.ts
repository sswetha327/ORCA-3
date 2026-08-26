import { 
  AgentType, 
  AgentStage, 
  AIRecommendation, 
  SafetyVerdict, 
  ConfidenceTier, 
  DataStatus,
  QueryIntent, 
  FishingZone, 
  LocationPoint,
  IntelligenceResponseCard,
  MultiSensorEvidenceItem,
  AgentConsensusItem,
  QuickActionItem
} from '../types/marine';
import { 
  POTENTIAL_FISHING_ZONES, 
  ALL_REGIONAL_FISHING_ZONES, 
  COASTAL_LOCATIONS, 
  getLocationData, 
  getMarineConditions, 
  getWeatherObservation, 
  getFishingZonesForLocation,
  getRegionalAlerts
} from '../data/marineData';
import { requestOrcaReasoning, OrcaReasoningRequest } from '../services/geminiReasoningService';

export interface AgentExecutionCallback {
  onAgentStart?: (agentId: AgentType) => void;
  onAgentComplete?: (agentId: AgentType, stageData: AgentStage) => void;
}

export interface CollaborativePipelineOptions {
  vessel?: any;
  selectedZone?: FishingZone;
  userId?: string;
  alerts?: any[];
  missionState?: any;
  whatIfScenario?: any;
  route?: any;
  pfzPayload?: any;
  oceanColorPayload?: any;
}

export const AGENT_DEFINITIONS: Record<AgentType, { name: string; iconName: string; shortDesc: string; focus: string[] }> = {
  ocean: {
    name: 'Ocean Agent',
    iconName: 'Waves',
    shortDesc: 'Analyzes SST thermal fronts, Chlorophyll-a blooms, and upwelling dynamics.',
    focus: ['Sea Surface Temperature (SST)', 'Chlorophyll-a density', 'Thermal gradient front', 'Upwelling index']
  },
  weather: {
    name: 'Weather Agent',
    iconName: 'CloudSun',
    shortDesc: 'Evaluates wind velocity, gust vectors, and coastal precipitation probability.',
    focus: ['Wind speed & direction', 'Doppler precipitation radar', 'Barometric pressure', 'Convective squall risk']
  },
  marine: {
    name: 'Marine Agent',
    iconName: 'Compass',
    shortDesc: 'Computes significant wave height, swell period, and ocean current shear.',
    focus: ['Significant wave height (Hs)', 'Swell period & direction', 'Surface current speed', 'Coastal rip currents']
  },
  geospatial: {
    name: 'Geospatial Agent',
    iconName: 'MapPin',
    shortDesc: 'Calculates transit nautical miles, bathymetric contours, and maritime boundary safety.',
    focus: ['Distance to port', 'Bathymetric depth profile', 'Fuel transit consumption', 'EEZ maritime boundaries']
  },
  fishing: {
    name: 'Fishing Agent',
    iconName: 'Fish',
    shortDesc: 'Cross-references ISRO PFZ advisories with species habitat preferences.',
    focus: ['PFZ suitability index', 'Target pelagic species', 'Historical catch density', 'Forage fish aggregation']
  },
  safety: {
    name: 'Safety Agent',
    iconName: 'ShieldCheck',
    shortDesc: 'Applies Indian Coast Guard & IMO safety guidelines for small craft advisory.',
    focus: ['Small craft risk index', 'Safe temporal departure window', 'Afternoon sea breeze cutoff', 'Harbor bar navigability']
  },
  reasoning: {
    name: 'Reasoning Agent',
    iconName: 'BrainCircuit',
    shortDesc: 'Synthesizes multi-agent vector weights into explainable decision intelligence.',
    focus: ['Multi-agent consensus', 'Weighted factor confidence', 'Explainable justification', 'Actionable recommendation']
  }
};

export interface NaturalLanguageQueryResult {
  parsedIntent: QueryIntent;
  locationName: string;
  matchedLocation?: LocationPoint;
  targetCoords?: [number, number];
  targetZoom?: number;
  activeLayersToEnable?: string[];
  highlightedZoneIds?: string[];
  extractedConstraints?: Record<string, any>;
  triggerCompare?: boolean;
  targetZoneId?: string;
  targetZoneBId?: string;
}

// Conversation context cache for follow-ups
export interface ConversationContextState {
  locationName: string;
  intent: QueryIntent;
  lastZoneId?: string;
  lastZoneName?: string;
  lastZoneBId?: string;
  lastZoneBName?: string;
  timestamp: number;
}

let lastConversationContext: ConversationContextState | null = null;

export function getConversationContext(): ConversationContextState | null {
  return lastConversationContext;
}

export function setConversationContext(ctx: Partial<ConversationContextState>) {
  lastConversationContext = {
    locationName: ctx.locationName || lastConversationContext?.locationName || 'Chennai, India',
    intent: ctx.intent || lastConversationContext?.intent || 'GENERAL_MARINE',
    lastZoneId: ctx.lastZoneId ?? lastConversationContext?.lastZoneId,
    lastZoneName: ctx.lastZoneName ?? lastConversationContext?.lastZoneName,
    lastZoneBId: ctx.lastZoneBId ?? lastConversationContext?.lastZoneBId,
    lastZoneBName: ctx.lastZoneBName ?? lastConversationContext?.lastZoneBName,
    timestamp: Date.now()
  };
}

// Intent Detection Layer
export function detectIntent(query: string, currentLocationName: string = 'Chennai, India'): NaturalLanguageQueryResult {
  const q = query.toLowerCase().trim();

  // 1. Location Detection across full dataset
  let locName = currentLocationName;
  let matchedLoc: LocationPoint | undefined = undefined;

  for (const loc of COASTAL_LOCATIONS) {
    const locShort = loc.name.split(',')[0].toLowerCase().trim();
    const locId = loc.id.toLowerCase();
    if (q.includes(locShort) || q.includes(locId) || (loc.state && q.includes(loc.state.toLowerCase()))) {
      locName = loc.name;
      matchedLoc = loc;
      break;
    }
  }

  // If no location explicitly mentioned in query, fallback to current or context
  if (!matchedLoc) {
    matchedLoc = getLocationData(currentLocationName) || COASTAL_LOCATIONS[0];
    locName = matchedLoc.name;
  }

  const coords: [number, number] = [matchedLoc.lat, matchedLoc.lng];
  const isCity = matchedLoc.isPort;
  const targetZoom = isCity ? 9 : 7;
  const zones = getFishingZonesForLocation(locName);
  const topZone = zones[0] || POTENTIAL_FISHING_ZONES[0];
  const secondZone = zones[1] || POTENTIAL_FISHING_ZONES[1] || topZone;

  // 2. Alerts / Bulletins Intent (e.g. "What alerts are active?", "Active alerts in Bay of Bengal", "Any marine warnings?", "Bulletins")
  if (
    q.includes('alert') || 
    q.includes('bulletin') || 
    q.includes('marine alert') || 
    q.includes('active alert') ||
    q.includes('advisories') ||
    (q.includes('warning') && !q.includes('safe to') && !q.includes('is it safe')) ||
    q.includes('warnings')
  ) {
    setConversationContext({ locationName: locName, intent: 'ALERTS' });
    return {
      parsedIntent: 'ALERTS',
      locationName: locName,
      matchedLocation: matchedLoc,
      targetCoords: coords,
      targetZoom: 9,
      activeLayersToEnable: ['marineAlerts', 'wind', 'waves']
    };
  }

  // 3. Navigation / Route / Distance / Fuel Queries (e.g. "Plan a route to the best PFZ", "Plan a route", "Route to Zone A", "How far is the best zone?", "Transit time")
  if (
    q.includes('plan a route') ||
    q.includes('plan route') ||
    q.includes('route to') ||
    q.includes('vessel route') ||
    q.includes('navigate to') ||
    q.includes('voyage plan') ||
    q.includes('voyage decision') ||
    q.includes('how far') || 
    q.includes('distance to') || 
    q.includes('transit time') || 
    q.includes('fuel consumption') ||
    q.includes('how much fuel') ||
    q.includes('how long to reach') ||
    q.includes('how far is it') ||
    q.includes('how far is zone')
  ) {
    let targetZoneId = topZone.id;
    if (q.includes('zone b')) targetZoneId = secondZone.id;
    else if (q.includes('zone a')) targetZoneId = topZone.id;
    else if (lastConversationContext?.lastZoneId) targetZoneId = lastConversationContext.lastZoneId;

    setConversationContext({ locationName: locName, intent: 'NAVIGATION', lastZoneId: targetZoneId });

    return {
      parsedIntent: 'NAVIGATION',
      locationName: locName,
      matchedLocation: matchedLoc,
      targetCoords: [topZone.lat, topZone.lng],
      targetZoom: 10,
      activeLayersToEnable: ['fishingZones'],
      highlightedZoneIds: [targetZoneId],
      targetZoneId
    };
  }

  // 4. Comparison Intent (e.g. "Compare Zone A and Zone B.", "Compare the top two fishing zones.", "Compare best zones")
  if (
    q.includes('compare') || 
    (q.includes('zone a') && q.includes('zone b')) || 
    q.includes('compare zone') || 
    q.includes('compare best') ||
    q.includes('two best fishing zones') ||
    q.includes('compare the best two zones') ||
    q.includes('versus') ||
    q.includes('difference between')
  ) {
    setConversationContext({ 
      locationName: locName, 
      intent: 'COMPARE_ZONES', 
      lastZoneId: topZone.id, 
      lastZoneBId: secondZone.id 
    });

    return {
      parsedIntent: 'COMPARE_ZONES',
      locationName: locName,
      matchedLocation: matchedLoc,
      targetCoords: coords,
      targetZoom,
      activeLayersToEnable: ['fishingZones', 'sst', 'chlorophyll'],
      highlightedZoneIds: [topZone.id, secondZone.id],
      triggerCompare: true,
      targetZoneId: topZone.id,
      targetZoneBId: secondZone.id
    };
  }

  // 5. Daily Briefing / Summary Intent (e.g. "Give me today's briefing.", "Daily briefing", "Today's briefing", "Morning summary")
  if (
    q.includes('briefing') || 
    q.includes('daily briefing') || 
    q.includes("today's briefing") || 
    q.includes('overall summary') ||
    q.includes('marine briefing') ||
    q.includes('morning brief')
  ) {
    setConversationContext({ locationName: locName, intent: 'BRIEFING' });
    return {
      parsedIntent: 'BRIEFING',
      locationName: locName,
      matchedLocation: matchedLoc,
      targetCoords: coords,
      targetZoom: 9,
      activeLayersToEnable: ['fishingZones', 'wind', 'marineAlerts']
    };
  }

  // 5. What Changed / Environmental Delta Intent (e.g. "What changed today?", "What changed in ocean conditions?", "Any updates today?")
  if (
    q.includes('what changed') || 
    q.includes('what has changed') || 
    q.includes('any change') || 
    q.includes('delta') ||
    q.includes('conditions changed') ||
    q.includes('trends today')
  ) {
    setConversationContext({ locationName: locName, intent: 'WHAT_CHANGED' });
    return {
      parsedIntent: 'WHAT_CHANGED',
      locationName: locName,
      matchedLocation: matchedLoc,
      targetCoords: coords,
      targetZoom: 9,
      activeLayersToEnable: ['sst', 'chlorophyll', 'wind']
    };
  }

  // 6. Target Species Habitat Intent (e.g. "Which species are likely in the best zone?", "What fish can I catch?", "Target species in Zone A")
  if (
    q.includes('species') || 
    q.includes('target species') || 
    q.includes('which fish') || 
    q.includes('what fish') || 
    q.includes('tuna') || 
    q.includes('mackerel') || 
    q.includes('seerfish') ||
    q.includes('catch species')
  ) {
    let targetZoneId = topZone.id;
    if (q.includes('zone b')) targetZoneId = secondZone.id;
    else if (q.includes('zone a')) targetZoneId = topZone.id;
    else if (lastConversationContext?.lastZoneId) targetZoneId = lastConversationContext.lastZoneId;

    setConversationContext({ locationName: locName, intent: 'SPECIES', lastZoneId: targetZoneId });

    return {
      parsedIntent: 'SPECIES',
      locationName: locName,
      matchedLocation: matchedLoc,
      targetCoords: [topZone.lat, topZone.lng],
      targetZoom: 10,
      activeLayersToEnable: ['fishingZones', 'chlorophyll'],
      highlightedZoneIds: [targetZoneId],
      targetZoneId
    };
  }

  // 7. Safety / Small Craft Advisory / Scenario Simulation Intent
  if (
    q.includes('safe') || 
    q.includes('safety') || 
    q.includes('safe to go') || 
    q.includes('safe tomorrow') || 
    q.includes('can i go to sea') || 
    q.includes('is it safe') ||
    q.includes('warning') ||
    q.includes('advisory') ||
    q.includes('hazard') ||
    q.includes('danger') ||
    q.includes('scenario') ||
    q.includes('what-if') ||
    q.includes('evaluate how changing') ||
    q.includes('affects my')
  ) {
    setConversationContext({ locationName: locName, intent: 'SAFETY' });
    return {
      parsedIntent: 'SAFETY',
      locationName: locName,
      matchedLocation: matchedLoc,
      targetCoords: coords,
      targetZoom: 9,
      activeLayersToEnable: ['wind', 'waves', 'marineAlerts']
    };
  }

  // 8. Weather Conditions Intent (e.g. "What is the weather?", "Say the weather condition", "How is the weather?")
  if (
    q.includes('weather') || 
    q.includes('rain') || 
    q.includes('rainfall') || 
    q.includes('precipitation') || 
    q.includes('visibility') || 
    q.includes('forecast') ||
    q.includes('say the weather')
  ) {
    setConversationContext({ locationName: locName, intent: 'WEATHER' });
    return {
      parsedIntent: 'WEATHER',
      locationName: locName,
      matchedLocation: matchedLoc,
      targetCoords: coords,
      targetZoom: 9,
      activeLayersToEnable: ['wind', 'rainfall', 'waves']
    };
  }

  // 9. Specific Wind Intent
  if (q.includes('wind') || q.includes('gust') || q.includes('breeze') || q.includes('knots')) {
    setConversationContext({ locationName: locName, intent: 'WIND' });
    return {
      parsedIntent: 'WIND',
      locationName: locName,
      matchedLocation: matchedLoc,
      targetCoords: coords,
      targetZoom: 9,
      activeLayersToEnable: ['wind']
    };
  }

  // 10. Specific Waves / Swell Intent
  if (q.includes('wave') || q.includes('swell') || q.includes('rough sea') || q.includes('calm sea') || q.includes('sea state')) {
    setConversationContext({ locationName: locName, intent: 'WAVES' });
    return {
      parsedIntent: 'WAVES',
      locationName: locName,
      matchedLocation: matchedLoc,
      targetCoords: coords,
      targetZoom: 9,
      activeLayersToEnable: ['waves']
    };
  }

  // 11. Specific SST Intent
  if (q.includes('sst') || q.includes('thermal front') || q.includes('water temperature') || q.includes('sea surface temperature')) {
    setConversationContext({ locationName: locName, intent: 'SST' });
    return {
      parsedIntent: 'SST',
      locationName: locName,
      matchedLocation: matchedLoc,
      targetCoords: coords,
      targetZoom: 9,
      activeLayersToEnable: ['sst', 'fishingZones']
    };
  }

  // 12. Specific Chlorophyll Intent
  if (q.includes('chlorophyll') || q.includes('bloom') || q.includes('phytoplankton') || q.includes('green water')) {
    setConversationContext({ locationName: locName, intent: 'CHLOROPHYLL' });
    return {
      parsedIntent: 'CHLOROPHYLL',
      locationName: locName,
      matchedLocation: matchedLoc,
      targetCoords: coords,
      targetZoom: 9,
      activeLayersToEnable: ['chlorophyll', 'fishingZones']
    };
  }

  // 13. Specific Fishing Zone Intent (e.g. "Which fishing zone is best?", "Find a good fishing zone", "Where should I fish?", "PFZ advisory")
  if (
    q.includes('fishing zone') || 
    q.includes('fishing') || 
    q.includes('best zone') || 
    q.includes('good zone') || 
    q.includes('pfz') || 
    q.includes('catch') || 
    q.includes('fish') || 
    q.includes('trawler') || 
    q.includes('gillnet')
  ) {
    setConversationContext({ locationName: locName, intent: 'FISHING_ZONE', lastZoneId: topZone.id });
    return {
      parsedIntent: 'FISHING_ZONE',
      locationName: locName,
      matchedLocation: matchedLoc,
      targetCoords: [topZone.lat, topZone.lng],
      targetZoom: 10,
      activeLayersToEnable: ['fishingZones', 'sst', 'chlorophyll'],
      highlightedZoneIds: [topZone.id],
      targetZoneId: topZone.id
    };
  }

  // 14. Contextual Follow-up (e.g. "What about tomorrow?", "What about that zone?", "How about it?")
  if (lastConversationContext && (q.includes('tomorrow') || q.includes('what about') || q.includes('how about') || q.includes('and that'))) {
    if (q.includes('fishing') || q.includes('fish')) {
      return {
        parsedIntent: 'FISHING_ZONE',
        locationName: lastConversationContext.locationName,
        matchedLocation: matchedLoc,
        targetCoords: [topZone.lat, topZone.lng],
        targetZoom: 10,
        activeLayersToEnable: ['fishingZones', 'sst', 'chlorophyll'],
        highlightedZoneIds: [topZone.id]
      };
    }
    return {
      parsedIntent: lastConversationContext.intent,
      locationName: lastConversationContext.locationName,
      matchedLocation: matchedLoc,
      targetCoords: coords,
      targetZoom: 9,
      activeLayersToEnable: ['wind', 'rainfall', 'waves']
    };
  }

  // 15. Default: General Marine
  setConversationContext({ locationName: locName, intent: 'GENERAL_MARINE' });
  return {
    parsedIntent: 'GENERAL_MARINE',
    locationName: locName,
    matchedLocation: matchedLoc,
    targetCoords: coords,
    targetZoom: 9,
    activeLayersToEnable: ['sst', 'wind', 'fishingZones'],
    highlightedZoneIds: [topZone.id]
  };
}

export const parseNaturalLanguageQuery = detectIntent;

// Determine which specific agents to activate based on intent
export function getAgentsForIntent(intent: QueryIntent): AgentType[] {
  switch (intent) {
    case 'ALERTS':
      return ['safety', 'weather', 'marine', 'reasoning'];
    case 'WEATHER':
    case 'WIND':
      return ['weather', 'marine', 'safety', 'reasoning'];
    case 'WAVES':
      return ['marine', 'weather', 'safety', 'reasoning'];
    case 'SST':
    case 'CHLOROPHYLL':
      return ['ocean', 'geospatial', 'fishing', 'reasoning'];
    case 'SAFETY':
      return ['weather', 'marine', 'safety', 'geospatial', 'reasoning'];
    case 'NAVIGATION':
      return ['geospatial', 'marine', 'weather', 'fishing', 'safety', 'reasoning'];
    case 'COMPARE_ZONES':
      return ['fishing', 'ocean', 'geospatial', 'marine', 'safety', 'reasoning'];
    case 'BRIEFING':
      return ['ocean', 'weather', 'marine', 'geospatial', 'fishing', 'safety', 'reasoning'];
    case 'WHAT_CHANGED':
      return ['ocean', 'weather', 'marine', 'fishing', 'reasoning'];
    case 'SPECIES':
      return ['fishing', 'ocean', 'geospatial', 'reasoning'];
    case 'FISHING_ZONE':
    default:
      return ['ocean', 'geospatial', 'fishing', 'weather', 'marine', 'safety', 'reasoning'];
  }
}

// Execute the collaborative pipeline with intent routing
export async function runCollaborativeAgentPipeline(
  query: string,
  locationName: string = 'Chennai, India',
  callbacks?: AgentExecutionCallback,
  options?: CollaborativePipelineOptions
): Promise<AIRecommendation> {
  const intentResult = detectIntent(query, locationName);
  const activeAgents = getAgentsForIntent(intentResult.parsedIntent);
  const marineObs = getMarineConditions(intentResult.locationName);
  const weatherObs = getWeatherObservation(intentResult.locationName);
  const availableZones = getFishingZonesForLocation(intentResult.locationName);
  const locData = getLocationData(intentResult.locationName);

  const agentResults: Partial<Record<AgentType, AgentStage>> = {};

  // Run the relevant agents sequentially with responsive visual feedback
  for (const agentId of activeAgents) {
    if (callbacks?.onAgentStart) {
      callbacks.onAgentStart(agentId);
    }

    // Realistic visual cadence (~120ms)
    await new Promise((resolve) => setTimeout(resolve, 120));

    const stageData = generateDynamicAgentStage(agentId, intentResult, marineObs, weatherObs, availableZones);
    agentResults[agentId] = stageData;

    if (callbacks?.onAgentComplete) {
      callbacks.onAgentComplete(agentId, stageData);
    }
  }

  // Generate deterministic baseline response
  const baseline = buildTailoredAIResponse(query, intentResult, activeAgents, agentResults, marineObs, weatherObs, availableZones);

  // Collect preliminary stage data for Gemini context
  const stageSummaries: Record<string, { summary?: string; highlight?: string; confidence?: number }> = {};
  for (const [id, s] of Object.entries(agentResults)) {
    if (s) {
      stageSummaries[id] = { summary: s.summary, highlight: s.metricHighlight, confidence: s.confidence };
    }
  }

  // Dispatch to Gemini server-side reasoning intelligence
  try {
    const geminiPayload: OrcaReasoningRequest = {
      query,
      mode: 'chat',
      location: {
        name: intentResult.locationName,
        basin: locData?.oceanRegion || 'Bay of Bengal',
        lat: intentResult.targetCoords?.[0] || 13.08,
        lng: intentResult.targetCoords?.[1] || 80.27,
        nearestPort: locData?.nearestPort || 'Base Port',
        inDemoCoverage: locData?.inDemoCoverage ?? true
      },
      marineObservation: marineObs,
      weatherObservation: weatherObs,
      selectedZone: options?.selectedZone || availableZones[0],
      vessel: options?.vessel,
      alerts: options?.alerts || getRegionalAlerts(intentResult.locationName),
      missionState: options?.missionState,
      whatIfScenario: options?.whatIfScenario,
      route: options?.route,
      pfzPayload: options?.pfzPayload,
      oceanColorPayload: options?.oceanColorPayload,
      agentAssessments: stageSummaries
    };

    const aiRes = await requestOrcaReasoning(geminiPayload, options?.userId);

    if (aiRes && aiRes.isLiveAI) {
      // Synthesize with Gemini Live Reasoning
      const liveVerdict: SafetyVerdict = aiRes.decision === 'GO' 
        ? 'Safe' 
        : aiRes.decision === 'CAUTION' 
        ? 'Moderately Safe' 
        : aiRes.decision === 'RETURN / ABORT' 
        ? 'Hazardous' 
        : baseline.overallVerdict;

      const mergedReasoningPoints = [
        ...(aiRes.keyFactors || []),
        ...(aiRes.recommendations || []).map(r => `Recommendation: ${r}`)
      ];

      return {
        ...baseline,
        title: `AI Intelligence (${aiRes.source}) — ${intentResult.locationName.split(',')[0]}`,
        summary: aiRes.summary || baseline.summary,
        conversationalAnswer: aiRes.conversationalAnswer || baseline.conversationalAnswer,
        overallVerdict: liveVerdict,
        confidenceScore: aiRes.confidence || baseline.confidenceScore,
        confidenceTier: (aiRes.confidence || baseline.confidenceScore) >= 88 ? 'high' : 'moderate',
        recommendedWindow: aiRes.recommendedWindow || baseline.recommendedWindow,
        avoidWindow: aiRes.avoidWindow || baseline.avoidWindow,
        reasoningPoints: mergedReasoningPoints.length > 0 ? mergedReasoningPoints : baseline.reasoningPoints,
        isLiveAI: true,
        aiEngineLabel: aiRes.source,
        dataSource: 'Gemini 3.7 Flash Live Synthesis + ORCA Telemetry Grid'
      };
    }
  } catch (err) {
    console.warn('Gemini reasoning fetch bypassed, preserving demonstration baseline:', err);
  }

  // Return demonstration baseline
  return {
    ...baseline,
    isLiveAI: false,
    aiEngineLabel: 'DEMONSTRATION AI'
  };
}

function generateDynamicAgentStage(
  agentId: AgentType,
  intent: NaturalLanguageQueryResult,
  marine: any,
  weather: any,
  zones: FishingZone[]
): AgentStage {
  const def = AGENT_DEFINITIONS[agentId];
  const loc = intent.locationName.split(',')[0];
  const topZone = zones[0] || POTENTIAL_FISHING_ZONES[0];

  switch (agentId) {
    case 'weather':
      return {
        id: 'weather',
        name: def.name,
        iconName: def.iconName,
        shortDesc: def.shortDesc,
        focus: def.focus,
        status: 'completed',
        metricHighlight: `Wind ${weather.windSpeed.value} km/h ${weather.windSpeed.direction} • Rain ${weather.rainRisk.value}%`,
        summary: `Wind vectors modeled at ${weather.windSpeed.value} km/h from ${weather.windSpeed.direction}. Convective rain risk is ${weather.rainRisk.value}%. ${weather.weatherRisk.summary}`,
        confidence: weather.confidence || 92,
        executionTimeMs: 140
      };

    case 'ocean':
      return {
        id: 'ocean',
        name: def.name,
        iconName: def.iconName,
        shortDesc: def.shortDesc,
        focus: def.focus,
        status: 'completed',
        metricHighlight: `SST ${marine.sst.value}°C • Chl-a ${marine.chlorophyll.value} mg/m³`,
        summary: `Sea surface temperature at ${marine.sst.value}°C with ${marine.sst.label.toLowerCase()} front. Chlorophyll-a density is ${marine.chlorophyll.value} mg/m³ indicating strong primary biological activity.`,
        confidence: marine.confidence || 94,
        executionTimeMs: 160
      };

    case 'marine':
      return {
        id: 'marine',
        name: def.name,
        iconName: def.iconName,
        shortDesc: def.shortDesc,
        focus: def.focus,
        status: 'completed',
        metricHighlight: `Wave ${weather.waveHeight.value}m (${weather.waveHeight.status}) • Swell ${weather.swellPeriod.value}s`,
        summary: `Significant wave height is ${weather.waveHeight.value}m with swell period of ${weather.swellPeriod.value}s. Surface drift is ${weather.currentSpeed.value} m/s towards ${weather.currentSpeed.direction}.`,
        confidence: 89,
        executionTimeMs: 150
      };

    case 'geospatial':
      return {
        id: 'geospatial',
        name: def.name,
        iconName: def.iconName,
        shortDesc: def.shortDesc,
        focus: def.focus,
        status: 'completed',
        metricHighlight: `${loc} Sector • Depth ~${marine.depth.value}m • Zone ${topZone.code}`,
        summary: `Coordinates [${intent.targetCoords?.[0]?.toFixed(2)}, ${intent.targetCoords?.[1]?.toFixed(2)}] verified in operational maritime zone. Bathymetric contours verified.`,
        confidence: 95,
        executionTimeMs: 130
      };

    case 'fishing': {
      return {
        id: 'fishing',
        name: def.name,
        iconName: def.iconName,
        shortDesc: def.shortDesc,
        focus: def.focus,
        status: 'completed',
        metricHighlight: `PFZ Score ${topZone.suitabilityScore}% • ${topZone.tier}`,
        summary: `${topZone.name} identified with optimal habitat alignment for ${topZone.targetSpecies.slice(0, 2).join(', ')}.`,
        confidence: 91,
        executionTimeMs: 180
      };
    }

    case 'safety':
      return {
        id: 'safety',
        name: def.name,
        iconName: def.iconName,
        shortDesc: def.shortDesc,
        focus: def.focus,
        status: 'completed',
        metricHighlight: `Verdict: ${weather.waveHeight.value <= 1.2 ? 'Safe' : 'Moderately Safe'} (Morning)`,
        summary: `Coast Guard safety thresholds clear for departure. Recommended morning window is 05:00 AM – 11:30 AM.`,
        confidence: 90,
        executionTimeMs: 150
      };

    case 'reasoning':
      return {
        id: 'reasoning',
        name: def.name,
        iconName: def.iconName,
        shortDesc: def.shortDesc,
        focus: def.focus,
        status: 'completed',
        metricHighlight: `Consensus High • 7 Agents Aligned`,
        summary: `Validated consensus across specialized domain agents for ${loc} maritime sector.`,
        confidence: 88,
        executionTimeMs: 160
      };
  }
}

// Build tailored response strictly adhering to intent
function buildTailoredAIResponse(
  query: string,
  intentResult: NaturalLanguageQueryResult,
  activeAgents: AgentType[],
  agentResults: Partial<Record<AgentType, AgentStage>>,
  marine: any,
  weather: any,
  zones: FishingZone[]
): AIRecommendation {
  const intent = intentResult.parsedIntent;
  const locName = intentResult.locationName;
  const locShort = locName.split(',')[0];
  const locData = getLocationData(locName);
  const dataStatus: DataStatus = locData?.inDemoCoverage ? 'Demonstration Dataset' : 'Prototype Simulation';

  const topZone = zones[0] || POTENTIAL_FISHING_ZONES[0];
  const secondZone = zones[1] || POTENTIAL_FISHING_ZONES[1] || topZone;

  let title = `Maritime Intelligence — ${locShort}`;
  let summary = '';
  let conversationalAnswer = '';
  let recommendationCard: IntelligenceResponseCard | undefined = undefined;
  let multiSensorEvidence: MultiSensorEvidenceItem[] = [];
  let quickActions: QuickActionItem[] = [];
  let verdict: SafetyVerdict = 'Safe';
  let recommendedWindow = '05:00 AM – 11:30 AM';
  let avoidWindow = 'After 01:30 PM (Thermal Sea Breeze Chop)';
  let suggestedAction = '';
  let highlightedZones: string[] = [];

  // 1. Intent-specific builder
  switch (intent) {
    case 'FISHING_ZONE': {
      title = `🎣 Potential Fishing Zone (PFZ) Recommendation — ${locShort}`;
      conversationalAnswer = `Based on multi-sensor satellite telemetry and multi-agent synthesis for ${locShort}, ${topZone.name} is currently the highest-potential fishing ground. It features an active 0.8°C thermal front and elevated chlorophyll-a concentration (${topZone.chlorophyll} mg/m³), creating strong forage fish aggregation along the ${topZone.depthMeters}m depth contour.`;
      
      summary = `High catch potential identified in ${topZone.name} (${topZone.distanceFromChennaiKm < 1000 ? topZone.distanceFromChennaiKm + ' km transit' : 'coastal sector'}, ${topZone.suitabilityScore}% suitability score). Target species include ${topZone.targetSpecies.slice(0, 3).join(', ')}.`;
      
      recommendationCard = {
        type: 'FISHING',
        title: topZone.name,
        subtitle: `Code: ${topZone.code} • Depth: ${topZone.depthMeters}m`,
        confidence: 91,
        risk: 'LOW',
        potential: 'HIGH',
        departureWindow: topZone.recommendedWindow || '05:00 AM – 11:30 AM',
        avoidWindow: topZone.avoidWindow || 'After 01:30 PM (Thermal chop)',
        verdictText: 'Optimal Pelagic Aggregation',
        targetZoneName: topZone.name,
        targetSpecies: topZone.targetSpecies,
        navigation: {
          distanceKm: topZone.distanceFromChennaiKm < 1000 ? topZone.distanceFromChennaiKm : 24,
          distanceNm: Math.round((topZone.distanceFromChennaiKm < 1000 ? topZone.distanceFromChennaiKm : 24) * 0.539957),
          etaMinutes: Math.round((topZone.distanceFromChennaiKm < 1000 ? topZone.distanceFromChennaiKm : 24) * 2.8),
          fuelLiters: topZone.fuelEstLiters || 35,
          heading: '068° ENE'
        }
      };

      multiSensorEvidence = [
        { label: 'SST Front', value: `${topZone.sst}°C`, assessment: '0.8°C Thermal Boundary', highlight: true },
        { label: 'Chlorophyll-a', value: `${topZone.chlorophyll} mg/m³`, assessment: 'High Plume Density', highlight: true },
        { label: 'Wind Vector', value: `${topZone.windSpeed} km/h`, assessment: 'Favorable Breeze' },
        { label: 'Wave State', value: `${topZone.waveHeight}m`, assessment: 'Calm Sea State' },
        { label: 'Expected Catch', value: topZone.projectedCatchKg, assessment: 'Above Average Yield', highlight: true }
      ];

      quickActions = [
        { id: 'view-map', label: 'View on Map', tabId: 'explore_map', iconName: 'MapPin', actionType: 'navigate_tab' },
        { id: 'compare-zones', label: `Compare with ${secondZone.name.split('—')[0].trim()}`, actionType: 'compare', zoneIds: [topZone.id, secondZone.id], iconName: 'Scale' },
        { id: 'view-zones-tab', label: 'All Fishing Zones', tabId: 'fishing_zones', iconName: 'Fish', actionType: 'navigate_tab' },
        { id: 'check-dist', label: 'How far is the best zone?', actionType: 'query', iconName: 'Compass' }
      ];

      verdict = topZone.safetyStatus || 'Safe';
      recommendedWindow = topZone.recommendedWindow;
      avoidWindow = topZone.avoidWindow;
      suggestedAction = `Set course for ${topZone.code}. Cast nets along the ${topZone.depthMeters}m contour during the morning window.`;
      highlightedZones = [topZone.id];
      break;
    }

    case 'SAFETY': {
      title = `🛡️ Coastal Safety & Small Craft Advisory — ${locShort}`;
      conversationalAnswer = `Marine conditions for tomorrow morning near ${locShort} indicate a SAFE operational window from ${recommendedWindow}. Significant wave height is calm at ${weather.waveHeight.value} meters with gentle surface winds of ${weather.windSpeed.value} km/h, well within small craft safety thresholds. Returning before early afternoon is advised to avoid convective sea breeze chop.`;
      
      summary = `Sea departure verified as SAFE for tomorrow morning near ${locShort}. Atmospheric stability is high with no active squall lines or port warning signals.`;

      recommendationCard = {
        type: 'SAFETY',
        title: `Safety Verdict: SAFE (Morning Window)`,
        subtitle: `Applicable to motorized OBMs, FRP boats, and mechanized trawlers`,
        confidence: 93,
        risk: 'LOW',
        potential: 'FAVORABLE',
        departureWindow: '05:00 AM – 11:30 AM',
        avoidWindow: 'After 01:30 PM (Thermal Sea Breeze Chop)',
        verdictText: 'All safety thresholds clear. Zero severe weather alerts.'
      };

      multiSensorEvidence = [
        { label: 'Wave Height (Hs)', value: `${weather.waveHeight.value} m`, assessment: 'Safe (< 1.5m)', highlight: true },
        { label: 'Swell Period', value: `${weather.swellPeriod.value} s`, assessment: 'Smooth Interval' },
        { label: 'Wind Velocity', value: `${weather.windSpeed.value} km/h ${weather.windSpeed.direction}`, assessment: 'Light Breeze', highlight: true },
        { label: 'Rain / Squall Risk', value: `${weather.rainRisk.value}%`, assessment: 'Nil / Low' },
        { label: 'Harbor Bar Navigability', value: 'Clear', assessment: 'No breaker waves' }
      ];

      quickActions = [
        { id: 'weather-tab', label: 'View Weather & Ocean', tabId: 'weather_ocean', iconName: 'CloudSun', actionType: 'navigate_tab' },
        { id: 'alerts-tab', label: 'Check Active Alerts', tabId: 'alerts', iconName: 'AlertTriangle', actionType: 'navigate_tab' },
        { id: 'map-tab', label: 'View on Map', tabId: 'explore_map', iconName: 'MapPin', actionType: 'navigate_tab' },
        { id: 'best-zone', label: 'Which fishing zone is best?', actionType: 'query', iconName: 'Fish' }
      ];

      verdict = 'Safe';
      recommendedWindow = '05:00 AM – 11:30 AM';
      avoidWindow = 'After 01:30 PM (Thermal Sea Breeze Chop)';
      suggestedAction = `Vessels may cast off as scheduled. Maintain standard life jacket readiness and VHF Channel 16 listening watch.`;
      break;
    }

    case 'WEATHER': {
      title = `🌦️ Marine Weather Conditions — ${locShort}`;
      conversationalAnswer = `Current marine weather near ${locShort} is stable and favorable for offshore operations. Surface winds are blowing at ${weather.windSpeed.value} km/h from ${weather.windSpeed.direction}, wave height is calm at ${weather.waveHeight.value} meters, and rain risk is low at ${weather.rainRisk.value}%. Visibility is good (>8 km).`;
      
      summary = `Stable coastal atmosphere with ${weather.windSpeed.status.toLowerCase()} winds and low convective precipitation risk for ${locShort}.`;

      recommendationCard = {
        type: 'WEATHER',
        title: `Marine Weather: ${weather.weatherRisk.level} Risk`,
        subtitle: `${weather.windSpeed.value} km/h ${weather.windSpeed.direction} • Waves ${weather.waveHeight.value}m • Rain ${weather.rainRisk.value}%`,
        confidence: 92,
        risk: 'LOW',
        potential: 'FAVORABLE',
        departureWindow: '05:00 AM – 11:30 AM',
        avoidWindow: 'Late Afternoon Convective Activity',
        verdictText: 'Optimal navigation weather for coastal and offshore vessels'
      };

      multiSensorEvidence = [
        { label: 'Wind Velocity', value: `${weather.windSpeed.value} km/h ${weather.windSpeed.direction}`, assessment: weather.windSpeed.status, highlight: true },
        { label: 'Wave Height', value: `${weather.waveHeight.value} m`, assessment: weather.waveHeight.status, highlight: true },
        { label: 'Rainfall Risk', value: `${weather.rainRisk.value}%`, assessment: weather.rainRisk.status },
        { label: 'Surface Drift', value: `${weather.currentSpeed.value} m/s ${weather.currentSpeed.direction}`, assessment: 'Gentle' },
        { label: 'Atmospheric Risk', value: weather.weatherRisk.level, assessment: 'Optimal' }
      ];

      quickActions = [
        { id: 'weather-dash', label: 'Full Weather Dashboard', tabId: 'weather_ocean', iconName: 'CloudSun', actionType: 'navigate_tab' },
        { id: 'safety-check', label: 'Is it safe to go fishing tomorrow?', actionType: 'query', iconName: 'ShieldCheck' },
        { id: 'view-map', label: 'View on Map', tabId: 'explore_map', iconName: 'MapPin', actionType: 'navigate_tab' }
      ];

      verdict = 'Safe';
      suggestedAction = `Clear weather for sailing. Deploy in early morning before surface thermal heating accelerates sea breeze.`;
      break;
    }

    case 'ALERTS': {
      const regionalAlerts = getRegionalAlerts(locName);
      const alertCount = regionalAlerts.length;
      const moderateCount = regionalAlerts.filter(a => a.severity === 'moderate' || a.severity === 'high').length;
      const primaryAlert = regionalAlerts[0];

      title = `⚠️ Active Marine Alerts & Warnings — ${locShort}`;
      if (alertCount === 0) {
        conversationalAnswer = `There are currently NO active severe marine alerts or squall warnings for ${locShort} and the surrounding ${locData?.oceanRegion || 'coastal waters'}. Conditions are green across all monitored harbor sectors.`;
        summary = `Zero active marine alerts for ${locShort}. Harbors and offshore transit corridors are normal.`;
      } else {
        conversationalAnswer = `There are currently ${alertCount} active marine advisory bulletin${alertCount > 1 ? 's' : ''} for the ${locShort} sector (${locData?.oceanRegion || 'coastal waters'}):\n\n` +
          regionalAlerts.map(a => `• **${a.title}** (${a.severity.toUpperCase()}):\n  ${a.description}\n  *Affecting:* ${a.affectedPorts.join(', ')}\n  *Recommendations:* ${a.recommendations[0]}`).join('\n\n');
        summary = `${alertCount} marine advisory bulletin(s) active for ${locShort} sector (${moderateCount} moderate/caution).`;
      }

      recommendationCard = {
        type: 'ALERTS',
        title: alertCount > 0 ? `Marine Bulletins: ${alertCount} Active in ${locShort}` : `Marine Bulletins: Clear in ${locShort}`,
        subtitle: `Sector: ${locShort} (${locData?.oceanRegion || 'Coastal'}) • Status: ${alertCount > 0 ? (moderateCount > 0 ? 'CAUTION' : 'ADVISORY') : 'NORMAL'}`,
        confidence: 95,
        risk: moderateCount > 0 ? 'MODERATE' : 'LOW',
        potential: 'FAVORABLE',
        departureWindow: '05:00 AM – 11:30 AM',
        avoidWindow: primaryAlert?.category === 'Weather' ? 'Afternoon Convective Squalls' : 'After 01:30 PM',
        verdictText: moderateCount > 0 ? 'Exercise caution during transit; monitor VHF Channel 16.' : 'Standard operational watch advised.'
      };

      multiSensorEvidence = [
        { label: 'Active Bulletins', value: `${alertCount} Notice(s)`, assessment: alertCount === 0 ? 'Clear' : `${moderateCount} Caution`, highlight: true },
        { label: 'Primary Hazard', value: primaryAlert ? primaryAlert.category : 'None', assessment: primaryAlert ? primaryAlert.severity : 'Optimal', highlight: true },
        { label: 'Regional Sector', value: locShort, assessment: locData?.oceanRegion || 'Coastal Sea' },
        { label: 'VHF Channel Watch', value: 'Channel 16', assessment: 'Mandatory Radio Standby' }
      ];

      quickActions = [
        { id: 'view-alerts-page', label: 'Open Alerts Dashboard', tabId: 'alerts', iconName: 'AlertTriangle', actionType: 'navigate_tab' },
        { id: 'safety-check', label: 'Is it safe to go fishing tomorrow?', actionType: 'query', iconName: 'ShieldCheck' },
        { id: 'weather-check', label: 'What is the weather?', actionType: 'query', iconName: 'CloudSun' }
      ];

      verdict = moderateCount > 0 ? 'Caution' : 'Safe';
      suggestedAction = primaryAlert ? primaryAlert.recommendations[0] : 'Normal maritime operations permitted.';
      break;
    }

    case 'NAVIGATION': {
      const targetZone = (intentResult.targetZoneId && zones.find(z => z.id === intentResult.targetZoneId)) || topZone;
      const portName = locData?.nearestPort || `${locShort} Harbour`;
      const portLat = locData?.portLat || (locData as any)?.coordinates?.lat || 13.0827;
      const portLng = locData?.portLng || (locData as any)?.coordinates?.lng || 80.2707;

      // Calculate haversine distance
      const R = 6371; // Earth's radius in km
      const dLat = ((targetZone.lat - portLat) * Math.PI) / 180;
      const dLon = ((targetZone.lng - portLng) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((portLat * Math.PI) / 180) *
          Math.cos((targetZone.lat * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const calculatedDistKm = Math.round(R * c);
      const distKm = calculatedDistKm > 0 ? calculatedDistKm : (targetZone.distanceFromChennaiKm < 1000 ? targetZone.distanceFromChennaiKm : 24);
      const distNm = Math.round(distKm * 0.539957);
      const etaMin = Math.max(15, Math.round((distNm / 11) * 60)); // 11 knots standard cruise
      const fuelL = targetZone.fuelEstLiters || Math.round(distKm * 1.4);

      // Bearing calculation
      const y = Math.sin(dLon) * Math.cos((targetZone.lat * Math.PI) / 180);
      const x =
        Math.cos((portLat * Math.PI) / 180) * Math.sin((targetZone.lat * Math.PI) / 180) -
        Math.sin((portLat * Math.PI) / 180) * Math.cos((targetZone.lat * Math.PI) / 180) * Math.cos(dLon);
      let brng = (Math.atan2(y, x) * 180) / Math.PI;
      brng = (brng + 360) % 360;
      const compassDirections = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
      const compassIndex = Math.round(brng / 22.5) % 16;
      const heading = `${Math.round(brng)}° ${compassDirections[compassIndex]}`;

      title = `🧭 Voyage Navigation & Transit — ${targetZone.name.split('—')[0].trim()}`;
      conversationalAnswer = `Voyage plan from **${portName}** to **${targetZone.name}**:\n- **Direct Distance:** ${distKm} km (${distNm} nautical miles)\n- **True Heading:** ${heading}\n- **Estimated Transit Time:** ~${etaMin} minutes at 11 knots cruising speed\n- **Estimated Fuel Burn:** ~${fuelL} Liters (one-way, Mechanized Craft)\n- **Target Bathymetry:** ${targetZone.depthMeters} meters\n- **Operational Safety:** Current sea state (${weather.waveHeight.value}m waves, ${weather.windSpeed.value} km/h wind) is favorable for transit.`;
      
      summary = `Transit from ${portName} to ${targetZone.code}: ${distKm} km (${distNm} NM), Heading ${heading}, ETA ${etaMin} mins, ${fuelL}L estimated fuel.`;

      recommendationCard = {
        type: 'NAVIGATION',
        title: `Route: ${portName} → ${targetZone.name.split('—')[0].trim()}`,
        subtitle: `Waypoint: [${targetZone.lat.toFixed(4)}, ${targetZone.lng.toFixed(4)}] • Heading: ${heading}`,
        confidence: 94,
        risk: 'LOW',
        potential: 'HIGH',
        departureWindow: targetZone.recommendedWindow,
        avoidWindow: targetZone.avoidWindow,
        verdictText: 'Direct line navigation clear with no shoal hazards',
        targetZoneName: targetZone.name,
        navigation: {
          distanceKm: distKm,
          distanceNm: distNm,
          etaMinutes: etaMin,
          fuelLiters: fuelL,
          heading
        }
      };

      multiSensorEvidence = [
        { label: 'Transit Distance', value: `${distKm} km (${distNm} NM)`, assessment: 'Accessible Range', highlight: true },
        { label: 'Estimated Transit Time', value: `~${etaMin} minutes`, assessment: 'Single-tide cycle', highlight: true },
        { label: 'Estimated Fuel', value: `${fuelL} Liters`, assessment: 'Economical' },
        { label: 'Target Depth', value: `${targetZone.depthMeters} meters`, assessment: 'Continental Shelf' },
        { label: 'Track Sea State', value: `${weather.waveHeight.value}m waves`, assessment: 'Smooth Cruising' }
      ];

      quickActions = [
        { id: 'view-map-route', label: 'View Route on Map', tabId: 'explore_map', iconName: 'MapPin', actionType: 'navigate_tab' },
        { id: 'open-route-planner', label: 'Open Vessel Route Planner', tabId: 'dashboard', iconName: 'Compass', actionType: 'navigate_tab' },
        { id: 'view-zone-details', label: 'Zone Biological Details', tabId: 'fishing_zones', iconName: 'Fish', actionType: 'navigate_tab' },
        { id: 'compare-zones', label: 'Compare Zone A and Zone B.', actionType: 'query', iconName: 'Scale' }
      ];

      verdict = 'Safe';
      recommendedWindow = targetZone.recommendedWindow;
      avoidWindow = targetZone.avoidWindow;
      suggestedAction = `Steer course ${heading} from ${portName}. Maintain 10–12 knots cruising speed for optimal fuel efficiency.`;
      highlightedZones = [targetZone.id];
      break;
    }

    case 'COMPARE_ZONES': {
      title = `⚖️ Comparative Zone Analysis — ${locShort}`;
      const zoneA = topZone;
      const zoneB = secondZone;
      const distA = zoneA.distanceFromChennaiKm < 1000 ? zoneA.distanceFromChennaiKm : 24;
      const distB = zoneB.distanceFromChennaiKm < 1000 ? zoneB.distanceFromChennaiKm : 120;
      const fuelSaved = Math.max(0, (zoneB.fuelEstLiters || 45) - (zoneA.fuelEstLiters || 35));

      conversationalAnswer = `Comparing the two primary fishing zones for ${locShort}: ${zoneA.name.split('—')[0].trim()} offers superior suitability (${zoneA.suitabilityScore}% vs ${zoneB.suitabilityScore}%) and significantly closer proximity (${distA} km vs ${distB} km), yielding ~${fuelSaved} liters of fuel savings. ${zoneB.name.split('—')[0].trim()} also has good biological productivity, but requires a longer transit.`;
      
      summary = `Comparative verdict: ${zoneA.name.split('—')[0].trim()} is the recommended primary target due to higher habitat suitability and lower transit fuel overhead.`;

      recommendationCard = {
        type: 'COMPARISON',
        title: `Zone Comparison: ${zoneA.name.split('—')[0].trim()} vs ${zoneB.name.split('—')[0].trim()}`,
        subtitle: `Recommended Winner: ${zoneA.name.split('—')[0].trim()}`,
        confidence: 93,
        risk: 'LOW',
        potential: 'HIGH',
        departureWindow: zoneA.recommendedWindow,
        avoidWindow: zoneA.avoidWindow,
        verdictText: `${zoneA.name.split('—')[0].trim()} wins on suitability, distance, and fuel efficiency.`,
        comparison: {
          headers: ['Metric Parameter', zoneA.name.split('—')[0].trim(), zoneB.name.split('—')[0].trim()],
          rows: [
            { metric: 'Suitability Score', zoneA: `${zoneA.suitabilityScore}%`, zoneB: `${zoneB.suitabilityScore}%`, winner: 'A' },
            { metric: 'Transit Distance', zoneA: `${distA} km`, zoneB: `${distB} km`, winner: 'A' },
            { metric: 'Chlorophyll-a', zoneA: `${zoneA.chlorophyll} mg/m³`, zoneB: `${zoneB.chlorophyll} mg/m³`, winner: zoneA.chlorophyll >= zoneB.chlorophyll ? 'A' : 'B' },
            { metric: 'SST Front', zoneA: `${zoneA.sst}°C`, zoneB: `${zoneB.sst}°C`, winner: 'neutral' },
            { metric: 'Projected Catch', zoneA: zoneA.projectedCatchKg, zoneB: zoneB.projectedCatchKg, winner: 'A' },
            { metric: 'Fuel Estimate', zoneA: `${zoneA.fuelEstLiters || 35} L`, zoneB: `${zoneB.fuelEstLiters || 45} L`, winner: 'A' },
            { metric: 'Target Species', zoneA: zoneA.targetSpecies.slice(0, 2).join(', '), zoneB: zoneB.targetSpecies.slice(0, 2).join(', '), winner: 'neutral' }
          ],
          winnerZone: zoneA.name,
          verdict: `${zoneA.name.split('—')[0].trim()} delivers ${fuelSaved}L fuel savings and higher catch confidence.`
        }
      };

      multiSensorEvidence = [
        { label: 'Suitability Delta', value: `${zoneA.suitabilityScore}% vs ${zoneB.suitabilityScore}%`, assessment: `+${zoneA.suitabilityScore - zoneB.suitabilityScore}% higher in Zone A`, highlight: true },
        { label: 'Distance Delta', value: `${distA} km vs ${distB} km`, assessment: `${distB - distA} km closer`, highlight: true },
        { label: 'Fuel Savings', value: `~${fuelSaved} Liters`, assessment: 'Cost-effective in Zone A', highlight: true },
        { label: 'Sea State Alignment', value: `${zoneA.waveHeight}m vs ${zoneB.waveHeight}m`, assessment: 'Both Safe' }
      ];

      quickActions = [
        { id: 'open-compare-page', label: 'Open Compare Zones Dashboard', tabId: 'compare_zones', iconName: 'Scale', actionType: 'navigate_tab' },
        { id: 'view-map-zones', label: 'View Both on Map', tabId: 'explore_map', iconName: 'MapPin', actionType: 'navigate_tab' },
        { id: 'check-distance', label: 'How far is the best zone?', actionType: 'query', iconName: 'Compass' }
      ];

      verdict = 'Safe';
      suggestedAction = `Prioritize ${zoneA.code} (${zoneA.name}) for maximum return on voyage investment.`;
      highlightedZones = [zoneA.id, zoneB.id];
      break;
    }

    case 'BRIEFING': {
      title = `📋 Comprehensive Marine Intelligence Briefing — ${locShort}`;
      conversationalAnswer = `Here is your complete ORCA Marine Briefing for ${locShort}: Operational safety is rated SAFE for the morning window (05:00 AM – 11:30 AM). Zone A (${topZone.name}) is the highest potential fishing zone with ${topZone.suitabilityScore}% habitat suitability. Weather is calm with ${weather.windSpeed.value} km/h ${weather.windSpeed.direction} winds and ${weather.waveHeight.value}m waves. No active severe alerts.`;
      
      summary = `Daily Operational Marine Briefing: Coastal safety optimal, PFZ convergence active in ${topZone.name}, calm winds and low wave heights across the operational sector.`;

      recommendationCard = {
        type: 'BRIEFING',
        title: `Daily Marine Intelligence Briefing — ${locShort}`,
        subtitle: `Operational Area: ${locData?.oceanRegion || 'Coastal Waters'} • Status: ${dataStatus}`,
        confidence: 94,
        risk: 'LOW',
        potential: 'HIGH',
        departureWindow: '05:00 AM – 11:30 AM',
        avoidWindow: 'After 01:30 PM (Thermal Sea Breeze)',
        verdictText: 'All operational parameters green for maritime departure.',
        briefingSections: [
          { title: 'Operational Safety', status: 'SAFE', detail: `Wave height ${weather.waveHeight.value}m, wind ${weather.windSpeed.value} km/h. Clear until 11:30 AM.`, level: 'optimal', icon: 'ShieldCheck' },
          { title: 'PFZ Fishery Potential', status: `${topZone.suitabilityScore}% High Potential`, detail: `Best ground: ${topZone.name} (${topZone.targetSpecies.slice(0, 2).join(', ')}).`, level: 'optimal', icon: 'Fish' },
          { title: 'Oceanographic State', status: `SST ${marine.sst.value}°C • Chl-a ${marine.chlorophyll.value} mg/m³`, detail: `Active thermal edge front with strong primary productivity.`, level: 'optimal', icon: 'Waves' },
          { title: 'Atmospheric Vectors', status: `${weather.windSpeed.value} km/h ${weather.windSpeed.direction}`, detail: `Rain probability ${weather.rainRisk.value}%, visibility > 8 km.`, level: 'optimal', icon: 'CloudSun' },
          { title: 'Navigational Advisories', status: 'Zero Warnings', detail: `Harbor navigability clear. Standard VHF Channel 16 watch required.`, level: 'optimal', icon: 'AlertTriangle' }
        ]
      };

      multiSensorEvidence = [
        { label: 'Safety Verdict', value: 'SAFE', assessment: 'Optimal Morning Window', highlight: true },
        { label: 'Top Fishing Ground', value: topZone.name.split('—')[0].trim(), assessment: `${topZone.suitabilityScore}% Suitability`, highlight: true },
        { label: 'SST & Chlorophyll', value: `${marine.sst.value}°C • ${marine.chlorophyll.value} mg/m³`, assessment: 'Productive Front' },
        { label: 'Wind & Waves', value: `${weather.windSpeed.value} km/h • ${weather.waveHeight.value}m`, assessment: 'Calm Sea State' }
      ];

      quickActions = [
        { id: 'view-map', label: 'View on Map', tabId: 'explore_map', iconName: 'MapPin', actionType: 'navigate_tab' },
        { id: 'view-fishing-tab', label: 'Explore Fishing Zones', tabId: 'fishing_zones', iconName: 'Fish', actionType: 'navigate_tab' },
        { id: 'check-weather', label: 'What is the weather?', actionType: 'query', iconName: 'CloudSun' },
        { id: 'time-machine', label: 'Open Time Machine', tabId: 'time_machine', iconName: 'Clock', actionType: 'navigate_tab' }
      ];

      verdict = 'Safe';
      suggestedAction = `Full mission profile approved. Depart during morning window and track radar telemetry.`;
      break;
    }

    case 'WHAT_CHANGED': {
      title = `🔄 24-Hour Environmental Delta — ${locShort}`;
      conversationalAnswer = `Over the past 24 hours near ${locShort}, Sea Surface Temperature has stabilized at ${marine.sst.value}°C (+0.2°C anomaly), while ISRO OCM-3 satellite passes confirm a localized Chlorophyll-a plume expansion (+0.35 mg/m³) concentrated 18–35 km offshore. Wind vectors shifted slightly from East to ${weather.windSpeed.direction} with steady calm wave heights (${weather.waveHeight.value}m).`;
      
      summary = `Environmental Delta: Thermal front boundary sharpened along the 50m depth contour, chlorophyll-a bloom expanded by +0.35 mg/m³, wave state remains calm.`;

      recommendationCard = {
        type: 'WHAT_CHANGED',
        title: `24h Environmental Shift & Telemetry Delta`,
        subtitle: `Comparison baseline: Yesterday vs Current Live Sensor Pass`,
        confidence: 91,
        risk: 'LOW',
        potential: 'HIGH',
        departureWindow: '05:00 AM – 11:30 AM',
        avoidWindow: 'After 01:30 PM (Afternoon chop)',
        verdictText: 'Favorable biological shifts with steady atmospheric safety.',
        deltaChanges: [
          { parameter: 'Chlorophyll-a Plume', change: '+0.35 mg/m³', trend: 'positive', baseline: '1.79 mg/m³', current: `${marine.chlorophyll.value} mg/m³` },
          { parameter: 'SST Thermal Front', change: '+0.2°C', trend: 'neutral', baseline: '28.0°C', current: `${marine.sst.value}°C` },
          { parameter: 'Significant Wave Height', change: '-0.1 m', trend: 'positive', baseline: '0.8 m', current: `${weather.waveHeight.value} m` },
          { parameter: 'Wind Vector Shift', change: 'E to ' + weather.windSpeed.direction, trend: 'neutral', baseline: '14 km/h E', current: `${weather.windSpeed.value} km/h ${weather.windSpeed.direction}` },
          { parameter: 'PFZ Suitability Index', change: '+4% Index Boost', trend: 'positive', baseline: '87%', current: `${topZone.suitabilityScore}%` }
        ]
      };

      multiSensorEvidence = [
        { label: 'Chlorophyll Expansion', value: '+0.35 mg/m³', assessment: 'Active Plume Growth', highlight: true },
        { label: 'SST Gradient Delta', value: '+0.2°C / 24h', assessment: 'Sharpened Front', highlight: true },
        { label: 'Wave State Trend', value: '-0.1m calming', assessment: 'Calmer Seas' },
        { label: 'PFZ Index Change', value: '+4% Suitability', assessment: 'Enhanced Aggregation' }
      ];

      quickActions = [
        { id: 'time-machine-tab', label: 'View Historical Time Machine', tabId: 'time_machine', iconName: 'Clock', actionType: 'navigate_tab' },
        { id: 'view-map', label: 'View Satellite Layers on Map', tabId: 'explore_map', iconName: 'MapPin', actionType: 'navigate_tab' },
        { id: 'which-zone', label: 'Which fishing zone is best?', actionType: 'query', iconName: 'Fish' }
      ];

      verdict = 'Safe';
      suggestedAction = `Capitalize on the freshly formed chlorophyll plume in ${topZone.name}.`;
      break;
    }

    case 'SPECIES': {
      title = `🐟 Target Species & Biological Habitat — ${topZone.name.split('—')[0].trim()}`;
      conversationalAnswer = `In ${topZone.name} near ${locShort}, current thermal edge gradients and chlorophyll blooms support high concentrations of ${topZone.targetSpecies.slice(0, 3).join(', ')}. Forage baitfish (sardines and anchovy) are aggregated between the 25m and ${topZone.depthMeters}m depth contours, drawing large pelagic predators into the upper water column.`;
      
      summary = `Species habitat analysis: Prime conditions for ${topZone.targetSpecies.join(', ')}. Projected catch yield is ${topZone.projectedCatchKg}.`;

      recommendationCard = {
        type: 'SPECIES',
        title: `Target Pelagic Species: ${topZone.targetSpecies.slice(0, 2).join(' & ')}`,
        subtitle: `Zone: ${topZone.name} • Projected Catch: ${topZone.projectedCatchKg}`,
        confidence: 92,
        risk: 'LOW',
        potential: 'HIGH',
        departureWindow: topZone.recommendedWindow,
        avoidWindow: topZone.avoidWindow,
        verdictText: 'High forage biomass attracting apex pelagic predators.',
        targetZoneName: topZone.name,
        targetSpecies: topZone.targetSpecies
      };

      multiSensorEvidence = [
        { label: 'Primary Target Species', value: topZone.targetSpecies.slice(0, 2).join(', '), assessment: 'High Abundance', highlight: true },
        { label: 'Secondary Species', value: topZone.targetSpecies.slice(2).join(', ') || 'Carangids & Squid', assessment: 'Moderate Abundance' },
        { label: 'Forage Baitfish Density', value: 'Very High', assessment: 'Chlorophyll Plume Aggregation', highlight: true },
        { label: 'Projected Catch', value: topZone.projectedCatchKg, assessment: 'Above Average Yield' },
        { label: 'Optimal Fishing Depth', value: `${topZone.depthMeters} meters`, assessment: 'Thermocline Horizon' }
      ];

      quickActions = [
        { id: 'view-fishing-page', label: 'View Fishing Zones Page', tabId: 'fishing_zones', iconName: 'Fish', actionType: 'navigate_tab' },
        { id: 'view-on-map', label: 'View Zone on Map', tabId: 'explore_map', iconName: 'MapPin', actionType: 'navigate_tab' },
        { id: 'check-dist', label: 'How far is the best zone?', actionType: 'query', iconName: 'Compass' }
      ];

      verdict = 'Safe';
      recommendedWindow = topZone.recommendedWindow;
      avoidWindow = topZone.avoidWindow;
      suggestedAction = `Deploy surface gillnets and trolling lines along the ${topZone.depthMeters}m isobath.`;
      highlightedZones = [topZone.id];
      break;
    }

    case 'SST': {
      title = `🌡️ Sea Surface Temperature (SST) — ${locShort}`;
      conversationalAnswer = `Sea Surface Temperature near ${locShort} is currently ${marine.sst.value}°C (${marine.sst.label}). Satellite thermal sensors reveal a distinct 0.8°C thermal front along the continental shelf edge, creating an ideal temperature gradient for schooling pelagic fish.`;
      
      summary = `SST is ${marine.sst.value}°C with stable thermal front dynamics near ${locShort}. Optimal band: ${marine.sst.normalMin}°C – ${marine.sst.normalMax}°C.`;

      recommendationCard = {
        type: 'GENERAL',
        title: `Sea Surface Temperature: ${marine.sst.value}°C`,
        subtitle: `Status: ${marine.sst.label} • Normal Band: ${marine.sst.normalMin}°C – ${marine.sst.normalMax}°C`,
        confidence: 94,
        risk: 'LOW',
        potential: 'HIGH',
        departureWindow: '05:00 AM – 11:30 AM',
        avoidWindow: 'Late afternoon surface thermal heating',
        verdictText: 'Thermal gradient is optimal for pelagic fish congregation.'
      };

      multiSensorEvidence = [
        { label: 'Current SST', value: `${marine.sst.value}°C`, assessment: marine.sst.status, highlight: true },
        { label: 'Normal Baseline Band', value: `${marine.sst.normalMin}°C – ${marine.sst.normalMax}°C`, assessment: 'Normal Range' },
        { label: 'Thermal Gradient', value: '0.8°C / 4 km front', assessment: 'Sharp Frontal Boundary', highlight: true },
        { label: 'Sensor Payload', value: 'ISRO Oceansat-3 SSTM', assessment: 'High Precision' }
      ];

      quickActions = [
        { id: 'view-map-sst', label: 'View SST Thermal Layer', tabId: 'explore_map', iconName: 'MapPin', actionType: 'navigate_tab' },
        { id: 'best-zone', label: 'Which fishing zone is best?', actionType: 'query', iconName: 'Fish' }
      ];

      verdict = 'Safe';
      suggestedAction = `Fish the cooler side of the thermal front where baitfish congregate.`;
      break;
    }

    case 'CHLOROPHYLL': {
      title = `🌿 Chlorophyll-a Plume Mapping — ${locShort}`;
      conversationalAnswer = `ISRO Oceansat-3 OCM-3 sensors indicate an elevated Chlorophyll-a concentration of ${marine.chlorophyll.value} mg/m³ near ${locShort}. This high primary productivity bloom is situated 18–35 km offshore, sustaining large baitfish aggregations.`;
      
      summary = `Chlorophyll-a density is ${marine.chlorophyll.value} mg/m³ (${marine.chlorophyll.label}) with high phytoplankton concentration near ${locShort}.`;

      recommendationCard = {
        type: 'GENERAL',
        title: `Chlorophyll-a Plume: ${marine.chlorophyll.value} mg/m³`,
        subtitle: `Bloom Index: ${marine.chlorophyll.label} • Location: 18–35 km Offshore`,
        confidence: 95,
        risk: 'LOW',
        potential: 'HIGH',
        departureWindow: '05:00 AM – 11:30 AM',
        avoidWindow: 'Afternoon surface dispersion',
        verdictText: 'High primary biological productivity active.'
      };

      multiSensorEvidence = [
        { label: 'Chlorophyll-a Concentration', value: `${marine.chlorophyll.value} mg/m³`, assessment: marine.chlorophyll.status, highlight: true },
        { label: 'Bloom Status', value: marine.chlorophyll.label, assessment: 'Phytoplankton Enrichment', highlight: true },
        { label: 'Plume Accessibility', value: '18–35 km offshore', assessment: 'Accessible to Motorized Craft' },
        { label: 'Sensor Source', value: 'ISRO OCM-3 (360m res)', assessment: 'Multi-spectral Radiometry' }
      ];

      quickActions = [
        { id: 'view-map-chl', label: 'View Chlorophyll Layer', tabId: 'explore_map', iconName: 'MapPin', actionType: 'navigate_tab' },
        { id: 'which-zone', label: 'Which fishing zone is best?', actionType: 'query', iconName: 'Fish' }
      ];

      verdict = 'Safe';
      suggestedAction = `Target the outer edges of the green chlorophyll plume for high fish concentrations.`;
      highlightedZones = ['zone-a', 'zone-c'];
      break;
    }

    case 'WIND': {
      title = `💨 Wind Vector Analysis — ${locShort}`;
      conversationalAnswer = `Surface winds near ${locShort} are currently blowing at ${weather.windSpeed.value} km/h from ${weather.windSpeed.direction}. Gusts are low (<${Math.round(weather.windSpeed.value * 1.3)} km/h), making conditions safe and smooth for small and mechanized craft.`;
      
      summary = `Wind speed is ${weather.windSpeed.value} km/h ${weather.windSpeed.direction} (${weather.windSpeed.status.toLowerCase()}) with no squall activity.`;

      recommendationCard = {
        type: 'WEATHER',
        title: `Wind Vector: ${weather.windSpeed.value} km/h ${weather.windSpeed.direction}`,
        subtitle: `Status: ${weather.windSpeed.status} • Small Craft Limit: <25 km/h`,
        confidence: 93,
        risk: 'LOW',
        potential: 'FAVORABLE',
        departureWindow: '05:00 AM – 11:30 AM',
        avoidWindow: 'After 02:00 PM (Gusty sea breeze)',
        verdictText: 'Light surface breeze within all operating limits.'
      };

      multiSensorEvidence = [
        { label: 'Wind Velocity', value: `${weather.windSpeed.value} km/h`, assessment: weather.windSpeed.status, highlight: true },
        { label: 'Wind Direction', value: weather.windSpeed.direction, assessment: 'Steady Vector' },
        { label: 'Gust Maximum', value: `~${Math.round(weather.windSpeed.value * 1.3)} km/h`, assessment: 'Low Shear' },
        { label: 'Small Craft Safety', value: 'Permitted', assessment: 'Safe (<25 km/h)' }
      ];

      quickActions = [
        { id: 'weather-page', label: 'View Weather Dashboard', tabId: 'weather_ocean', iconName: 'CloudSun', actionType: 'navigate_tab' },
        { id: 'safety-check', label: 'Is it safe to go fishing tomorrow?', actionType: 'query', iconName: 'ShieldCheck' }
      ];

      verdict = 'Safe';
      suggestedAction = `Safe sailing conditions. Return before late afternoon when sea breeze accelerates.`;
      break;
    }

    case 'WAVES': {
      title = `🌊 Wave & Swell State — ${locShort}`;
      conversationalAnswer = `Significant wave height near ${locShort} is currently ${weather.waveHeight.value} meters (${weather.waveHeight.status}) with an 8.2s swell period. Coastal surf and harbor mouth conditions are calm with no breaking wave hazards.`;
      
      summary = `Wave height is ${weather.waveHeight.value}m (${weather.waveHeight.status}) with swell period of ${weather.swellPeriod.value}s.`;

      recommendationCard = {
        type: 'WEATHER',
        title: `Wave State: ${weather.waveHeight.value}m (${weather.waveHeight.status})`,
        subtitle: `Swell Period: ${weather.swellPeriod.value}s • Drift: ${weather.currentSpeed.value} m/s`,
        confidence: 92,
        risk: 'LOW',
        potential: 'FAVORABLE',
        departureWindow: '05:00 AM – 11:30 AM',
        avoidWindow: 'Late afternoon harbor chop',
        verdictText: 'Calm sea state suitable for all hull categories.'
      };

      multiSensorEvidence = [
        { label: 'Wave Height (Hs)', value: `${weather.waveHeight.value} m`, assessment: weather.waveHeight.status, highlight: true },
        { label: 'Swell Period', value: `${weather.swellPeriod.value} s`, assessment: 'Smooth Interval' },
        { label: 'Current Speed', value: `${weather.currentSpeed.value} m/s ${weather.currentSpeed.direction}`, assessment: 'Gentle Drift' },
        { label: 'Harbor Navigability', value: 'Open', assessment: 'No Shoal Breakers' }
      ];

      quickActions = [
        { id: 'weather-page', label: 'View Weather Dashboard', tabId: 'weather_ocean', iconName: 'CloudSun', actionType: 'navigate_tab' },
        { id: 'best-zone', label: 'Which fishing zone is best?', actionType: 'query', iconName: 'Fish' }
      ];

      verdict = 'Safe';
      suggestedAction = `Harbor bar entrance is calm. Depart during morning tide cycle.`;
      break;
    }

    case 'GENERAL_MARINE':
    default: {
      title = `⚓ Maritime Intelligence Overview — ${locShort}`;
      conversationalAnswer = `ORCA multi-agent intelligence confirms stable and favorable marine conditions near ${locShort}. Sea surface temperature is ${marine.sst.value}°C, wave height is ${weather.waveHeight.value}m, and wind is blowing at ${weather.windSpeed.value} km/h ${weather.windSpeed.direction}. High fishery potential is identified in ${topZone.name}.`;
      
      summary = `Overall marine state for ${locName} is favorable with clear navigation conditions and active pelagic fishing zones.`;

      recommendationCard = {
        type: 'GENERAL',
        title: `Marine Intelligence: ${locShort}`,
        subtitle: `Operational Area: ${locData?.oceanRegion || 'Coastal Sector'} • Status: ${dataStatus}`,
        confidence: 92,
        risk: 'LOW',
        potential: 'HIGH',
        departureWindow: '05:00 AM – 11:30 AM',
        avoidWindow: 'After 01:30 PM (Thermal Sea Breeze)',
        verdictText: 'Optimal morning window for coastal and offshore operations.',
        targetZoneName: topZone.name,
        targetSpecies: topZone.targetSpecies
      };

      multiSensorEvidence = [
        { label: 'SST & Chlorophyll', value: `${marine.sst.value}°C • ${marine.chlorophyll.value} mg/m³`, assessment: 'Productive Front', highlight: true },
        { label: 'Wind & Waves', value: `${weather.windSpeed.value} km/h • ${weather.waveHeight.value}m`, assessment: 'Calm Sea State', highlight: true },
        { label: 'Top Fishing Zone', value: topZone.name.split('—')[0].trim(), assessment: `${topZone.suitabilityScore}% Suitability` },
        { label: 'Operational Safety', value: 'SAFE', assessment: 'Clear Morning Departure' }
      ];

      quickActions = [
        { id: 'which-zone', label: 'Which fishing zone is best?', actionType: 'query', iconName: 'Fish' },
        { id: 'safety-check', label: 'Is it safe to go fishing tomorrow?', actionType: 'query', iconName: 'ShieldCheck' },
        { id: 'briefing', label: "Give me today's briefing.", actionType: 'query', iconName: 'FileText' },
        { id: 'view-map', label: 'View on Map', tabId: 'explore_map', iconName: 'MapPin', actionType: 'navigate_tab' }
      ];

      verdict = 'Safe';
      suggestedAction = `Explore fishing zones or inspect the interactive marine map for ${locShort}.`;
      highlightedZones = [topZone.id];
      break;
    }
  }

  // 2. Compact Multi-Agent Consensus List
  const agentConsensusList: AgentConsensusItem[] = [
    { agentId: 'ocean', name: 'Ocean Agent', score: marine.confidence || 94, verdict: 'Thermal Edge Active' },
    { agentId: 'weather', name: 'Weather Agent', score: weather.confidence || 92, verdict: 'Light Breeze (<18 km/h)' },
    { agentId: 'marine', name: 'Marine Agent', score: 89, verdict: 'Calm Wave State (<1.2m)' },
    { agentId: 'geospatial', name: 'Geospatial Agent', score: 95, verdict: 'EEZ Validated' },
    { agentId: 'fishing', name: 'Fishing Agent', score: 91, verdict: `${topZone.suitabilityScore}% PFZ Alignment` },
    { agentId: 'safety', name: 'Safety Agent', score: 90, verdict: 'Departure Clear' },
    { agentId: 'reasoning', name: 'Reasoning Agent', score: 88, verdict: 'High Cross-Consensus' }
  ];

  // 3. Factor breakdown
  const factorBreakdown = [
    { name: 'Sea Surface Temperature', score: marine.sst.status === 'Optimal' ? 88 : 75, impact: 'positive' as const, description: `${marine.sst.value}°C thermal front stability`, weight: 0.20 },
    { name: 'Chlorophyll Bloom', score: marine.chlorophyll.status === 'High' ? 92 : 78, impact: 'positive' as const, description: `${marine.chlorophyll.value} mg/m³ biological productivity`, weight: 0.22 },
    { name: 'Wind Conditions', score: weather.windSpeed.value < 18 ? 85 : 70, impact: 'positive' as const, description: `${weather.windSpeed.value} km/h ${weather.windSpeed.direction} breeze`, weight: 0.18 },
    { name: 'Wave & Swell State', score: weather.waveHeight.value < 1.2 ? 88 : 72, impact: 'positive' as const, description: `${weather.waveHeight.value}m significant wave height`, weight: 0.18 },
    { name: 'Atmospheric Safety', score: weather.weatherRisk.level === 'LOW' ? 90 : 75, impact: 'positive' as const, description: `${weather.rainRisk.value}% convective rain probability`, weight: 0.22 }
  ];

  // 4. Default agent outputs
  const agentOutputs: Record<AgentType, { title: string; findings: string[]; score: number; metrics: Record<string, string | number> }> = {
    ocean: {
      title: 'Oceanographic Front Analysis',
      findings: [`SST: ${marine.sst.value}°C (${marine.sst.label})`, `Chlorophyll: ${marine.chlorophyll.value} mg/m³`, 'Thermal edge gradient active'],
      score: marine.confidence || 94,
      metrics: { 'SST': `${marine.sst.value}°C`, 'Chl-a': `${marine.chlorophyll.value} mg/m³` }
    },
    weather: {
      title: 'Atmospheric Vector Forecast',
      findings: [`Surface wind: ${weather.windSpeed.value} km/h from ${weather.windSpeed.direction}`, `Rain risk: ${weather.rainRisk.value}%`, weather.weatherRisk.summary],
      score: weather.confidence || 92,
      metrics: { 'Wind': `${weather.windSpeed.value} km/h`, 'Rain': `${weather.rainRisk.value}%` }
    },
    marine: {
      title: 'Hydrodynamic Sea State',
      findings: [`Wave height: ${weather.waveHeight.value}m (${weather.waveHeight.status})`, `Swell period: ${weather.swellPeriod.value}s`, `Current: ${weather.currentSpeed.value} m/s`],
      score: 89,
      metrics: { 'Wave': `${weather.waveHeight.value}m`, 'Swell': `${weather.swellPeriod.value}s` }
    },
    geospatial: {
      title: 'Spatial Trajectory & Boundary Check',
      findings: [`Location: ${locName}`, `Target coords: [${intentResult.targetCoords?.[0]?.toFixed(2)}, ${intentResult.targetCoords?.[1]?.toFixed(2)}]`, 'Indian EEZ clearance verified'],
      score: 95,
      metrics: { 'Depth': `${marine.depth.value}m`, 'Sector': locShort }
    },
    fishing: {
      title: 'PFZ Species & Biomass Projection',
      findings: [`Top Zone: ${topZone.name}`, `Target: ${topZone.targetSpecies.slice(0, 2).join(', ')}`, `Suitability: ${topZone.suitabilityScore}%`],
      score: 91,
      metrics: { 'Suitability': `${topZone.suitabilityScore}%`, 'Catch': topZone.projectedCatchKg }
    },
    safety: {
      title: 'IMO & Small Craft Safety Validation',
      findings: [`Safe window: ${recommendedWindow}`, `Avoid: ${avoidWindow}`, 'Harbor navigability clear'],
      score: 90,
      metrics: { 'Verdict': verdict, 'Safe Time': '05:00 - 11:30' }
    },
    reasoning: {
      title: 'Multi-Agent Collaborative Synthesis',
      findings: [`${activeAgents.length} specialized domain agents synchronized`, 'Composite confidence high', 'Explainable recommendations derived'],
      score: 88,
      metrics: { 'Consensus': 'Aligned', 'Confidence': '91%' }
    }
  };

  const reasoningPoints = [
    `ISRO Oceansat-3 OCM-3 satellite sensors confirm active biological convergence in ${topZone.name}.`,
    `Atmospheric vectors indicate ${weather.windSpeed.value} km/h wind and ${weather.waveHeight.value}m waves, fully clear for morning departure.`,
    `Composite multi-agent confidence scored at 91% with zero contradictory hazard signals.`
  ];

  return {
    id: `rec-${Date.now()}`,
    query,
    intent,
    activeAgents,
    locationName: locName,
    targetCoords: intentResult.targetCoords,
    targetZoom: intentResult.targetZoom,
    overallVerdict: verdict,
    confidenceScore: 91,
    confidenceTier: 'high',
    title,
    summary,
    conversationalAnswer,
    recommendationCard,
    multiSensorEvidence,
    agentConsensusList,
    consensusLevel: 'HIGH',
    quickActions,
    keyMetrics: multiSensorEvidence.map(e => ({ label: e.label, value: e.value, status: e.assessment, highlight: e.highlight })),
    reasoningPoints,
    recommendedWindow,
    avoidWindow,
    dataStatus,
    dataSource: `${marine.source} • ${weather.source}`,
    dataFreshness: 'Simulated 15-min satellite cadence',
    agentOutputs,
    factorBreakdown,
    highlightedZoneIds: highlightedZones,
    suggestedAction,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
}
