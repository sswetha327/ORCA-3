import { FishingZone, LocationPoint, MarineAlert, MarineObservation, WeatherObservation, VesselType, VoyageDecisionVerdict } from '../types/marine';
import { GlobalLocation } from '../types/location';

export interface VoyageDecisionFactor {
  label: string;
  value: string;
  status: 'optimal' | 'acceptable' | 'warning' | 'critical';
  details: string;
}

export interface EvaluatedVoyageDecision {
  verdict: VoyageDecisionVerdict;
  badgeTitle: string;
  headline: string;
  summary: string;
  keyReason: string;
  consensusScore: number;
  factors: VoyageDecisionFactor[];
  theme: {
    color: string;
    bg: string;
    border: string;
    badgeBg: string;
    badgeText: string;
    pillBg: string;
  };
}

export function evaluateVoyageSafetyVerdict({
  selectedLocation,
  selectedZone,
  weatherObs,
  marineObs,
  alerts = [],
  vesselType = 'Mechanized Trawler',
  departureTime = '05:30 AM'
}: {
  selectedLocation: LocationPoint | GlobalLocation;
  selectedZone?: FishingZone | null;
  weatherObs?: WeatherObservation;
  marineObs?: MarineObservation;
  alerts?: MarineAlert[];
  vesselType?: VesselType;
  departureTime?: string;
}): EvaluatedVoyageDecision {
  const wave = selectedZone?.waveHeight ?? (weatherObs?.waveHeight?.value ?? 1.2);
  const wind = selectedZone?.windSpeed ?? (weatherObs?.windSpeed?.value ?? 18);
  const swellPeriod = weatherObs?.swellPeriod?.value ?? 7.2;

  // Vessel limits
  const vesselLimits: Record<VesselType, { maxWave: number; maxWind: number; hullClass: string }> = {
    'Artisanal FRP': { maxWave: 1.8, maxWind: 28, hullClass: 'Class IV (Coastal Inshore)' },
    'Mechanized Trawler': { maxWave: 3.0, maxWind: 45, hullClass: 'Class II (Mechanized Offshore)' },
    'Longliner': { maxWave: 4.2, maxWind: 55, hullClass: 'Class I (Deep Sea Oceanic)' }
  };

  const config = vesselLimits[vesselType] || vesselLimits['Mechanized Trawler'];
  const maxWave = config.maxWave;
  const maxWind = config.maxWind;

  const hasSevereAlert = alerts.some((a) => a.severity === 'high' || a.severity === 'severe');
  const hasModerateAlert = alerts.some((a) => a.severity === 'moderate');

  // Check daylight departure window
  const matchDep = departureTime.match(/(\d+):(\d+)\s*(AM|PM)?/i);
  let depHour = 5;
  if (matchDep) {
    depHour = parseInt(matchDep[1], 10);
    const meridiem = (matchDep[3] || '').toUpperCase();
    if (meridiem === 'PM' && depHour < 12) depHour += 12;
    if (meridiem === 'AM' && depHour === 12) depHour = 0;
  }
  const isInsideDaylightWindow = depHour >= 4 && depHour <= 14;

  let verdict: VoyageDecisionVerdict = 'GO';
  let badgeTitle = 'SAFE TO DEPART';
  let headline = 'Sea conditions are within safe limits';
  let summary = 'No critical alerts • All systems normal';
  let keyReason = 'Moderate sea, low risk, good conditions';
  let consensusScore = 94;

  if (wave > maxWave || wind > maxWind || hasSevereAlert) {
    verdict = 'DO_NOT_DEPART';
    badgeTitle = 'DO NOT DEPART';
    headline = 'Hazardous marine conditions detected';
    summary = hasSevereAlert 
      ? `Severe marine advisory active (${alerts[0]?.title || 'Squall Alert'})`
      : wave > maxWave 
      ? `Excessive wave height (${wave}m exceeds ${vesselType} limit ${maxWave}m)`
      : `High wind velocity (${wind} km/h exceeds ${maxWind} km/h threshold)`;
    keyReason = hasSevereAlert 
      ? 'Severe weather advisory in effect for operational basin' 
      : 'Structural wave/wind thresholds exceeded for chosen vessel';
    consensusScore = 32;
  } else if (
    wave > maxWave * 0.75 || 
    wind > maxWind * 0.7 || 
    hasModerateAlert || 
    !isInsideDaylightWindow || 
    (selectedZone && selectedZone.suitabilityScore < 50)
  ) {
    verdict = 'GO_WITH_CAUTION';
    badgeTitle = 'GO WITH CAUTION';
    headline = 'Marginal sea conditions or advisory active';
    summary = hasModerateAlert
      ? `Advisory in sector: ${alerts[0]?.title || 'Moderate Swell'}`
      : wave > maxWave * 0.75
      ? `Moderate swell (${wave}m) approaching 75% limit`
      : 'Depart with safety gear donned and watch maintained';
    keyReason = 'Moderate sea swell, exercise helm caution along transit';
    consensusScore = 74;
  } else {
    verdict = 'GO';
    badgeTitle = 'SAFE TO DEPART';
    headline = 'Sea conditions are within safe limits';
    summary = 'No critical alerts • All systems normal';
    keyReason = 'Moderate sea, low risk, favorable thermal front';
    consensusScore = 94;
  }

  const factors: VoyageDecisionFactor[] = [
    {
      label: 'Significant Wave Height',
      value: `${wave} m`,
      status: wave > maxWave ? 'critical' : wave > maxWave * 0.75 ? 'warning' : 'optimal',
      details: wave > maxWave 
        ? `Exceeds safe limit (${maxWave} m)` 
        : `Within safe limit for ${vesselType} (ceiling: ${maxWave} m)`
    },
    {
      label: 'Wind & Gust Velocity',
      value: `${wind} km/h`,
      status: wind > maxWind ? 'critical' : wind > maxWind * 0.7 ? 'warning' : 'acceptable',
      details: wind > maxWind 
        ? `Strong gusts exceed limit (${maxWind} km/h)` 
        : `Acceptable coastal vector (ceiling: ${maxWind} km/h)`
    },
    {
      label: 'Active Meteorological Alerts',
      value: alerts.length > 0 ? `${alerts.length} Active` : 'None',
      status: hasSevereAlert ? 'critical' : hasModerateAlert ? 'warning' : 'optimal',
      details: alerts.length > 0 ? `${alerts[0].title} (${alerts[0].severity.toUpperCase()})` : 'No severe meteorological marine warnings active'
    },
    {
      label: 'Departure Window & Tide',
      value: `${departureTime} Window`,
      status: isInsideDaylightWindow ? 'optimal' : 'warning',
      details: isInsideDaylightWindow 
        ? `Departure (${departureTime}) matches optimal daylight & low-chop window` 
        : `Departure (${departureTime}) falls outside primary low-swell window`
    },
    {
      label: 'Vessel Hull Tolerance',
      value: config.hullClass,
      status: wave <= maxWave ? 'optimal' : 'critical',
      details: `Max safe wave: ${maxWave}m • Max safe wind: ${maxWind} km/h`
    }
  ];

  const themes = {
    GO: {
      color: '#16A34A',
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      badgeBg: 'bg-emerald-600 text-white',
      badgeText: 'text-emerald-700',
      pillBg: 'bg-emerald-100 text-emerald-800'
    },
    GO_WITH_CAUTION: {
      color: '#F59E0B',
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      badgeBg: 'bg-amber-500 text-white',
      badgeText: 'text-amber-700',
      pillBg: 'bg-amber-100 text-amber-800'
    },
    DO_NOT_DEPART: {
      color: '#EF4444',
      bg: 'bg-red-50',
      border: 'border-red-200',
      badgeBg: 'bg-red-600 text-white',
      badgeText: 'text-red-700',
      pillBg: 'bg-red-100 text-red-800'
    }
  };

  return {
    verdict,
    badgeTitle,
    headline,
    summary,
    keyReason,
    consensusScore,
    factors,
    theme: themes[verdict]
  };
}
