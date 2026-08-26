import { NormalizedOrcaTelemetry, TelemetryApiResponse } from '../types/telemetry';
import { MarineObservation, WeatherObservation } from '../types/marine';
import { getMarineConditions, getWeatherObservation } from '../data/marineData';

/**
 * Client-side Telemetry Service
 * Calls the server-side Open-Meteo proxy endpoint to retrieve normalized live telemetry.
 */

export async function fetchLiveOrcaTelemetry(
  latitude: number,
  longitude: number,
  locationName: string,
  forceRefresh: boolean = false
): Promise<NormalizedOrcaTelemetry> {
  const query = new URLSearchParams({
    lat: latitude.toFixed(4),
    lng: longitude.toFixed(4),
    location: locationName,
    ...(forceRefresh ? { force: 'true' } : {})
  });

  const res = await fetch(`/api/orca/telemetry?${query.toString()}`, {
    method: 'GET',
    headers: {
      'Accept': 'application/json'
    }
  });

  if (!res.ok) {
    throw new Error(`Telemetry request failed with HTTP ${res.status}`);
  }

  const data: TelemetryApiResponse = await res.json();
  if (!data.success || !data.telemetry) {
    throw new Error(data.error || 'Invalid telemetry response format');
  }

  return data.telemetry;
}

/**
 * Transforms normalized telemetry into ORCA's standard MarineObservation
 */
export function telemetryToMarineObservation(
  telemetry: NormalizedOrcaTelemetry,
  fallbackIdOrName: string
): MarineObservation {
  const baseFallback = getMarineConditions(fallbackIdOrName);
  const isDemo = telemetry.dataStatus === 'DEMONSTRATION DATASET';

  const sstVal = telemetry.seaSurfaceTemperature;
  const sstLabel: 'Optimal' | 'Moderate' | 'Warm' = 
    sstVal >= 28.0 && sstVal <= 30.5 ? 'Optimal' : sstVal > 30.5 ? 'Warm' : 'Moderate';

  return {
    sst: {
      value: sstVal,
      unit: '°C',
      label: sstLabel,
      normalMin: 26,
      normalMax: 30,
      status: sstLabel
    },
    chlorophyll: baseFallback.chlorophyll,
    salinity: baseFallback.salinity,
    dissolvedOxygen: baseFallback.dissolvedOxygen,
    depth: baseFallback.depth,
    timestamp: telemetry.timestamp,
    source: telemetry.source,
    status: isDemo ? 'Demonstration Dataset' : 'Live Telemetry',
    confidence: isDemo ? 88 : 96
  };
}

/**
 * Transforms normalized telemetry into ORCA's standard WeatherObservation
 */
export function telemetryToWeatherObservation(
  telemetry: NormalizedOrcaTelemetry,
  fallbackIdOrName: string
): WeatherObservation {
  const baseFallback = getWeatherObservation(fallbackIdOrName);
  const isDemo = telemetry.dataStatus === 'DEMONSTRATION DATASET';

  const windSpd = Math.round(telemetry.windSpeed);
  const windStatus: 'Light' | 'Moderate' | 'Strong' | 'Squally' = 
    windSpd < 15 ? 'Light' : windSpd < 30 ? 'Moderate' : windSpd < 45 ? 'Strong' : 'Squally';

  const waveHt = Number(telemetry.waveHeight.toFixed(1));
  const waveStatus: 'Calm' | 'Moderate' | 'Rough' | 'High' = 
    waveHt < 1.0 ? 'Calm' : waveHt < 2.0 ? 'Moderate' : waveHt < 3.5 ? 'Rough' : 'High';

  const rainPct = telemetry.precipitation > 0 
    ? Math.min(100, Math.max(10, Math.round(telemetry.precipitation * 20))) 
    : 5;
  const rainStatus: 'Nil' | 'Light' | 'Heavy' = 
    telemetry.precipitation > 5 ? 'Heavy' : telemetry.precipitation > 0.5 ? 'Light' : 'Nil';

  let riskLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL' = 'LOW';
  let riskSummary = `Favorable marine conditions in ${telemetry.location}. Wave height ${waveHt}m with ${telemetry.windDirectionCardinal} wind at ${windSpd} km/h.`;

  if (waveHt >= 2.5 || windSpd >= 40) {
    riskLevel = 'HIGH';
    riskSummary = `Rough sea state advisory. Wave heights of ${waveHt}m with winds exceeding ${windSpd} km/h. Small craft exercise extreme caution.`;
  } else if (waveHt >= 1.8 || windSpd >= 28) {
    riskLevel = 'MODERATE';
    riskSummary = `Moderate open sea chop with ${waveHt}m wave height and ${windSpd} km/h wind gusts.`;
  }

  // Dynamic suitability calculation
  let suitabilityScore = 86;
  if (waveHt < 1.3 && windSpd < 20 && sstLabel(telemetry.seaSurfaceTemperature) === 'Optimal') {
    suitabilityScore = 92;
  } else if (waveHt > 2.0 || windSpd > 35) {
    suitabilityScore = 62;
  } else if (waveHt > 1.5 || windSpd > 25) {
    suitabilityScore = 75;
  }

  const suitabilityLevel: 'High Potential' | 'Moderate' | 'Low Potential' = 
    suitabilityScore >= 80 ? 'High Potential' : suitabilityScore >= 65 ? 'Moderate' : 'Low Potential';

  return {
    windSpeed: {
      value: windSpd,
      unit: 'km/h',
      direction: telemetry.windDirectionCardinal,
      status: windStatus
    },
    waveHeight: {
      value: waveHt,
      unit: 'm',
      status: waveStatus
    },
    swellPeriod: {
      value: Number(telemetry.swellPeriod.toFixed(1)),
      unit: 's'
    },
    currentSpeed: {
      value: Number(telemetry.currentVelocity.toFixed(1)),
      unit: 'm/s',
      direction: telemetry.currentDirectionCardinal
    },
    rainRisk: {
      value: rainPct,
      unit: '%',
      status: rainStatus
    },
    weatherRisk: {
      level: riskLevel,
      summary: riskSummary
    },
    fishingSuitability: {
      score: suitabilityScore,
      level: suitabilityLevel
    },
    timestamp: telemetry.timestamp,
    source: telemetry.source,
    status: isDemo ? 'Demonstration Dataset' : 'Live Telemetry',
    confidence: isDemo ? 88 : 95
  };
}

function sstLabel(sst: number): 'Optimal' | 'Moderate' | 'Warm' {
  if (sst >= 28.0 && sst <= 30.5) return 'Optimal';
  if (sst > 30.5) return 'Warm';
  return 'Moderate';
}
