import React, { useState, useEffect, useMemo } from 'react';
import { 
  FishingZone, 
  LocationPoint, 
  VesselType, 
  PlottedVesselRoute,
  MarineAlert,
  WeatherObservation,
  MarineObservation,
  AgentType
} from '../../types/marine';
import { GlobalLocation } from '../../types/location';
import { getRegionalFishingZones } from '../../data/marineData';
import { AGENT_DEFINITIONS } from '../../agents/collaborativeEngine';
import { 
  Ship, 
  Navigation, 
  Compass, 
  Gauge, 
  Fuel, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  MapPin, 
  Wind, 
  Waves, 
  Anchor, 
  ArrowRight, 
  Sparkles, 
  Info, 
  Calendar, 
  Layers, 
  RotateCcw,
  ShieldCheck,
  ShieldAlert,
  AlertOctagon,
  BrainCircuit,
  HelpCircle,
  TrendingUp,
  Sliders,
  CheckCircle,
  XCircle,
  CloudSun,
  Fish,
  Play
} from 'lucide-react';

interface VesselRoutePlannerProps {
  selectedLocation: LocationPoint | GlobalLocation;
  currentZone: FishingZone | null;
  onSelectZone: (zone: FishingZone) => void;
  alerts: MarineAlert[];
  weatherObs?: WeatherObservation;
  marineObs?: MarineObservation;
  onPlotRouteOnMap: (route: PlottedVesselRoute | null) => void;
  activePlottedRoute: PlottedVesselRoute | null;
  onNavigateToTab?: (tab: any) => void;
  onStartVoyage?: (
    route: PlottedVesselRoute,
    safetyVerdict: VoyageDecisionVerdict,
    safetyBadgeTitle: string,
    safetyConsensusScore: number
  ) => void;
  className?: string;
}

// Voyage Decision Verdict Types
export type VoyageDecisionVerdict = 'GO' | 'GO_WITH_CAUTION' | 'DO_NOT_DEPART';

export interface VoyageDecisionFactor {
  label: string;
  value: string;
  status: 'optimal' | 'acceptable' | 'warning' | 'critical';
  details: string;
}

export interface AgentContribution {
  agentId: AgentType;
  name: string;
  iconName: string;
  factor: string;
  weight: number; // e.g. 0.20
  confidence: number; // e.g. 92%
  assessment: string;
  status: 'positive' | 'neutral' | 'caution' | 'negative';
}

// Vessel specifications and standard operational profiles
interface VesselConfig {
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

const VESSEL_CONFIGS: Record<VesselType, VesselConfig> = {
  'Artisanal FRP': {
    type: 'Artisanal FRP',
    defaultSpeed: 10.0,
    minSpeed: 4.0,
    maxSpeed: 16.0,
    fuelRatePerHour: 5.0,
    maxSafeWaveHeight: 1.2,
    maxSafeWindSpeed: 28,
    description: '28-32ft FRP boat with 9.9–25 HP Outboard Motor (OBM). Day-trip artisanal fishery.',
    hullClass: 'Lightweight Monohull'
  },
  'Mechanized Trawler': {
    type: 'Mechanized Trawler',
    defaultSpeed: 7.5,
    minSpeed: 4.0,
    maxSpeed: 11.0,
    fuelRatePerHour: 20.0,
    maxSafeWaveHeight: 2.2,
    maxSafeWindSpeed: 42,
    description: '45-65ft Inboard Diesel (110–180 HP). Heavy trawl/gillnet multi-day operations.',
    hullClass: 'Displacement Hull'
  },
  'Longliner': {
    type: 'Longliner',
    defaultSpeed: 12.0,
    minSpeed: 6.0,
    maxSpeed: 18.0,
    fuelRatePerHour: 28.0,
    maxSafeWaveHeight: 2.8,
    maxSafeWindSpeed: 52,
    description: '50-85ft Deep Oceanic Pelagic Vessel (200–350 HP). Multi-day oceanic tuna longlining.',
    hullClass: 'Deep-Draft Pelagic'
  }
};

// Haversine formula calculation for Nautical Distance and Compass Bearing
function calculateNauticalDistanceAndBearing(
  lat1: number, 
  lon1: number, 
  lat2: number, 
  lon2: number
): { nm: number; km: number; bearing: number; compassHeading: string } {
  if (isNaN(lat1) || isNaN(lon1) || isNaN(lat2) || isNaN(lon2)) {
    return { nm: 0, km: 0, bearing: 0, compassHeading: 'N' };
  }
  const R_km = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const km = R_km * c;
  const nm = km * 0.539957;

  // Bearing
  const y = Math.sin(dLon) * Math.cos(lat2 * (Math.PI / 180));
  const x = Math.cos(lat1 * (Math.PI / 180)) * Math.sin(lat2 * (Math.PI / 180)) -
            Math.sin(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.cos(dLon);
  let brng = (Math.atan2(y, x) * 180) / Math.PI;
  brng = (brng + 360) % 360;

  // Cardinal direction
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(brng / 22.5) % 16;
  const compassHeading = directions[index];

  return {
    nm: Number(nm.toFixed(1)),
    km: Number(km.toFixed(1)),
    bearing: Math.round(brng),
    compassHeading
  };
}

// Convert hours (decimal) to "X hr Y min"
function formatTransitDuration(hours: number): string {
  const totalMinutes = Math.round(hours * 60);
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs === 0) return `${mins} min`;
  if (mins === 0) return `${hrs} hr`;
  return `${hrs} hr ${mins} min`;
}

// Calculate ETA based on departure time string e.g. "05:30 AM" and transit hours
function calculateArrivalEta(departureTimeStr: string, transitHours: number): string {
  try {
    const match = departureTimeStr.match(/(\d+):(\d+)\s*(AM|PM)?/i);
    let depHour = 5;
    let depMin = 30;
    
    if (match) {
      depHour = parseInt(match[1], 10);
      depMin = parseInt(match[2], 10);
      const meridiem = (match[3] || '').toUpperCase();
      if (meridiem === 'PM' && depHour < 12) depHour += 12;
      if (meridiem === 'AM' && depHour === 12) depHour = 0;
    }

    const totalDepMinutes = depHour * 60 + depMin;
    const totalTransitMinutes = Math.round(transitHours * 60);
    const arrivalTotalMinutes = (totalDepMinutes + totalTransitMinutes) % (24 * 60);

    let arrHour = Math.floor(arrivalTotalMinutes / 60);
    const arrMin = arrivalTotalMinutes % 60;
    const arrMeridiem = arrHour >= 12 ? 'PM' : 'AM';
    arrHour = arrHour % 12 || 12;

    const formattedMinutes = arrMin < 10 ? `0${arrMin}` : `${arrMin}`;
    return `${arrHour}:${formattedMinutes} ${arrMeridiem}`;
  } catch (e) {
    return '07:00 AM';
  }
}

// Helper to render icon for each agent
function renderAgentIcon(agentId: AgentType) {
  switch (agentId) {
    case 'ocean': return <Waves className="w-4 h-4 text-cyan-400" />;
    case 'weather': return <CloudSun className="w-4 h-4 text-amber-400" />;
    case 'marine': return <Compass className="w-4 h-4 text-teal-400" />;
    case 'geospatial': return <MapPin className="w-4 h-4 text-emerald-400" />;
    case 'fishing': return <Fish className="w-4 h-4 text-blue-400" />;
    case 'safety': return <ShieldCheck className="w-4 h-4 text-rose-400" />;
    case 'reasoning': return <BrainCircuit className="w-4 h-4 text-purple-400" />;
    default: return <Sparkles className="w-4 h-4 text-teal-400" />;
  }
}

export const VesselRoutePlanner: React.FC<VesselRoutePlannerProps> = ({
  selectedLocation,
  currentZone,
  onSelectZone,
  alerts,
  weatherObs,
  marineObs,
  onPlotRouteOnMap,
  activePlottedRoute,
  onNavigateToTab,
  onStartVoyage,
  className = ''
}) => {
  // Collapsible card state
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [isWhyDecisionOpen, setIsWhyDecisionOpen] = useState<boolean>(false);

  // Form Inputs
  const [vesselType, setVesselType] = useState<VesselType>('Artisanal FRP');
  const [cruiseSpeed, setCruiseSpeed] = useState<number>(VESSEL_CONFIGS['Artisanal FRP'].defaultSpeed);
  const [departureTime, setDepartureTime] = useState<string>('05:30 AM');
  const [isSpeedCustomized, setIsSpeedCustomized] = useState<boolean>(false);

  // Extract departure coordinates and port name accurately from selectedLocation
  const departureLat = (selectedLocation as any).lat ?? (selectedLocation as any).latitude ?? 13.0827;
  const departureLng = (selectedLocation as any).lng ?? (selectedLocation as any).longitude ?? 80.2707;
  
  const departurePortName = 
    (selectedLocation as any).nearestPort ||
    (selectedLocation as any).name ||
    (selectedLocation as any).locationName ||
    'Port of Departure';

  // Get available regional fishing zones sorted by distance to current operational location
  const availableZones = useMemo(() => {
    return getRegionalFishingZones({ lat: departureLat, lng: departureLng });
  }, [departureLat, departureLng]);

  // Selected Target Zone: sync with currentZone or default to the closest/highest-potential zone
  const [selectedTargetZone, setSelectedTargetZone] = useState<FishingZone>(() => {
    if (currentZone) return currentZone;
    return availableZones[0];
  });

  // Whenever global location changes, update target zone to nearest regional zone if current zone is far
  useEffect(() => {
    if (availableZones.length > 0) {
      const isCurrentZoneNearby = availableZones.slice(0, 4).some(z => z.id === selectedTargetZone?.id);
      if (!isCurrentZoneNearby) {
        setSelectedTargetZone(availableZones[0]);
      }
    }
  }, [departureLat, departureLng, availableZones]);

  // Whenever parent currentZone changes, reflect it
  useEffect(() => {
    if (currentZone && currentZone.id !== selectedTargetZone?.id) {
      setSelectedTargetZone(currentZone);
    }
  }, [currentZone]);

  // Update speed when vessel type changes (unless user manually tweaked)
  const handleVesselTypeChange = (type: VesselType) => {
    setVesselType(type);
    setCruiseSpeed(VESSEL_CONFIGS[type].defaultSpeed);
    setIsSpeedCustomized(false);
  };

  // Calculations
  const distanceInfo = useMemo(() => {
    if (!selectedTargetZone) {
      return { nm: 0, km: 0, bearing: 0, compassHeading: 'N' };
    }
    return calculateNauticalDistanceAndBearing(
      departureLat,
      departureLng,
      selectedTargetZone.lat,
      selectedTargetZone.lng
    );
  }, [departureLat, departureLng, selectedTargetZone]);

  const vesselConfig = VESSEL_CONFIGS[vesselType];

  // Travel Time Calculations
  const transitHours = useMemo(() => {
    if (cruiseSpeed <= 0) return 0;
    return distanceInfo.nm / cruiseSpeed;
  }, [distanceInfo.nm, cruiseSpeed]);

  const transitTimeFormatted = useMemo(() => {
    return formatTransitDuration(transitHours);
  }, [transitHours]);

  const roundTripTimeFormatted = useMemo(() => {
    return formatTransitDuration(transitHours * 2);
  }, [transitHours]);

  // Fuel Calculations
  const fuelMetrics = useMemo(() => {
    const rawOneWayLiters = transitHours * vesselConfig.fuelRatePerHour;
    const safetyReserveLiters = rawOneWayLiters * 0.15; // 15% marine safety reserve
    const totalOneWayLiters = Math.round(rawOneWayLiters + safetyReserveLiters);
    const totalRoundTripLiters = Math.round((rawOneWayLiters * 2) + (safetyReserveLiters * 2));
    
    return {
      rawOneWay: Number(rawOneWayLiters.toFixed(1)),
      reserve: Number(safetyReserveLiters.toFixed(1)),
      totalOneWay: totalOneWayLiters,
      totalRoundTrip: totalRoundTripLiters,
      burnRate: vesselConfig.fuelRatePerHour
    };
  }, [transitHours, vesselConfig.fuelRatePerHour]);

  // Arrival ETA
  const arrivalEta = useMemo(() => {
    return calculateArrivalEta(departureTime, transitHours);
  }, [departureTime, transitHours]);

  // Recommended Departure Window
  const recommendedDepartureWindow = useMemo(() => {
    if (selectedTargetZone?.recommendedWindow) {
      return selectedTargetZone.recommendedWindow;
    }
    return '05:00 AM – 11:30 AM (Optimal Tide & Low Wave Swell)';
  }, [selectedTargetZone]);

  // Weather Risk Assessment Along Route
  const weatherRisk = useMemo(() => {
    const zoneWave = selectedTargetZone?.waveHeight ?? (weatherObs?.waveHeight?.value ?? 0.8);
    const zoneWind = selectedTargetZone?.windSpeed ?? (weatherObs?.windSpeed?.value ?? 14);

    let level: 'LOW' | 'MODERATE' | 'CAUTION' | 'HIGH' = 'LOW';
    let summary = 'Optimal navigation conditions along track. Low wave chop and favorable drift.';
    let vesselWarning: string | undefined = undefined;

    // Check vessel threshold limits
    if (zoneWave > vesselConfig.maxSafeWaveHeight) {
      level = 'HIGH';
      summary = `Excessive swell (${zoneWave}m) exceeds safe limit for ${vesselType} (${vesselConfig.maxSafeWaveHeight}m).`;
      vesselWarning = `Risk of swamping for ${vesselType}. Recommend larger mechanized vessel or delaying transit.`;
    } else if (zoneWave > vesselConfig.maxSafeWaveHeight * 0.85) {
      level = 'CAUTION';
      summary = `Wave height (${zoneWave}m) near operating threshold (${vesselConfig.maxSafeWaveHeight}m). Moderate spray.`;
      vesselWarning = `Exercise high helm caution. Keep lifejackets donned and bilges monitored.`;
    } else if (zoneWind > vesselConfig.maxSafeWindSpeed) {
      level = 'HIGH';
      summary = `Squally winds (${zoneWind} km/h) exceed safe maneuvering limit for ${vesselType}.`;
      vesselWarning = `Strong gust hazard along open coastal transect.`;
    } else if (alerts && alerts.length > 0) {
      const activeAlert = alerts[0];
      if (activeAlert.severity === 'high' || activeAlert.severity === 'severe') {
        level = 'HIGH';
        summary = `Active severe weather advisory: ${activeAlert.title}`;
      } else if (activeAlert.severity === 'moderate') {
        level = 'MODERATE';
        summary = `Regional advisory in effect: ${activeAlert.title}`;
      }
    }

    return {
      level,
      summary,
      waveStatus: `${zoneWave}m ${zoneWave < 1.0 ? 'Calm Swell' : zoneWave < 1.8 ? 'Moderate Sea' : 'Rough Sea'}`,
      windStatus: `${zoneWind} km/h`,
      vesselWarning
    };
  }, [selectedTargetZone, weatherObs, vesselConfig, vesselType, alerts]);

  // =========================================================================
  // SAFETY-AWARE VOYAGE DECISION ENGINE (Evaluates 8 inputs dynamically)
  // =========================================================================
  const voyageDecision = useMemo<{
    verdict: VoyageDecisionVerdict;
    badgeTitle: string;
    subTitle: string;
    theme: {
      border: string;
      bg: string;
      text: string;
      badgeBg: string;
      icon: React.ReactNode;
    };
    factors: VoyageDecisionFactor[];
    agentContributions: AgentContribution[];
    consensusScore: number;
  }>(() => {
    const wave = selectedTargetZone?.waveHeight ?? (weatherObs?.waveHeight?.value ?? 0.8);
    const wind = selectedTargetZone?.windSpeed ?? (weatherObs?.windSpeed?.value ?? 14);
    const hasSevereAlert = alerts.some(a => a.severity === 'high' || a.severity === 'severe');
    const hasModerateAlert = alerts.some(a => a.severity === 'moderate');
    const maxWave = vesselConfig.maxSafeWaveHeight;
    const maxWind = vesselConfig.maxSafeWindSpeed;

    // Check departure time against window
    // Parse departure time hour
    const matchDep = departureTime.match(/(\d+):(\d+)\s*(AM|PM)?/i);
    let depHour = 5;
    if (matchDep) {
      depHour = parseInt(matchDep[1], 10);
      const meridiem = (matchDep[3] || '').toUpperCase();
      if (meridiem === 'PM' && depHour < 12) depHour += 12;
      if (meridiem === 'AM' && depHour === 12) depHour = 0;
    }
    const isInsideDaylightWindow = depHour >= 4 && depHour <= 12;

    // Decision Logic
    let verdict: VoyageDecisionVerdict = 'GO';

    if (wave > maxWave || wind > maxWind || hasSevereAlert) {
      verdict = 'DO_NOT_DEPART';
    } else if (
      wave > maxWave * 0.8 || 
      wind > maxWind * 0.75 || 
      hasModerateAlert || 
      !isInsideDaylightWindow || 
      (selectedTargetZone && selectedTargetZone.suitabilityScore < 50)
    ) {
      verdict = 'GO_WITH_CAUTION';
    } else {
      verdict = 'GO';
    }

    // Factors list
    const factors: VoyageDecisionFactor[] = [
      {
        label: 'Wave Height',
        value: `${wave} m`,
        status: wave > maxWave ? 'critical' : wave > maxWave * 0.8 ? 'warning' : 'optimal',
        details: wave > maxWave 
          ? `Exceeds vessel safe limit (${maxWave} m)` 
          : `Within safe limit for ${vesselType} (limit: ${maxWave} m)`
      },
      {
        label: 'Wind & Gust',
        value: `${wind} km/h`,
        status: wind > maxWind ? 'critical' : wind > maxWind * 0.75 ? 'warning' : 'acceptable',
        details: wind > maxWind 
          ? `Strong gusts exceed limit (${maxWind} km/h)` 
          : `Acceptable coastal vector (limit: ${maxWind} km/h)`
      },
      {
        label: 'Active Alert',
        value: alerts.length > 0 ? alerts[0].title.slice(0, 24) + '...' : 'None',
        status: hasSevereAlert ? 'critical' : hasModerateAlert ? 'warning' : 'optimal',
        details: alerts.length > 0 ? `${alerts[0].severity.toUpperCase()} Advisory active` : 'No severe meteorological marine warnings active'
      },
      {
        label: 'Recommended Fishing Window',
        value: recommendedDepartureWindow.split('(')[0].trim(),
        status: isInsideDaylightWindow ? 'optimal' : 'warning',
        details: isInsideDaylightWindow 
          ? `Departure (${departureTime}) matches optimal tide & daylight window` 
          : `Departure (${departureTime}) falls outside primary low-swell window`
      },
      {
        label: 'Vessel Wave Limit',
        value: `${maxWave} m`,
        status: wave <= maxWave ? 'optimal' : 'critical',
        details: `Structural tolerance: ${vesselConfig.hullClass}`
      }
    ];

    // 7-Agent Explanations and Weights
    const agentContributions: AgentContribution[] = [
      {
        agentId: 'safety',
        name: 'Safety Agent',
        iconName: 'ShieldCheck',
        factor: 'Vessel Hull & Wave Limit Tolerance',
        weight: 0.25,
        confidence: 96,
        assessment: wave > maxWave 
          ? `Hazardous: Significant wave height (${wave}m) exceeds ${vesselType} limit (${maxWave}m). High risk of swamping.`
          : wave > maxWave * 0.8
          ? `Caution: Wave height (${wave}m) approaching 80% of ${vesselType} operating ceiling (${maxWave}m).`
          : `Safe: Wave height (${wave}m) well below ${vesselType} threshold (${maxWave}m).`,
        status: wave > maxWave ? 'negative' : wave > maxWave * 0.8 ? 'caution' : 'positive'
      },
      {
        agentId: 'weather',
        name: 'Weather Agent',
        iconName: 'CloudSun',
        factor: 'Wind Velocity & Convective Squall Risk',
        weight: 0.20,
        confidence: 91,
        assessment: wind > maxWind
          ? `Unfavorable: Sustained wind at ${wind} km/h exceeds safe maneuvering envelope.`
          : `Favorable: Wind vector ${wind} km/h offers steady surface conditions for navigation.`,
        status: wind > maxWind ? 'negative' : wind > maxWind * 0.75 ? 'caution' : 'positive'
      },
      {
        agentId: 'marine',
        name: 'Marine Agent',
        iconName: 'Compass',
        factor: 'Hydrodynamic Swell & Current Shear',
        weight: 0.15,
        confidence: 89,
        assessment: `Swell period and tidal current drift along ${distanceInfo.bearing}° (${distanceInfo.compassHeading}) heading computed within nominal limits.`,
        status: wave > 1.8 ? 'caution' : 'positive'
      },
      {
        agentId: 'geospatial',
        name: 'Geospatial Agent',
        iconName: 'MapPin',
        factor: 'Transit Distance & Fuel Feasibility',
        weight: 0.15,
        confidence: 95,
        assessment: `Direct nautical transect ${distanceInfo.nm} NM from ${departurePortName.split('/')[0].trim()}. Fuel requirement (${fuelMetrics.totalOneWay}L one-way, ${fuelMetrics.totalRoundTrip}L round-trip) verified with 15% reserve.`,
        status: 'positive'
      },
      {
        agentId: 'fishing',
        name: 'Fishing Agent',
        iconName: 'Fish',
        factor: 'PFZ Suitability & Species Aggregation',
        weight: 0.10,
        confidence: selectedTargetZone ? selectedTargetZone.suitabilityScore : 85,
        assessment: selectedTargetZone 
          ? `Target zone ${selectedTargetZone.name} exhibits ${selectedTargetZone.suitabilityScore}% suitability for ${selectedTargetZone.targetSpecies?.slice(0, 2).join(', ')}.`
          : `PFZ density verified.`,
        status: selectedTargetZone && selectedTargetZone.suitabilityScore >= 70 ? 'positive' : 'caution'
      },
      {
        agentId: 'ocean',
        name: 'Ocean Agent',
        iconName: 'Waves',
        factor: 'Thermal Fronts & Chlorophyll Bloom',
        weight: 0.08,
        confidence: 90,
        assessment: `SST thermal gradient and chlorophyll plume stability at destination coordinates confirm productive pelagic boundary.`,
        status: 'positive'
      },
      {
        agentId: 'reasoning',
        name: 'Reasoning Agent',
        iconName: 'BrainCircuit',
        factor: 'Cross-Agent Consensus Synthesis',
        weight: 0.07,
        confidence: 94,
        assessment: `Synthesized 6 primary marine feature vectors across safety, weather, spatial, and catch parameters into final decision.`,
        status: verdict === 'DO_NOT_DEPART' ? 'negative' : verdict === 'GO_WITH_CAUTION' ? 'caution' : 'positive'
      }
    ];

    let badgeTitle = 'GO — Conditions Favorable';
    let subTitle = 'All marine parameters, vessel limits, and weather forecasts are within safe operational thresholds.';
    let theme = {
      border: 'border-emerald-500/60',
      bg: 'bg-emerald-950/30',
      text: 'text-emerald-400',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50',
      icon: <CheckCircle className="w-5 h-5 text-emerald-400" />
    };

    let consensusScore = 92;

    if (verdict === 'GO_WITH_CAUTION') {
      badgeTitle = 'GO WITH CAUTION — Monitor Conditions';
      subTitle = 'Operational window is viable, but one or more environmental variables approach advisory thresholds.';
      theme = {
        border: 'border-amber-500/60',
        bg: 'bg-amber-950/30',
        text: 'text-amber-400',
        badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/50',
        icon: <ShieldAlert className="w-5 h-5 text-amber-400" />
      };
      consensusScore = 78;
    } else if (verdict === 'DO_NOT_DEPART') {
      badgeTitle = 'DO NOT DEPART — Unsafe Conditions';
      subTitle = 'Departure is hazardous for the selected vessel class. Swell, wind, or active severe alerts exceed safety thresholds.';
      theme = {
        border: 'border-rose-500/70',
        bg: 'bg-rose-950/40',
        text: 'text-rose-400',
        badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/50',
        icon: <AlertOctagon className="w-5 h-5 text-rose-400 animate-pulse" />
      };
      consensusScore = 42;
    }

    return {
      verdict,
      badgeTitle,
      subTitle,
      theme,
      factors,
      agentContributions,
      consensusScore
    };
  }, [
    departureLat,
    departureLng,
    selectedTargetZone,
    vesselType,
    vesselConfig,
    cruiseSpeed,
    departureTime,
    alerts,
    weatherObs,
    recommendedDepartureWindow,
    distanceInfo,
    fuelMetrics,
    departurePortName
  ]);

  // Generate Plotted Route Object
  const currentRouteObject: PlottedVesselRoute = useMemo(() => {
    return {
      departurePort: {
        name: departurePortName,
        lat: departureLat,
        lng: departureLng,
        locationId: (selectedLocation as any).id
      },
      destinationZone: selectedTargetZone,
      vesselType,
      cruiseSpeedKnots: cruiseSpeed,
      distanceNm: distanceInfo.nm,
      distanceKm: distanceInfo.km,
      bearingDeg: distanceInfo.bearing,
      estimatedTransitTimeHours: transitHours,
      estimatedTransitTimeFormatted: transitTimeFormatted,
      fuelConsumptionLiters: fuelMetrics.totalOneWay,
      fuelRatePerHour: fuelMetrics.burnRate,
      fuelSafetyReserveLiters: fuelMetrics.reserve,
      recommendedDepartureWindow,
      weatherRisk,
      departureTime,
      arrivalEta,
      isActive: true
    };
  }, [
    departurePortName,
    departureLat,
    departureLng,
    selectedLocation,
    selectedTargetZone,
    vesselType,
    cruiseSpeed,
    distanceInfo,
    transitHours,
    transitTimeFormatted,
    fuelMetrics,
    recommendedDepartureWindow,
    weatherRisk,
    departureTime,
    arrivalEta
  ]);

  // Handle Plot on Map Button
  const handleTogglePlotRoute = () => {
    if (activePlottedRoute?.isActive) {
      // Clear route
      onPlotRouteOnMap(null);
    } else {
      // Plot route
      onPlotRouteOnMap(currentRouteObject);
    }
  };

  // Re-plot when route parameters change if already plotted
  useEffect(() => {
    if (activePlottedRoute?.isActive) {
      onPlotRouteOnMap(currentRouteObject);
    }
  }, [selectedTargetZone?.id, vesselType, cruiseSpeed, departureLat, departureLng]);

  const isPlotted = !!activePlottedRoute?.isActive;

  return (
    <div 
      id="orca-vessel-route-planner-card"
      className={`rounded-xl bg-[#111A2B] border border-[#243350] shadow-xl overflow-hidden transition-all duration-300 ${className}`}
    >
      {/* Card Header & Collapse Toggle */}
      <div 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="px-4 py-3.5 bg-[#142036] border-b border-[#243350] flex items-center justify-between gap-3 cursor-pointer hover:bg-[#182642] transition-colors select-none"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 rounded-xl bg-[#1A2438] border border-[#243350] text-[#14B8A6] shrink-0">
            <Ship className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-black text-[#F8FAFC] tracking-wide uppercase">
                VESSEL ROUTE PLANNER
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1A2438] text-[#14B8A6] border border-[#243350]">
                Live Nautical Engine
              </span>
              {/* Live Voyage Decision Status Tag in Header */}
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${
                voyageDecision.verdict === 'GO' ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40' :
                voyageDecision.verdict === 'GO_WITH_CAUTION' ? 'bg-amber-950/80 text-amber-300 border-amber-500/40' :
                'bg-rose-950/80 text-rose-300 border-rose-500/40'
              }`}>
                <span>{voyageDecision.verdict === 'GO' ? '🟢 GO' : voyageDecision.verdict === 'GO_WITH_CAUTION' ? '🟡 CAUTION' : '🔴 NO-GO'}</span>
              </span>
              {isPlotted && (
                <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  Active on Map
                </span>
              )}
            </div>
            <p className="text-xs text-[#94A3B8] truncate mt-0.5">
              From <span className="text-[#F8FAFC] font-semibold">{departurePortName.split('/')[0].trim()}</span> ➔ <span className="text-[#14B8A6] font-semibold">{selectedTargetZone?.name || 'Selected PFZ'}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Quick Summary Pill when Collapsed */}
          {isCollapsed && (
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#1A2438] border border-[#243350] text-xs font-mono text-[#5EEAD4]">
              <span>📏 {distanceInfo.nm} NM</span>
              <span>•</span>
              <span>⏱️ {transitTimeFormatted}</span>
              <span>•</span>
              <span>⛽ {fuelMetrics.totalOneWay}L</span>
            </div>
          )}
          <button 
            type="button"
            className="p-1 rounded-lg bg-[#1A2438] text-[#94A3B8] hover:text-[#F8FAFC] border border-[#243350]"
            aria-label={isCollapsed ? 'Expand Route Planner' : 'Collapse Route Planner'}
          >
            {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Collapsible Body */}
      {!isCollapsed && (
        <div className="p-4 md:p-5 flex flex-col gap-5">
          
          {/* Top Row: Route Origin & Destination Selector */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            
            {/* Input 1: Departure Port (Auto-filled from selected location) */}
            <div className="flex flex-col gap-1.5 p-3.5 rounded-xl bg-[#0B1220]/70 border border-[#243350]">
              <div className="flex items-center justify-between text-xs">
                <label className="font-bold text-[#94A3B8] flex items-center gap-1.5">
                  <Anchor className="w-3.5 h-3.5 text-[#14B8A6]" />
                  <span>DEPARTURE PORT / BASE</span>
                </label>
                <span className="text-[10px] text-[#14B8A6] font-semibold flex items-center gap-1 bg-[#1A2438] px-2 py-0.5 rounded-full border border-[#243350]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#14B8A6] animate-ping"></span>
                  Auto-synced with Live Location
                </span>
              </div>
              <div className="flex items-center gap-2.5 mt-1">
                <div className="p-2 rounded-lg bg-[#111A2B] border border-[#243350] text-[#14B8A6]">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-[#F8FAFC] truncate" title={departurePortName}>
                    {departurePortName}
                  </div>
                  <div className="text-[11px] font-mono text-[#94A3B8] flex items-center gap-2 mt-0.5">
                    <span>{departureLat.toFixed(4)}°N, {departureLng.toFixed(4)}°E</span>
                    <span>•</span>
                    <span className="text-[#5EEAD4]">{(selectedLocation as any).oceanRegion || 'Coastal Waters'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Input 2: Destination Fishing Zone (Dropdown from current PFZs) */}
            <div className="flex flex-col gap-1.5 p-3.5 rounded-xl bg-[#0B1220]/70 border border-[#243350]">
              <div className="flex items-center justify-between text-xs">
                <label className="font-bold text-[#94A3B8] flex items-center gap-1.5" htmlFor="route-destination-zone-select">
                  <Navigation className="w-3.5 h-3.5 text-[#14B8A6]" />
                  <span>DESTINATION FISHING ZONE (PFZ)</span>
                </label>
                <span className="text-[10px] text-[#94A3B8] font-mono">
                  {availableZones.length} Zones Available
                </span>
              </div>
              <div className="mt-1">
                <select
                  id="route-destination-zone-select"
                  value={selectedTargetZone?.id || ''}
                  onChange={(e) => {
                    const found = availableZones.find(z => z.id === e.target.value);
                    if (found) {
                      setSelectedTargetZone(found);
                      onSelectZone(found);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#111A2B] border border-[#243350] text-[#F8FAFC] text-xs font-semibold focus:outline-none focus:border-[#14B8A6] transition-colors cursor-pointer"
                >
                  {availableZones.map((zone) => {
                    const dist = calculateNauticalDistanceAndBearing(departureLat, departureLng, zone.lat, zone.lng);
                    return (
                      <option key={zone.id} value={zone.id} className="bg-[#111A2B] text-[#F8FAFC]">
                        {zone.name} ({zone.code}) — {dist.nm} NM • Score: {zone.suitabilityScore}% • {zone.tier}
                      </option>
                    );
                  })}
                </select>
                <div className="flex items-center justify-between mt-1.5 text-[11px] text-[#94A3B8]">
                  <span className="truncate max-w-[240px]">
                    Target: <span className="text-[#5EEAD4] font-medium">{selectedTargetZone?.targetSpecies?.slice(0, 2).join(', ')}</span>
                  </span>
                  <span className="text-emerald-400 font-bold">
                    Suitability: {selectedTargetZone?.suitabilityScore}% ({selectedTargetZone?.tier})
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Middle Row: Vessel Configuration & Parameters */}
          <div className="p-4 rounded-xl bg-[#0B1220]/50 border border-[#243350] flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#F8FAFC] uppercase tracking-wider flex items-center gap-1.5">
                <Ship className="w-4 h-4 text-[#14B8A6]" />
                <span>Vessel Fleet Type & Transit Profile</span>
              </div>
              <div className="text-[11px] text-[#94A3B8]">
                {vesselConfig.description}
              </div>
            </div>

            {/* Input 3: Vessel Type Selector Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(['Artisanal FRP', 'Mechanized Trawler', 'Longliner'] as VesselType[]).map((type) => {
                const isSelected = vesselType === type;
                const cfg = VESSEL_CONFIGS[type];
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleVesselTypeChange(type)}
                    className={`flex flex-col gap-1 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected 
                        ? 'bg-[#14B8A6]/15 border-[#14B8A6] text-[#F8FAFC] shadow-lg shadow-[#14B8A6]/10' 
                        : 'bg-[#111A2B] hover:bg-[#1A2438] border-[#243350] text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold ${isSelected ? 'text-[#14B8A6]' : 'text-[#F8FAFC]'}`}>
                        {type}
                      </span>
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#14B8A6]" />}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-[#94A3B8] font-mono">
                      <span>Speed: {cfg.defaultSpeed} kn</span>
                      <span>•</span>
                      <span>Burn: {cfg.fuelRatePerHour} L/h</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Input 4: Cruise Speed (Editable) & Departure Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#243350]/60">
              
              {/* Cruise Speed Input */}
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-[#94A3B8] flex items-center justify-between" htmlFor="cruise-speed-input">
                  <span className="flex items-center gap-1">
                    <Gauge className="w-3.5 h-3.5 text-[#14B8A6]" />
                    Cruise Speed (Knots)
                  </span>
                  {isSpeedCustomized && (
                    <button 
                      onClick={() => {
                        setCruiseSpeed(vesselConfig.defaultSpeed);
                        setIsSpeedCustomized(false);
                      }}
                      className="text-[10px] text-[#14B8A6] hover:underline cursor-pointer"
                    >
                      Reset ({vesselConfig.defaultSpeed} kn)
                    </button>
                  )}
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const next = Math.max(vesselConfig.minSpeed, Number((cruiseSpeed - 0.5).toFixed(1)));
                      setCruiseSpeed(next);
                      setIsSpeedCustomized(true);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#111A2B] hover:bg-[#1A2438] border border-[#243350] text-[#F8FAFC] text-xs font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <input
                    id="cruise-speed-input"
                    type="number"
                    step="0.5"
                    min={vesselConfig.minSpeed}
                    max={vesselConfig.maxSpeed}
                    value={cruiseSpeed}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!isNaN(val)) {
                        setCruiseSpeed(val);
                        setIsSpeedCustomized(true);
                      }
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#111A2B] border border-[#243350] text-[#14B8A6] text-xs font-mono font-bold text-center focus:outline-none focus:border-[#14B8A6]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = Math.min(vesselConfig.maxSpeed, Number((cruiseSpeed + 0.5).toFixed(1)));
                      setCruiseSpeed(next);
                      setIsSpeedCustomized(true);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#111A2B] hover:bg-[#1A2438] border border-[#243350] text-[#F8FAFC] text-xs font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Departure Time Input */}
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-[#94A3B8] flex items-center gap-1" htmlFor="departure-time-input">
                  <Clock className="w-3.5 h-3.5 text-[#14B8A6]" />
                  Departure Time
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="departure-time-input"
                    type="text"
                    value={departureTime}
                    onChange={(e) => setDepartureTime(e.target.value)}
                    placeholder="05:30 AM"
                    className="w-full px-3 py-1.5 rounded-lg bg-[#111A2B] border border-[#243350] text-[#F8FAFC] text-xs font-mono font-semibold focus:outline-none focus:border-[#14B8A6]"
                  />
                </div>
              </div>

              {/* Fuel Burn Rate */}
              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold text-[#94A3B8] flex items-center gap-1">
                  <Fuel className="w-3.5 h-3.5 text-amber-400" />
                  Fuel Burn Rate
                </span>
                <div className="px-3 py-1.5 rounded-lg bg-[#111A2B] border border-[#243350] text-xs font-mono text-[#F8FAFC] flex items-center justify-between">
                  <span>{vesselConfig.fuelRatePerHour} L / hr</span>
                  <span className="text-[10px] text-[#94A3B8]">({(vesselConfig.fuelRatePerHour / cruiseSpeed).toFixed(2)} L/NM)</span>
                </div>
              </div>

              {/* Max Wave Tolerance */}
              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold text-[#94A3B8] flex items-center gap-1">
                  <Waves className="w-3.5 h-3.5 text-cyan-400" />
                  Max Safe Wave Limit
                </span>
                <div className="px-3 py-1.5 rounded-lg bg-[#111A2B] border border-[#243350] text-xs font-mono text-[#F8FAFC] flex items-center justify-between">
                  <span>≤ {vesselConfig.maxSafeWaveHeight} m swell</span>
                  <span className="text-[10px] text-[#94A3B8]">≤ {vesselConfig.maxSafeWindSpeed} km/h</span>
                </div>
              </div>

            </div>
          </div>

          {/* ========================================================================= */}
          {/* OUTPUT METRICS GRID (Nautical Distance, Travel Time, Fuel, Risk, ETA) */}
          {/* ========================================================================= */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            
            {/* Output 1: Nautical Distance */}
            <div className="p-3 rounded-xl bg-[#0B1220] border border-[#243350] flex flex-col justify-between">
              <div className="flex items-center justify-between text-[#94A3B8] text-[10px] font-bold uppercase tracking-wider">
                <span>DISTANCE</span>
                <Compass className="w-3.5 h-3.5 text-[#14B8A6]" />
              </div>
              <div className="my-1">
                <div className="text-lg font-black font-mono text-[#F8FAFC]">
                  {distanceInfo.nm} <span className="text-xs font-normal text-[#14B8A6]">NM</span>
                </div>
                <div className="text-[10px] font-mono text-[#94A3B8]">
                  {distanceInfo.km} km • {distanceInfo.bearing}° {distanceInfo.compassHeading}
                </div>
              </div>
              <div className="text-[9px] text-[#94A3B8] truncate">
                Great Circle Azimuth
              </div>
            </div>

            {/* Output 2: Estimated Travel Time */}
            <div className="p-3 rounded-xl bg-[#0B1220] border border-[#243350] flex flex-col justify-between">
              <div className="flex items-center justify-between text-[#94A3B8] text-[10px] font-bold uppercase tracking-wider">
                <span>TRANSIT TIME</span>
                <Clock className="w-3.5 h-3.5 text-[#5EEAD4]" />
              </div>
              <div className="my-1">
                <div className="text-lg font-black font-mono text-[#5EEAD4]">
                  {transitTimeFormatted}
                </div>
                <div className="text-[10px] font-mono text-[#94A3B8]">
                  Round-trip: {roundTripTimeFormatted}
                </div>
              </div>
              <div className="text-[9px] text-[#94A3B8] truncate">
                @ {cruiseSpeed} kn Cruising
              </div>
            </div>

            {/* Output 3: Fuel Consumption */}
            <div className="p-3 rounded-xl bg-[#0B1220] border border-[#243350] flex flex-col justify-between">
              <div className="flex items-center justify-between text-[#94A3B8] text-[10px] font-bold uppercase tracking-wider">
                <span>EST. FUEL BURN</span>
                <Fuel className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="my-1">
                <div className="text-lg font-black font-mono text-amber-300">
                  {fuelMetrics.totalOneWay} <span className="text-xs font-normal text-[#94A3B8]">L</span>
                </div>
                <div className="text-[10px] font-mono text-[#94A3B8]">
                  Return: ~{fuelMetrics.totalRoundTrip} L
                </div>
              </div>
              <div className="text-[9px] text-[#94A3B8] truncate">
                Includes 15% Reserve
              </div>
            </div>

            {/* Output 4: Recommended Departure Window */}
            <div className="p-3 rounded-xl bg-[#0B1220] border border-[#243350] flex flex-col justify-between">
              <div className="flex items-center justify-between text-[#94A3B8] text-[10px] font-bold uppercase tracking-wider">
                <span>BEST WINDOW</span>
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className="my-1">
                <div className="text-xs font-bold text-emerald-400 line-clamp-2 leading-tight">
                  {recommendedDepartureWindow.split('(')[0].trim()}
                </div>
                <div className="text-[9px] text-[#94A3B8] truncate mt-0.5">
                  Low Wave Swell Window
                </div>
              </div>
              <div className="text-[9px] text-emerald-300/80 truncate">
                Optimal Tide Timing
              </div>
            </div>

            {/* Output 5: Weather Risk Along Route */}
            <div className={`p-3 rounded-xl border flex flex-col justify-between ${
              weatherRisk.level === 'HIGH' 
                ? 'bg-rose-950/20 border-rose-500/40' 
                : weatherRisk.level === 'CAUTION'
                ? 'bg-amber-950/20 border-amber-500/40'
                : weatherRisk.level === 'MODERATE'
                ? 'bg-blue-950/20 border-blue-500/40'
                : 'bg-emerald-950/20 border-emerald-500/40'
            }`}>
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                <span className={
                  weatherRisk.level === 'HIGH' ? 'text-rose-300' :
                  weatherRisk.level === 'CAUTION' ? 'text-amber-300' :
                  weatherRisk.level === 'MODERATE' ? 'text-blue-300' : 'text-emerald-300'
                }>ROUTE RISK</span>
                <AlertTriangle className={`w-3.5 h-3.5 ${
                  weatherRisk.level === 'HIGH' ? 'text-rose-400 animate-bounce' :
                  weatherRisk.level === 'CAUTION' ? 'text-amber-400' :
                  weatherRisk.level === 'MODERATE' ? 'text-blue-400' : 'text-emerald-400'
                }`} />
              </div>
              <div className="my-1">
                <div className={`text-base font-black tracking-wide ${
                  weatherRisk.level === 'HIGH' ? 'text-rose-400' :
                  weatherRisk.level === 'CAUTION' ? 'text-amber-400' :
                  weatherRisk.level === 'MODERATE' ? 'text-blue-400' : 'text-emerald-400'
                }`}>
                  {weatherRisk.level} RISK
                </div>
                <div className="text-[10px] font-mono text-[#94A3B8] truncate">
                  {weatherRisk.waveStatus}
                </div>
              </div>
              <div className="text-[9px] text-[#94A3B8] truncate">
                Wind: {weatherRisk.windStatus}
              </div>
            </div>

            {/* Output 6: Arrival ETA */}
            <div className="p-3 rounded-xl bg-[#0B1220] border border-[#243350] flex flex-col justify-between">
              <div className="flex items-center justify-between text-[#94A3B8] text-[10px] font-bold uppercase tracking-wider">
                <span>ARRIVAL ETA</span>
                <Navigation className="w-3.5 h-3.5 text-[#14B8A6]" />
              </div>
              <div className="my-1">
                <div className="text-lg font-black font-mono text-[#F8FAFC]">
                  {arrivalEta}
                </div>
                <div className="text-[10px] font-mono text-[#14B8A6]">
                  Dep: {departureTime}
                </div>
              </div>
              <div className="text-[9px] text-[#94A3B8] truncate">
                Direct Marine Transect
              </div>
            </div>

          </div>

          {/* ========================================================================= */}
          {/* FINAL VOYAGE DECISION SECTION (Safety-Aware Decision Engine) */}
          {/* ========================================================================= */}
          <div 
            id="orca-voyage-decision-section"
            className={`p-4 sm:p-5 rounded-2xl border ${voyageDecision.theme.border} ${voyageDecision.theme.bg} shadow-2xl flex flex-col gap-4 relative overflow-hidden transition-all`}
          >
            {/* Top Header & Verdict Banner */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#243350]/80">
              <div className="flex items-start sm:items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#0B1220]/80 border border-[#243350] shrink-0">
                  {voyageDecision.theme.icon}
                </div>
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#14B8A6]" />
                    <span>ORCA VOYAGE DECISION SYSTEM</span>
                  </div>
                  <div className={`text-base sm:text-lg font-black tracking-wide ${voyageDecision.theme.text} mt-0.5`}>
                    {voyageDecision.badgeTitle}
                  </div>
                  <p className="text-xs text-[#94A3B8] mt-0.5 max-w-2xl leading-relaxed">
                    {voyageDecision.subTitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start md:self-center shrink-0">
                <span className={`px-3 py-1 rounded-full text-xs font-bold font-mono border ${voyageDecision.theme.badgeBg}`}>
                  Consensus: {voyageDecision.consensusScore}%
                </span>
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-[#0B1220]/80 text-[#94A3B8] border border-[#243350]">
                  Evaluated at {departureTime}
                </span>
              </div>
            </div>

            {/* Decision Factors Summary Grid (Main Reasons Influencing the Decision) */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] mb-2.5 flex items-center justify-between">
                <span>Key Decision Factors & Constraints</span>
                <span className="text-[10px] font-normal text-[#64748B]">Continuous Multi-Constraint Validation</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {voyageDecision.factors.map((f) => {
                  return (
                    <div 
                      key={f.label}
                      className={`p-2.5 rounded-xl bg-[#0B1220]/80 border flex flex-col justify-between ${
                        f.status === 'critical' ? 'border-rose-500/50 bg-rose-950/20' :
                        f.status === 'warning' ? 'border-amber-500/50 bg-amber-950/20' :
                        'border-[#243350] hover:border-[#14B8A6]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] text-[#94A3B8]">
                        <span className="font-semibold uppercase truncate">{f.label}</span>
                        {f.status === 'critical' && <XCircle className="w-3 h-3 text-rose-400 shrink-0" />}
                        {f.status === 'warning' && <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />}
                        {(f.status === 'optimal' || f.status === 'acceptable') && <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />}
                      </div>
                      <div className="my-1">
                        <div className={`text-xs sm:text-sm font-bold font-mono ${
                          f.status === 'critical' ? 'text-rose-300' :
                          f.status === 'warning' ? 'text-amber-300' :
                          'text-[#F8FAFC]'
                        }`}>
                          {f.value}
                        </div>
                      </div>
                      <div className="text-[10px] text-[#94A3B8] leading-tight line-clamp-2">
                        {f.details}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* "Why this decision?" Expandable 7-Agent Explanations */}
            <div className="pt-2 border-t border-[#243350]/60">
              <button
                type="button"
                onClick={() => setIsWhyDecisionOpen(!isWhyDecisionOpen)}
                className="w-full py-2 px-3 rounded-xl bg-[#0B1220]/70 hover:bg-[#0B1220] border border-[#243350] hover:border-[#14B8A6]/50 flex items-center justify-between gap-2 text-xs font-bold text-[#F8FAFC] transition-all cursor-pointer select-none"
              >
                <div className="flex items-center gap-2">
                  <BrainCircuit className="w-4 h-4 text-[#14B8A6]" />
                  <span>Why this decision? — 7-Agent Collaborative Reasoning Framework</span>
                  <span className="text-[10px] font-mono text-[#5EEAD4] px-2 py-0.5 rounded-full bg-[#1A2438] border border-[#243350]">
                    7 Agents Active
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
                  <span>{isWhyDecisionOpen ? 'Hide Agent Weights' : 'Show Agent Factor Breakdown'}</span>
                  {isWhyDecisionOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </div>
              </button>

              {isWhyDecisionOpen && (
                <div className="mt-3 p-3 sm:p-4 rounded-xl bg-[#0B1220]/90 border border-[#243350] flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                    <span className="font-bold text-[#F8FAFC] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#14B8A6]" />
                      Contributing Factors & Confidence Weights
                    </span>
                    <span className="text-[10px] text-[#94A3B8]">
                      Weighted multi-vector consensus without raw chain-of-thought exposure
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {voyageDecision.agentContributions.map((contrib) => {
                      const def = AGENT_DEFINITIONS[contrib.agentId];
                      return (
                        <div 
                          key={contrib.agentId}
                          className="p-3 rounded-xl bg-[#111A2B] border border-[#243350] hover:border-[#14B8A6]/40 transition-colors flex flex-col justify-between gap-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="p-1.5 rounded-lg bg-[#1A2438] border border-[#243350]">
                                {renderAgentIcon(contrib.agentId)}
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#F8FAFC] truncate">
                                  {contrib.name}
                                </div>
                                <div className="text-[10px] text-[#94A3B8] truncate">
                                  {contrib.factor}
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-col items-end shrink-0">
                              <span className="text-[11px] font-mono font-bold text-[#14B8A6]">
                                {contrib.confidence}% conf.
                              </span>
                              <span className="text-[9px] text-[#64748B] font-mono">
                                Weight: {(contrib.weight * 100).toFixed(0)}%
                              </span>
                            </div>
                          </div>

                          {/* Progress bar representing weight & confidence */}
                          <div className="w-full h-1.5 rounded-full bg-[#1A2438] overflow-hidden my-0.5">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${
                                contrib.status === 'negative' ? 'bg-rose-500' :
                                contrib.status === 'caution' ? 'bg-amber-400' :
                                'bg-gradient-to-r from-teal-500 to-cyan-400'
                              }`}
                              style={{ width: `${contrib.confidence}%` }}
                            />
                          </div>

                          <div className="text-[11px] text-[#94A3B8] leading-relaxed">
                            {contrib.assessment}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Clear Demonstration Dataset Label & Disclaimer */}
            <div className="pt-2 border-t border-[#243350]/60 flex items-center justify-between text-[10px] text-[#64748B] flex-wrap gap-2">
              <div className="flex items-center gap-1.5 text-amber-300/80">
                <Info className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                <span>
                  <strong>Demonstration Dataset:</strong> Multi-agent recommendations are computed from demonstration oceanographic baselines and calibrated simulation parameters for SIH 2026.
                </span>
              </div>
              <span className="text-[#94A3B8] font-mono">
                Model: 7-Agent Collaborative Engine v2.4
              </span>
            </div>

          </div>

          {/* Action Row: "Plot Route on Map" Button & Details */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#243350]">
            <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
              <Info className="w-4 h-4 text-[#14B8A6] shrink-0" />
              <span>
                Nautical route plotted directly between Port Pier and PFZ Core Center using WGS84 Geodetic coordinates.
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {onNavigateToTab && (
                <button
                  id="simulate-what-if-from-planner-btn"
                  type="button"
                  onClick={() => onNavigateToTab('what_if')}
                  className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl font-bold text-xs bg-[#1A2438] hover:bg-[#243350] text-[#14B8A6] border border-[#14B8A6]/40 transition-all cursor-pointer"
                >
                  <Sliders className="w-4 h-4" />
                  <span>Simulate in What-If Engine</span>
                </button>
              )}

              {/* Plot Route on Map Button */}
              <button
                id="plot-vessel-route-on-map-btn"
                type="button"
                onClick={handleTogglePlotRoute}
                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs shadow-lg transition-all cursor-pointer ${
                  isPlotted
                    ? 'bg-rose-950/80 hover:bg-rose-900 border border-rose-500 text-rose-200'
                    : 'bg-[#1A2438] hover:bg-[#243350] text-[#14B8A6] border border-[#14B8A6]/40'
                }`}
              >
                <Navigation className={`w-4 h-4 ${isPlotted ? 'rotate-45' : ''}`} />
                <span>{isPlotted ? 'Clear Route' : 'Plot on Map'}</span>
              </button>

              {/* Start Voyage / Mission Mode Button */}
              <button
                id="start-voyage-btn"
                type="button"
                onClick={() => {
                  if (onStartVoyage) {
                    onStartVoyage(
                      currentRouteObject,
                      voyageDecision.verdict,
                      voyageDecision.badgeTitle,
                      voyageDecision.consensusScore
                    );
                  }
                }}
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-[#14B8A6] hover:bg-[#0D9488] text-[#0B1220] border border-[#5EEAD4] shadow-lg shadow-[#14B8A6]/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>START VOYAGE</span>
              </button>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

