import { db } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';

export interface OrcaReasoningRequest {
  query?: string;
  mode?: 'chat' | 'voyage_decision' | 'what_if' | 'alert_analysis' | 'mission_advisory' | 'pfz_analysis' | 'briefing' | 'general';
  location: {
    name: string;
    basin: string;
    lat: number;
    lng: number;
    nearestPort?: string;
    inDemoCoverage?: boolean;
  };
  marineObservation?: {
    sst?: { value: number; label?: string; anomaly?: number };
    chlorophyll?: { value: number; status?: string };
    depth?: { value: number; unit?: string };
    confidence?: number;
  };
  weatherObservation?: {
    windSpeed?: { value: number; direction?: string; gust?: number };
    waveHeight?: { value: number; status?: string };
    currentSpeed?: { value: number; direction?: string };
    rainRisk?: { value: number; status?: string };
    swellPeriod?: { value: number; status?: string };
    weatherRisk?: { summary?: string };
  };
  selectedZone?: {
    id?: string;
    name?: string;
    code?: string;
    suitabilityScore?: number;
    targetSpecies?: string[];
    depthMeters?: number;
    distanceKm?: number;
    recommendedWindow?: string;
  };
  vessel?: {
    name?: string;
    type?: string;
    cruiseSpeed?: number;
    waveLimit?: number;
    windLimit?: number;
    fuelBurnRate?: number;
  };
  route?: {
    originPortName?: string;
    destinationZoneName?: string;
    distanceTotalNm?: number;
    transitTimeHours?: number;
    fuelBurnedLiters?: number;
    safetyVerdict?: string;
  };
  alerts?: Array<{
    id: string;
    title: string;
    severity: string;
    hazardType?: string;
    description: string;
    safeWindow?: string;
    affectedArea?: string;
  }>;
  missionState?: {
    status?: string;
    progress?: number;
    elapsedSeconds?: number;
    currentSpeedKnots?: number;
    fuelBurnedLiters?: number;
    safetyStatus?: string;
    safetyEvents?: string[];
  };
  whatIfScenario?: {
    waveHeight?: number;
    windSpeed?: number;
    windGust?: number;
    sst?: number;
    chlorophyll?: number;
    vesselType?: string;
    departureTime?: string;
    activePreset?: string | null;
  };
  pfzPayload?: any;
  oceanColorPayload?: any;
  agentAssessments?: Record<string, {
    summary?: string;
    highlight?: string;
    confidence?: number;
  }>;
}

export interface OrcaReasoningResponse {
  success: boolean;
  source: 'LIVE AI (Gemini 3.7 Flash)' | 'DEMONSTRATION AI';
  isLiveAI: boolean;
  decision?: 'GO' | 'CAUTION' | 'RETURN / ABORT' | 'SAFE' | 'WARNING' | 'CRITICAL';
  confidence: number;
  summary: string;
  conversationalAnswer: string;
  keyFactors: string[];
  risks: string[];
  recommendations: string[];
  recommendedWindow?: string;
  avoidWindow?: string;
  agentAssessments?: Record<string, {
    name?: string;
    summary: string;
    metricHighlight?: string;
    confidence: number;
  }>;
  quickActions?: Array<{
    id: string;
    label: string;
    actionType: 'navigate_tab' | 'query' | 'compare';
    tabId?: string;
    zoneIds?: string[];
  }>;
  rawText?: string;
  fallbackReason?: string;
}

let cachedStatus: { isLiveAI: boolean; source: string; timestamp: number } | null = null;

/**
 * Check backend Gemini AI availability
 */
export async function checkGeminiStatus(): Promise<{ isLiveAI: boolean; source: string }> {
  const now = Date.now();
  if (cachedStatus && (now - cachedStatus.timestamp) < 30000) {
    return { isLiveAI: cachedStatus.isLiveAI, source: cachedStatus.source };
  }

  try {
    const res = await fetch('/api/orca/status', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(4000)
    });
    if (res.ok) {
      const data = await res.json();
      const statusObj = {
        isLiveAI: Boolean(data.isLiveAI),
        source: data.source || (data.isLiveAI ? 'LIVE AI (Gemini 3.7 Flash)' : 'DEMONSTRATION AI'),
        timestamp: now
      };
      cachedStatus = statusObj;
      return { isLiveAI: statusObj.isLiveAI, source: statusObj.source };
    }
  } catch (err) {
    // Fallback safely
  }

  return { isLiveAI: false, source: 'DEMONSTRATION AI' };
}

/**
 * Sends a structured marine reasoning request to ORCA's server-side Gemini intelligence layer.
 */
export async function requestOrcaReasoning(
  payload: OrcaReasoningRequest,
  userId?: string
): Promise<OrcaReasoningResponse | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 14000);

    const res = await fetch('/api/orca/reason', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      console.warn(`ORCA Reason API returned HTTP ${res.status}`);
      return null;
    }

    const data: OrcaReasoningResponse = await res.json();

    // Optionally record query metadata in Firestore for authenticated users (privacy-safe metadata only)
    if (userId && db && data.success) {
      try {
        const inquiriesRef = collection(db, 'users', userId, 'ai_inquiries');
        addDoc(inquiriesRef, {
          locationName: payload.location.name,
          mode: payload.mode || 'chat',
          querySnippet: payload.query?.slice(0, 100) || 'Marine Assessment',
          source: data.source,
          isLiveAI: data.isLiveAI,
          decision: data.decision || 'GO',
          confidence: data.confidence || 90,
          timestamp: new Date().toISOString()
        }).catch(() => {});
      } catch (e) {
        // Non-blocking
      }
    }

    return data;
  } catch (error) {
    console.warn('Reasoning API call failed, falling back to local engine:', error);
    return null;
  }
}
