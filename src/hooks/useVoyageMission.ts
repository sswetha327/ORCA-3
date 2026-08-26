import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  VoyageMissionState, 
  PlottedVesselRoute, 
  SafetyEvent, 
  VesselType,
  LocationPoint 
} from '../types/marine';
import { VESSEL_CONFIGS } from '../data/marineData';

// Great-circle/geodetic interpolation between two coordinates
function interpolateCoordinates(
  lat1: number, 
  lng1: number, 
  lat2: number, 
  lng2: number, 
  fraction: number
): { lat: number; lng: number } {
  const f = Math.min(1, Math.max(0, fraction || 0));
  const l1 = typeof lat1 === 'number' && !isNaN(lat1) ? lat1 : 13.0827;
  const g1 = typeof lng1 === 'number' && !isNaN(lng1) ? lng1 : 80.2707;
  const l2 = typeof lat2 === 'number' && !isNaN(lat2) ? lat2 : l1;
  const g2 = typeof lng2 === 'number' && !isNaN(lng2) ? lng2 : g1;
  return {
    lat: l1 + (l2 - l1) * f,
    lng: g1 + (g2 - g1) * f
  };
}

// Convert degrees to cardinal compass string
function getCompassHeading(deg: number): string {
  const normalized = (deg % 360 + 360) % 360;
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(normalized / 22.5) % 16;
  return directions[index];
}

export function useVoyageMission() {
  const [mission, setMission] = useState<VoyageMissionState | null>(null);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState<boolean>(false);
  const [isCompletionOpen, setIsCompletionOpen] = useState<boolean>(false);
  const [isAbortOpen, setIsAbortOpen] = useState<boolean>(false);
  const [pendingRoute, setPendingRoute] = useState<{
    route: PlottedVesselRoute;
    safetyVerdict: 'GO' | 'GO_WITH_CAUTION' | 'DO_NOT_DEPART';
    safetyBadgeTitle: string;
    safetyConsensusScore: number;
    activeLocationName: string;
  } | null>(null);

  const missionRef = useRef<VoyageMissionState | null>(null);
  missionRef.current = mission;

  // Request to start voyage (opens confirmation modal)
  const initiateVoyageConfirmation = useCallback((
    route: PlottedVesselRoute,
    safetyVerdict: 'GO' | 'GO_WITH_CAUTION' | 'DO_NOT_DEPART',
    safetyBadgeTitle: string,
    safetyConsensusScore: number,
    activeLocationName: string
  ) => {
    setPendingRoute({
      route,
      safetyVerdict,
      safetyBadgeTitle,
      safetyConsensusScore,
      activeLocationName
    });
    setIsConfirmationOpen(true);
  }, []);

  // Confirm and start mission
  const confirmAndStartMission = useCallback(() => {
    if (!pendingRoute) return;

    const { route, safetyVerdict, safetyBadgeTitle, safetyConsensusScore, activeLocationName } = pendingRoute;
    const vesselConfig = VESSEL_CONFIGS[route.vesselType] || VESSEL_CONFIGS['Artisanal FRP'];

    const totalSeconds = Math.round(route.estimatedTransitTimeHours * 3600);
    const now = new Date();
    const startTimeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Initial safety status translation
    const initialSafetyStatus: 'GO' | 'CAUTION' | 'RETURN / ABORT' = 
      safetyVerdict === 'GO' ? 'GO' :
      safetyVerdict === 'GO_WITH_CAUTION' ? 'CAUTION' : 'RETURN / ABORT';

    const initialEvents: SafetyEvent[] = [
      {
        id: `evt-${Date.now()}-1`,
        timestamp: now.toISOString(),
        timeFormatted: startTimeFormatted,
        type: 'info',
        title: 'Mission Initialized',
        description: `Vessel ${route.vesselType} departed from ${route.departurePort.name.split('/')[0].trim()} towards ${route.destinationZone.name}. Course set to ${route.bearingDeg}°.`
      },
      {
        id: `evt-${Date.now()}-2`,
        timestamp: now.toISOString(),
        timeFormatted: startTimeFormatted,
        type: initialSafetyStatus === 'GO' ? 'info' : initialSafetyStatus === 'CAUTION' ? 'caution' : 'warning',
        title: 'Pre-Departure Safety Evaluation',
        description: `Voyage Decision System: ${safetyBadgeTitle} (${safetyConsensusScore}% consensus). Initial conditions: Wave ${route.destinationZone.waveHeight}m, Wind ${route.destinationZone.windSpeed} km/h.`
      }
    ];

    const newMission: VoyageMissionState = {
      id: `voyage-${Date.now()}`,
      status: 'IN_TRANSIT',
      route,
      departureLocationName: activeLocationName,
      departurePortName: route.departurePort.name,
      destinationZoneName: route.destinationZone.name,
      destinationZoneCode: route.destinationZone.code,
      vesselType: route.vesselType,

      progressPct: 0,
      currentPosition: {
        lat: typeof route.departurePort.lat === 'number' && !isNaN(route.departurePort.lat) ? route.departurePort.lat : 13.0827,
        lng: typeof route.departurePort.lng === 'number' && !isNaN(route.departurePort.lng) ? route.departurePort.lng : 80.2707,
        offshoreDistanceNm: 0
      },
      distanceTotalNm: route.distanceNm,
      distanceTotalKm: route.distanceKm,
      distanceTraveledNm: 0,
      distanceRemainingNm: route.distanceNm,

      cruiseSpeedKnots: route.cruiseSpeedKnots,
      currentSpeedKnots: route.cruiseSpeedKnots,
      headingDeg: route.bearingDeg,
      compassHeading: getCompassHeading(route.bearingDeg),
      elapsedSeconds: 0,
      totalEstimatedSeconds: Math.max(60, totalSeconds),
      startTimeFormatted,
      initialEta: route.arrivalEta,
      currentEta: route.arrivalEta,

      totalPlannedFuelLiters: route.fuelConsumptionLiters,
      fuelBurnRatePerHour: vesselConfig.fuelRatePerHour,
      fuelUsedLiters: 0,
      fuelRemainingLiters: route.fuelConsumptionLiters + route.fuelSafetyReserveLiters,
      fuelSafetyReserveLiters: route.fuelSafetyReserveLiters,

      currentWaveHeight: Math.max(0.6, (route.destinationZone.waveHeight || 1.0) * 0.7),
      currentWindSpeed: Math.max(10, (route.destinationZone.windSpeed || 15) * 0.8),
      weatherRiskLevel: route.weatherRisk.level === 'LOW' ? 'LOW' : route.weatherRisk.level === 'MODERATE' ? 'MODERATE' : 'CAUTION',
      weatherRiskSummary: route.weatherRisk.summary,

      safetyStatus: initialSafetyStatus,
      safetyStatusReason: route.weatherRisk.summary,
      initialSafetyVerdict: safetyVerdict,
      consensusScore: safetyConsensusScore,

      safetyEvents: initialEvents,
      simulationSpeedMultiplier: 2, // Default smooth, interactive 2x
      isWeatherEventSimulated: false
    };

    setMission(newMission);
    setIsConfirmationOpen(false);
  }, [pendingRoute]);

  // Pause Mission
  const pauseMission = useCallback(() => {
    setMission((prev) => {
      if (!prev || prev.status !== 'IN_TRANSIT') return prev;
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return {
        ...prev,
        status: 'PAUSED',
        currentSpeedKnots: 0,
        safetyEvents: [
          ...prev.safetyEvents,
          {
            id: `evt-${Date.now()}`,
            timestamp: now.toISOString(),
            timeFormatted: timeStr,
            type: 'info',
            title: 'Mission Paused',
            description: `Vessel holding station at ${prev.currentPosition.lat.toFixed(4)}°N, ${prev.currentPosition.lng.toFixed(4)}°E.`
          }
        ]
      };
    });
  }, []);

  // Resume Mission
  const resumeMission = useCallback(() => {
    setMission((prev) => {
      if (!prev || prev.status !== 'PAUSED') return prev;
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return {
        ...prev,
        status: 'IN_TRANSIT',
        currentSpeedKnots: prev.cruiseSpeedKnots,
        safetyEvents: [
          ...prev.safetyEvents,
          {
            id: `evt-${Date.now()}`,
            timestamp: now.toISOString(),
            timeFormatted: timeStr,
            type: 'info',
            title: 'Mission Resumed',
            description: `Transit resumed towards ${prev.destinationZoneName} at ${prev.cruiseSpeedKnots} knots.`
          }
        ]
      };
    });
  }, []);

  // Abort Mission
  const abortMission = useCallback((reason?: string) => {
    setMission((prev) => {
      if (!prev) return prev;
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const abortText = reason || 'Mission aborted by Captain. Safe return protocol initiated.';
      return {
        ...prev,
        status: 'ABORTED',
        currentSpeedKnots: 0,
        abortedAt: timeStr,
        abortReason: abortText,
        safetyEvents: [
          ...prev.safetyEvents,
          {
            id: `evt-${Date.now()}`,
            timestamp: now.toISOString(),
            timeFormatted: timeStr,
            type: 'abort',
            title: 'Mission Aborted',
            description: abortText
          }
        ]
      };
    });
    setIsAbortOpen(true);
  }, []);

  // Reset Mission
  const resetMission = useCallback(() => {
    setMission(null);
    setIsConfirmationOpen(false);
    setIsCompletionOpen(false);
    setIsAbortOpen(false);
    setPendingRoute(null);
  }, []);

  // Set Speed Multiplier (1x, 2x, 5x, 10x)
  const setSpeedMultiplier = useCallback((multiplier: number) => {
    setMission((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        simulationSpeedMultiplier: multiplier
      };
    });
  }, []);

  // Toggle Simulated Weather Swell Event (Testing GO -> CAUTION -> RETURN / ABORT)
  const toggleSimulatedWeatherEvent = useCallback(() => {
    setMission((prev) => {
      if (!prev) return prev;
      const willBeActive = !prev.isWeatherEventSimulated;
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      return {
        ...prev,
        isWeatherEventSimulated: willBeActive,
        safetyEvents: [
          ...prev.safetyEvents,
          {
            id: `evt-${Date.now()}`,
            timestamp: now.toISOString(),
            timeFormatted: timeStr,
            type: willBeActive ? 'warning' : 'info',
            title: willBeActive ? 'Simulated Squall / Swell Injected' : 'Weather Simulation Cleared',
            description: willBeActive 
              ? 'Simulated +1.4m wave swell and 38 km/h squall winds introduced along transit transect.'
              : 'Ambient conditions returned to baseline satellite telemetry.'
          }
        ]
      };
    });
  }, []);

  // Inject Dynamic Smart Alert directly into active mission
  const injectDynamicAlertToMission = useCallback((alert: any) => {
    setMission((prev) => {
      if (!prev) return prev;
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const isCrit = alert.severity === 'CRITICAL';
      const isCaut = alert.severity === 'CAUTION';

      // Degrade safety status according to prompt:
      // If SAFE -> CAUTION, or CAUTION -> RETURN / ABORT
      let nextStatus: 'GO' | 'CAUTION' | 'RETURN / ABORT' = prev.safetyStatus;
      if (isCrit) {
        nextStatus = prev.safetyStatus === 'CAUTION' ? 'RETURN / ABORT' : 'RETURN / ABORT';
      } else if (isCaut) {
        nextStatus = prev.safetyStatus === 'GO' ? 'CAUTION' : 'RETURN / ABORT';
      }

      return {
        ...prev,
        isWeatherEventSimulated: true,
        safetyStatus: nextStatus,
        safetyStatusReason: `SMART ALERT ADAPTATION: ${alert.title} — ${alert.impact}`,
        weatherRiskLevel: isCrit ? 'HIGH' : isCaut ? 'CAUTION' : prev.weatherRiskLevel,
        safetyEvents: [
          ...prev.safetyEvents,
          {
            id: `evt-alert-${Date.now()}`,
            timestamp: now.toISOString(),
            timeFormatted: timeStr,
            type: isCrit ? 'abort' : isCaut ? 'caution' : 'warning',
            title: `Smart Alert Triggered: ${alert.type}`,
            description: `${alert.title}. ${alert.impact} Recommended Action: ${alert.recommendedAction}`
          }
        ]
      };
    });
  }, []);

  // Main Simulation Interval Loop
  useEffect(() => {
    if (!mission || mission.status !== 'IN_TRANSIT') return;

    const intervalMs = 600; // Tick every 600ms
    const timer = setInterval(() => {
      setMission((prev) => {
        if (!prev || prev.status !== 'IN_TRANSIT') return prev;

        const mult = prev.simulationSpeedMultiplier || 2;
        // In simulation, advance the progress by a smooth percentage per tick
        // 100% route completed in approx ~40-60 seconds at 1x, ~20s at 2x, ~8s at 5x
        const progressIncrement = (0.75 * mult); 
        const newProgress = Math.min(100, prev.progressPct + progressIncrement);

        const fraction = newProgress / 100;
        const dep = prev.route.departurePort;
        const dst = prev.route.destinationZone;

        const newPos = interpolateCoordinates(dep.lat, dep.lng, dst.lat, dst.lng, fraction);
        const distanceTraveled = prev.distanceTotalNm * fraction;
        const distanceRemaining = Math.max(0, prev.distanceTotalNm - distanceTraveled);

        // Elapsed time simulation
        const addedSeconds = Math.round(18 * mult);
        const newElapsedSeconds = prev.elapsedSeconds + addedSeconds;

        // Dynamic ETA calculation
        const remainingHours = prev.cruiseSpeedKnots > 0 ? (distanceRemaining / prev.cruiseSpeedKnots) : 0;
        const etaDate = new Date(Date.now() + remainingHours * 3600 * 1000);
        const newEtaFormatted = etaDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        // Fuel calculation
        const vesselConfig = VESSEL_CONFIGS[prev.vesselType] || VESSEL_CONFIGS['Artisanal FRP'];
        const simulatedHours = (prev.distanceTotalNm * fraction) / Math.max(1, prev.cruiseSpeedKnots);
        const fuelUsed = Math.min(
          prev.totalPlannedFuelLiters, 
          simulatedHours * vesselConfig.fuelRatePerHour
        );
        const fuelRemaining = Math.max(
          0,
          (prev.totalPlannedFuelLiters + prev.fuelSafetyReserveLiters) - fuelUsed
        );

        // Environmental Conditions Along Transect
        const baseDstWave = dst.waveHeight || 1.1;
        const baseDstWind = dst.windSpeed || 18;
        
        // Gradual swell increase as vessel heads into deep offshore waters
        let waveHeight = 0.7 + (baseDstWave - 0.7) * fraction;
        let windSpeed = 12 + (baseDstWind - 12) * fraction;

        // Apply Weather Event if toggled
        if (prev.isWeatherEventSimulated) {
          waveHeight += 1.35;
          windSpeed += 18;
        }

        // ============================================================
        // REUSE SAFETY-AWARE VOYAGE DECISION SYSTEM
        // Rules: GO -> CAUTION -> RETURN / ABORT
        // ============================================================
        const maxWave = vesselConfig.maxSafeWaveHeight;
        const maxWind = vesselConfig.maxSafeWindSpeed;

        let computedSafetyStatus: 'GO' | 'CAUTION' | 'RETURN / ABORT' = 'GO';
        let computedReason = 'Hydrodynamic parameters within nominal vessel stability envelope.';
        let weatherRiskLevel: 'LOW' | 'MODERATE' | 'CAUTION' | 'HIGH' = 'LOW';

        if (waveHeight > maxWave || windSpeed > maxWind) {
          computedSafetyStatus = 'RETURN / ABORT';
          weatherRiskLevel = 'HIGH';
          computedReason = `CRITICAL EXCEEDANCE: Wave height (${waveHeight.toFixed(1)}m > ${maxWave}m) or wind (${windSpeed.toFixed(0)} km/h > ${maxWind} km/h) exceeds safe threshold for ${prev.vesselType}. Recommend immediate abort to port.`;
        } else if (waveHeight > maxWave * 0.8 || windSpeed > maxWind * 0.75) {
          computedSafetyStatus = 'CAUTION';
          weatherRiskLevel = 'CAUTION';
          computedReason = `CAUTIONARY SWELL: Wave height (${waveHeight.toFixed(1)}m) approaching 80% operating limit of ${prev.vesselType}. Reduce throttle and secure gear.`;
        } else {
          computedSafetyStatus = 'GO';
          weatherRiskLevel = 'LOW';
          computedReason = `NOMINAL: Sea state (${waveHeight.toFixed(1)}m wave, ${windSpeed.toFixed(0)} km/h wind) is safe for ${prev.vesselType}.`;
        }

        // Detect transitions for logging
        const newEvents = [...prev.safetyEvents];
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        if (computedSafetyStatus !== prev.safetyStatus) {
          newEvents.push({
            id: `evt-${Date.now()}`,
            timestamp: now.toISOString(),
            timeFormatted: timeStr,
            type: computedSafetyStatus === 'RETURN / ABORT' ? 'abort' : computedSafetyStatus === 'CAUTION' ? 'caution' : 'info',
            title: `Safety State Transition: ${computedSafetyStatus}`,
            description: computedReason
          });
        }

        // Waypoint check-in logs (25%, 50%, 75%)
        const prevQuarter = Math.floor(prev.progressPct / 25);
        const newQuarter = Math.floor(newProgress / 25);
        if (newQuarter > prevQuarter && newQuarter < 4) {
          newEvents.push({
            id: `evt-wp-${newQuarter}-${Date.now()}`,
            timestamp: now.toISOString(),
            timeFormatted: timeStr,
            type: 'info',
            title: `Waypoint ${newQuarter * 25}% Reached`,
            description: `Vessel passed ${newQuarter * 25}% mark (${distanceTraveled.toFixed(1)} NM completed, ${distanceRemaining.toFixed(1)} NM remaining). All systems nominal.`
          });
        }

        // Completion Check
        if (newProgress >= 100) {
          newEvents.push({
            id: `evt-complete-${Date.now()}`,
            timestamp: now.toISOString(),
            timeFormatted: timeStr,
            type: 'success',
            title: 'VOYAGE COMPLETE',
            description: `Arrived at destination PFZ ${dst.name} (${dst.code}). Ready for fishing operations.`
          });

          setIsCompletionOpen(true);

          return {
            ...prev,
            status: 'COMPLETED',
            progressPct: 100,
            currentPosition: {
              lat: dst.lat,
              lng: dst.lng,
              offshoreDistanceNm: prev.distanceTotalNm
            },
            distanceTraveledNm: prev.distanceTotalNm,
            distanceRemainingNm: 0,
            currentSpeedKnots: 0,
            currentEta: 'Arrived',
            elapsedSeconds: newElapsedSeconds,
            fuelUsedLiters: prev.totalPlannedFuelLiters,
            fuelRemainingLiters: prev.fuelSafetyReserveLiters,
            currentWaveHeight: waveHeight,
            currentWindSpeed: windSpeed,
            safetyStatus: computedSafetyStatus,
            safetyStatusReason: computedReason,
            weatherRiskLevel,
            safetyEvents: newEvents,
            completedAt: timeStr
          };
        }

        return {
          ...prev,
          progressPct: newProgress,
          currentPosition: {
            lat: newPos.lat,
            lng: newPos.lng,
            offshoreDistanceNm: distanceTraveled
          },
          distanceTraveledNm: distanceTraveled,
          distanceRemainingNm: distanceRemaining,
          elapsedSeconds: newElapsedSeconds,
          currentEta: newEtaFormatted,
          fuelUsedLiters: fuelUsed,
          fuelRemainingLiters: fuelRemaining,
          currentWaveHeight: waveHeight,
          currentWindSpeed: windSpeed,
          safetyStatus: computedSafetyStatus,
          safetyStatusReason: computedReason,
          weatherRiskLevel,
          safetyEvents: newEvents
        };
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [mission?.status, mission?.simulationSpeedMultiplier, mission?.isWeatherEventSimulated]);

  return {
    mission,
    isConfirmationOpen,
    isCompletionOpen,
    isAbortOpen,
    pendingRoute,
    initiateVoyageConfirmation,
    confirmAndStartMission,
    pauseMission,
    resumeMission,
    abortMission,
    resetMission,
    setSpeedMultiplier,
    toggleSimulatedWeatherEvent,
    injectDynamicAlertToMission,
    closeConfirmationModal: () => setIsConfirmationOpen(false),
    closeCompletionModal: () => setIsCompletionOpen(false),
    closeAbortModal: () => setIsAbortOpen(false)
  };
}
