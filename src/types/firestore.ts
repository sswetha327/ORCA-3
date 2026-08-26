// ORCA Cloud Firestore Types and Schemas

export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  defaultLocation?: {
    id: string;
    locationName: string;
    latitude: number;
    longitude: number;
    oceanRegion?: string;
    nearestPort?: string;
    country?: string;
  } | null;
  preferredUnits?: 'metric' | 'nautical' | 'imperial';
  createdAt: string;
  updatedAt: string;
}

export interface UserVesselProfile {
  id: string;
  userId: string;
  vesselName: string;
  vesselType: string;
  registrationId?: string;
  cruiseSpeed: number; // knots
  fuelBurnRate: number; // Liters / hour
  waveLimit: number; // meters
  windLimit: number; // km/h
  homePort: string;
  isDefault?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SavedVoyageRecord {
  id: string;
  userId: string;
  location: string;
  departurePort: string;
  destinationPFZ: string;
  vessel: {
    name: string;
    type: string;
    cruiseSpeed?: number;
  };
  distance: number; // Nautical Miles
  travelTime: number; // Minutes
  fuelUsed: number; // Liters
  safetyDecision: 'GO' | 'CAUTION' | 'RETURN / ABORT' | 'ABORT';
  startTime: string;
  endTime: string;
  outcome: 'COMPLETED' | 'ABORTED' | 'RETURNED';
  safetyEventsCount?: number;
  notes?: string;
  createdAt: string;
}

export interface SavedOrcaReport {
  id: string;
  userId: string;
  reportTitle: string;
  reportType: 'SAFETY_BULLETIN' | 'PFZ_INTELLIGENCE' | 'VOYAGE_ASSESSMENT' | 'GENERAL_BRIEFING';
  location: string;
  createdAt: string;
  marineConditions: {
    sst: number;
    waveHeight: number;
    windSpeed: number;
    windGust?: number;
    currentSpeed?: number;
    chlorophyll?: number;
  };
  PFZSummary: string;
  safetyDecision: string;
  recommendation: string;
  dataStatus: string;
}

export interface SavedLocationItem {
  id: string;
  userId: string;
  locationName: string;
  latitude: number;
  longitude: number;
  oceanRegion: string;
  nearestPort: string;
  notes?: string;
  createdAt: string;
}

export interface UserPreferences {
  userId: string;
  defaultLocationId?: string;
  preferredUnits?: 'metric' | 'nautical';
  mapLayerDefaults?: {
    sst: boolean;
    chlorophyll: boolean;
    wind: boolean;
    waves: boolean;
    pfzZones: boolean;
  };
  audioAlerts?: boolean;
  notificationsEnabled?: boolean;
  updatedAt: string;
}
