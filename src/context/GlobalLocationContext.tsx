import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { GlobalLocation, LocationType, toLocationPoint, fromLocationPoint } from '../types/location';
import { LocationPoint, MarineObservation, WeatherObservation, FishingZone } from '../types/marine';
import { NormalizedOrcaTelemetry, OrcaDataStatus } from '../types/telemetry';
import { NormalizedIncoisPfzPayload, IncoisDataStatus } from '../types/pfz';
import { NormalizedOceanColorPayload, OceanColorDataStatus } from '../types/oceanColor';
import { 
  MASTER_OPERATIONAL_LOCATIONS, 
  DEFAULT_MASTER_LOCATION, 
  findGlobalLocation 
} from '../data/globalLocations';
import { 
  getMarineConditions, 
  getWeatherObservation, 
  isInsideDemoCoverage,
  getFishingZonesForLocation,
  POTENTIAL_FISHING_ZONES
} from '../data/marineData';
import {
  fetchLiveOrcaTelemetry,
  telemetryToMarineObservation,
  telemetryToWeatherObservation
} from '../services/telemetryService';
import { fetchLiveOrcaPfz } from '../services/pfzService';
import { fetchLiveOrcaOceanColor } from '../services/oceanColorService';

interface CustomCoordinateParams {
  latitude: number;
  longitude: number;
  locationName?: string;
  oceanRegion?: string;
  country?: string;
}

interface GlobalLocationContextType {
  // Master location properties
  currentLocation: GlobalLocation;
  locationPoint: LocationPoint; // Backwards compatible with LocationPoint consumers
  
  // Specific required properties
  locationName: string;
  country: string;
  latitude: number;
  longitude: number;
  locationType: LocationType;
  oceanRegion: string;
  nearestPort: string;
  displayLabel: string;
  inDemoCoverage: boolean;
  dataStatus: 'Live Telemetry' | 'Demonstration Dataset' | 'Prototype Simulation';

  // Live condition observations dynamically bound to current location
  marineObservation: MarineObservation;
  weatherObservation: WeatherObservation;

  // Normalized Live Open-Meteo Telemetry
  normalizedTelemetry: NormalizedOrcaTelemetry | null;
  telemetryStatus: OrcaDataStatus;
  isRefreshingTelemetry: boolean;
  lastTelemetryRefreshedAt: string;
  refreshLiveData: () => Promise<void>;

  // Live Official INCOIS Potential Fishing Zones (PFZ)
  pfzPayload: NormalizedIncoisPfzPayload | null;
  pfzStatus: IncoisDataStatus;
  pfzZones: FishingZone[];
  isRefreshingPfz: boolean;
  lastPfzRefreshedAt: string;
  refreshPfzData: () => Promise<void>;

  // Live Official INCOIS ERDDAP Ocean Colour / Chlorophyll-a
  oceanColorPayload: NormalizedOceanColorPayload | null;
  oceanColorStatus: OceanColorDataStatus;
  isRefreshingOceanColor: boolean;
  lastOceanColorRefreshedAt: string;
  refreshOceanColorData: () => Promise<void>;

  // Actions
  setLocation: (loc: GlobalLocation | LocationPoint | string) => void;
  setCustomCoordinates: (params: CustomCoordinateParams) => void;
  
  // Master lists
  allLocations: GlobalLocation[];
  recentLocations: GlobalLocation[];
}

const STORAGE_KEY = 'orca_operational_location_v1';
const RECENT_STORAGE_KEY = 'orca_recent_locations_v1';

const GlobalLocationContext = createContext<GlobalLocationContextType | undefined>(undefined);

export const GlobalLocationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Initialize location from localStorage or default to Chennai
  const [currentLocation, setCurrentLocationState] = useState<GlobalLocation>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.locationName && typeof parsed.latitude === 'number') {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Could not read saved location from localStorage:', e);
    }
    return DEFAULT_MASTER_LOCATION;
  });

  // Recent locations list
  const [recentLocations, setRecentLocations] = useState<GlobalLocation[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      // fallback
    }
    return [DEFAULT_MASTER_LOCATION];
  });

  // Live Telemetry states
  const [normalizedTelemetry, setNormalizedTelemetry] = useState<NormalizedOrcaTelemetry | null>(null);
  const [telemetryStatus, setTelemetryStatus] = useState<OrcaDataStatus>('DEMONSTRATION DATASET');
  const [isRefreshingTelemetry, setIsRefreshingTelemetry] = useState<boolean>(false);
  const [lastTelemetryRefreshedAt, setLastTelemetryRefreshedAt] = useState<string>('Initializing');

  // Live INCOIS PFZ states
  const [pfzPayload, setPfzPayload] = useState<NormalizedIncoisPfzPayload | null>(null);
  const [pfzStatus, setPfzStatus] = useState<IncoisDataStatus>('DEMONSTRATION DATASET');
  const [pfzZones, setPfzZones] = useState<FishingZone[]>(() => {
    const initialZones = getFishingZonesForLocation(currentLocation.id || currentLocation.locationName);
    return initialZones.length > 0 ? initialZones : POTENTIAL_FISHING_ZONES;
  });
  const [isRefreshingPfz, setIsRefreshingPfz] = useState<boolean>(false);
  const [lastPfzRefreshedAt, setLastPfzRefreshedAt] = useState<string>('Initializing');

  // Live INCOIS ERDDAP Ocean Colour / Chlorophyll states
  const [oceanColorPayload, setOceanColorPayload] = useState<NormalizedOceanColorPayload | null>(null);
  const [oceanColorStatus, setOceanColorStatus] = useState<OceanColorDataStatus>('DEMONSTRATION DATASET');
  const [isRefreshingOceanColor, setIsRefreshingOceanColor] = useState<boolean>(false);
  const [lastOceanColorRefreshedAt, setLastOceanColorRefreshedAt] = useState<string>('Initializing');

  // Dynamically derived observations
  const [marineObservation, setMarineObservation] = useState<MarineObservation>(() => 
    getMarineConditions(currentLocation.id || currentLocation.locationName)
  );
  const [weatherObservation, setWeatherObservation] = useState<WeatherObservation>(() => 
    getWeatherObservation(currentLocation.id || currentLocation.locationName)
  );

  // Core function to load telemetry from server-side Open-Meteo provider
  const loadTelemetryForLocation = useCallback(async (
    lat: number,
    lng: number,
    locName: string,
    fallbackId: string,
    force: boolean = false
  ) => {
    setIsRefreshingTelemetry(true);
    try {
      const telemetry = await fetchLiveOrcaTelemetry(lat, lng, locName, force);
      setNormalizedTelemetry(telemetry);
      setTelemetryStatus(telemetry.dataStatus);
      setLastTelemetryRefreshedAt(telemetry.timestamp);

      // Map to Marine & Weather Observations
      const liveMarine = telemetryToMarineObservation(telemetry, fallbackId);
      const liveWeather = telemetryToWeatherObservation(telemetry, fallbackId);

      setMarineObservation(liveMarine);
      setWeatherObservation(liveWeather);
    } catch (err) {
      console.warn('[GlobalLocationContext] Could not load live telemetry, falling back to demonstration baseline:', err);
      const fallbackMarine = getMarineConditions(fallbackId);
      const fallbackWeather = getWeatherObservation(fallbackId);
      setMarineObservation(fallbackMarine);
      setWeatherObservation(fallbackWeather);
      setTelemetryStatus('DEMONSTRATION DATASET');
    } finally {
      setIsRefreshingTelemetry(false);
    }
  }, []);

  // Core function to load official INCOIS PFZ from server-side provider
  const loadPfzForLocation = useCallback(async (
    lat: number,
    lng: number,
    locName: string,
    fallbackId: string,
    force: boolean = false
  ) => {
    setIsRefreshingPfz(true);
    try {
      const payload = await fetchLiveOrcaPfz(lat, lng, locName, undefined, force);
      setPfzPayload(payload);
      setPfzStatus(payload.dataStatus);
      setLastPfzRefreshedAt(payload.timestamp);

      if (payload.zones && payload.zones.length > 0) {
        setPfzZones(payload.zones);
      } else {
        const fallbackZones = getFishingZonesForLocation(fallbackId);
        setPfzZones(fallbackZones.length > 0 ? fallbackZones : POTENTIAL_FISHING_ZONES);
      }
    } catch (err) {
      console.warn('[GlobalLocationContext] Could not load live INCOIS PFZ, falling back to demonstration baseline:', err);
      const fallbackZones = getFishingZonesForLocation(fallbackId);
      setPfzZones(fallbackZones.length > 0 ? fallbackZones : POTENTIAL_FISHING_ZONES);
      setPfzStatus('DEMONSTRATION DATASET');
    } finally {
      setIsRefreshingPfz(false);
    }
  }, []);

  // Core function to load official INCOIS ERDDAP Ocean Colour / Chlorophyll
  const loadOceanColorForLocation = useCallback(async (
    lat: number,
    lng: number,
    locName: string,
    fallbackId: string,
    force: boolean = false
  ) => {
    setIsRefreshingOceanColor(true);
    try {
      const payload = await fetchLiveOrcaOceanColor(lat, lng, locName, force);
      setOceanColorPayload(payload);
      setOceanColorStatus(payload.dataStatus);
      setLastOceanColorRefreshedAt(payload.retrievalTime);

      // Inject live observed chlorophyll value into marineObservation
      if (typeof payload.chlorophyll === 'number' && !isNaN(payload.chlorophyll)) {
        setMarineObservation((prev) => ({
          ...prev,
          chlorophyll: {
            ...prev.chlorophyll,
            value: payload.chlorophyll,
            source: payload.source,
            dataset: payload.dataset,
            observationTime: payload.observationTime,
            dataStatus: payload.dataStatus
          }
        }));
      }
    } catch (err) {
      console.warn('[GlobalLocationContext] Could not load live INCOIS ocean color, falling back to baseline:', err);
      setOceanColorStatus('DEMONSTRATION DATASET');
    } finally {
      setIsRefreshingOceanColor(false);
    }
  }, []);

  // Manual refresh trigger for telemetry, PFZ, and ocean color
  const refreshLiveData = useCallback(async () => {
    const fallbackId = currentLocation.id || currentLocation.locationName;
    await Promise.allSettled([
      loadTelemetryForLocation(
        currentLocation.latitude,
        currentLocation.longitude,
        currentLocation.locationName,
        fallbackId,
        true
      ),
      loadPfzForLocation(
        currentLocation.latitude,
        currentLocation.longitude,
        currentLocation.locationName,
        fallbackId,
        true
      ),
      loadOceanColorForLocation(
        currentLocation.latitude,
        currentLocation.longitude,
        currentLocation.locationName,
        fallbackId,
        true
      )
    ]);
  }, [currentLocation, loadTelemetryForLocation, loadPfzForLocation, loadOceanColorForLocation]);

  // Dedicated PFZ refresh trigger
  const refreshPfzData = useCallback(async () => {
    const fallbackId = currentLocation.id || currentLocation.locationName;
    await loadPfzForLocation(
      currentLocation.latitude,
      currentLocation.longitude,
      currentLocation.locationName,
      fallbackId,
      true
    );
  }, [currentLocation, loadPfzForLocation]);

  // Dedicated Ocean Colour refresh trigger
  const refreshOceanColorData = useCallback(async () => {
    const fallbackId = currentLocation.id || currentLocation.locationName;
    await loadOceanColorForLocation(
      currentLocation.latitude,
      currentLocation.longitude,
      currentLocation.locationName,
      fallbackId,
      true
    );
  }, [currentLocation, loadOceanColorForLocation]);

  // Update localStorage, telemetry, PFZ, Ocean Colour, and history whenever location changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentLocation));
    } catch (e) {
      console.error('Failed to persist location:', e);
    }

    const fallbackId = currentLocation.id || currentLocation.locationName;

    // Trigger live telemetry fetch
    loadTelemetryForLocation(
      currentLocation.latitude,
      currentLocation.longitude,
      currentLocation.locationName,
      fallbackId,
      false
    );

    // Trigger live INCOIS PFZ fetch
    loadPfzForLocation(
      currentLocation.latitude,
      currentLocation.longitude,
      currentLocation.locationName,
      fallbackId,
      false
    );

    // Trigger live INCOIS Ocean Colour fetch
    loadOceanColorForLocation(
      currentLocation.latitude,
      currentLocation.longitude,
      currentLocation.locationName,
      fallbackId,
      false
    );

    // Update recent history
    setRecentLocations((prev) => {
      const filtered = prev.filter((l) => l.id !== currentLocation.id && l.locationName !== currentLocation.locationName);
      const updated = [currentLocation, ...filtered].slice(0, 8);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        // ignore
      }
      return updated;
    });
  }, [currentLocation, loadTelemetryForLocation, loadPfzForLocation, loadOceanColorForLocation]);

  // Auto-refresh telemetry, PFZ & Ocean Colour every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      const fallbackId = currentLocation.id || currentLocation.locationName;
      loadTelemetryForLocation(
        currentLocation.latitude,
        currentLocation.longitude,
        currentLocation.locationName,
        fallbackId,
        false
      );
      loadPfzForLocation(
        currentLocation.latitude,
        currentLocation.longitude,
        currentLocation.locationName,
        fallbackId,
        false
      );
      loadOceanColorForLocation(
        currentLocation.latitude,
        currentLocation.longitude,
        currentLocation.locationName,
        fallbackId,
        false
      );
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [currentLocation, loadTelemetryForLocation, loadPfzForLocation, loadOceanColorForLocation]);

  // Set Location Handler
  const setLocation = (loc: GlobalLocation | LocationPoint | string) => {
    if (typeof loc === 'string') {
      const found = findGlobalLocation(loc);
      if (found) {
        setCurrentLocationState(found);
        return;
      }
      return;
    }

    // If it's a GlobalLocation already
    if ('locationType' in loc && 'locationName' in loc) {
      setCurrentLocationState(loc as GlobalLocation);
      return;
    }

    // If it's a LocationPoint
    if ('lat' in loc && 'lng' in loc && 'name' in loc) {
      // Check if matches master location
      const matched = findGlobalLocation(loc.id || loc.name);
      if (matched) {
        setCurrentLocationState(matched);
      } else {
        const converted = fromLocationPoint(loc as LocationPoint);
        setCurrentLocationState(converted);
      }
    }
  };

  // Custom Coordinates Handler
  const setCustomCoordinates = ({
    latitude,
    longitude,
    locationName,
    oceanRegion,
    country
  }: CustomCoordinateParams) => {
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (isNaN(lat) || isNaN(lng)) return;

    const inDemo = isInsideDemoCoverage(lat, lng);
    const resolvedRegion = oceanRegion || (lng > 80 ? 'Bay of Bengal' : 'Arabian Sea');
    const name = locationName || `Custom Fix (${lat >= 0 ? lat.toFixed(2) + '°N' : Math.abs(lat).toFixed(2) + '°S'}, ${lng >= 0 ? lng.toFixed(2) + '°E' : Math.abs(lng).toFixed(2) + '°W'})`;

    const customLoc: GlobalLocation = {
      id: `custom-${lat.toFixed(4)}-${lng.toFixed(4)}`,
      locationName: name,
      country: country || 'Offshore Sector',
      latitude: lat,
      longitude: lng,
      locationType: 'custom_coordinates',
      oceanRegion: resolvedRegion,
      nearestPort: inDemo ? 'Nearest Indian Port' : 'Offshore Point',
      displayLabel: `${name} • Custom Coordinates`,
      defaultZoom: 8,
      inDemoCoverage: inDemo,
      description: `User-defined marine coordinate waypoint at ${lat.toFixed(4)}°, ${lng.toFixed(4)}°.`,
      dataStatus: inDemo ? 'Demonstration Dataset' : 'Prototype Simulation'
    };

    setCurrentLocationState(customLoc);
  };

  const locationPoint = toLocationPoint(currentLocation);

  const value: GlobalLocationContextType = {
    currentLocation,
    locationPoint,
    locationName: currentLocation.locationName,
    country: currentLocation.country,
    latitude: currentLocation.latitude,
    longitude: currentLocation.longitude,
    locationType: currentLocation.locationType,
    oceanRegion: currentLocation.oceanRegion,
    nearestPort: currentLocation.nearestPort,
    displayLabel: currentLocation.displayLabel,
    inDemoCoverage: currentLocation.inDemoCoverage,
    dataStatus: telemetryStatus === 'LIVE DATA' ? 'Live Telemetry' : currentLocation.dataStatus,
    marineObservation,
    weatherObservation,
    normalizedTelemetry,
    telemetryStatus,
    isRefreshingTelemetry,
    lastTelemetryRefreshedAt,
    refreshLiveData,
    pfzPayload,
    pfzStatus,
    pfzZones,
    isRefreshingPfz,
    lastPfzRefreshedAt,
    refreshPfzData,
    oceanColorPayload,
    oceanColorStatus,
    isRefreshingOceanColor,
    lastOceanColorRefreshedAt,
    refreshOceanColorData,
    setLocation,
    setCustomCoordinates,
    allLocations: MASTER_OPERATIONAL_LOCATIONS,
    recentLocations
  };

  return (
    <GlobalLocationContext.Provider value={value}>
      {children}
    </GlobalLocationContext.Provider>
  );
};

export const useGlobalLocation = (): GlobalLocationContextType => {
  const context = useContext(GlobalLocationContext);
  if (!context) {
    throw new Error('useGlobalLocation must be used within a GlobalLocationProvider');
  }
  return context;
};

