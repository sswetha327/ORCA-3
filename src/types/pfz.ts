import { FishingZone } from './marine';

export type IncoisDataStatus = 'LIVE INCOIS PFZ' | 'STALE INCOIS PFZ' | 'DEMONSTRATION DATASET';

export interface IncoisPfzAdvisory {
  id: string;
  landingCenter: string;
  landingCenterCode: string;
  sector: string;
  district: string;
  latitude: number;
  longitude: number;
  direction: string;
  bearing: number;
  distanceFromKm: number;
  distanceToKm: number;
  depthFromM: number;
  depthToM: number;
  status: 'YES' | 'NO' | 'ACTIVE' | 'INACTIVE';
  forecastDate: string;
  validityDate: string;
  source: string;
  timestamp: string;
  dataStatus: IncoisDataStatus;
  targetCoordinates?: {
    latitude: number;
    longitude: number;
  };
  geometry?: {
    type: 'Point' | 'MultiLineString' | 'LineString';
    coordinates: any;
  };
  rawProperties?: Record<string, any>;
}

export interface IncoisPfzLine {
  id: string;
  uid: number | string;
  year: number;
  julianDay: string | number;
  lengthKm: number;
  geometry: {
    type: 'MultiLineString' | 'LineString';
    coordinates: any;
  };
  source: string;
  timestamp: string;
  dataStatus: IncoisDataStatus;
}

export interface NormalizedIncoisPfzPayload {
  sector: string;
  locationName: string;
  latitude: number;
  longitude: number;
  dataStatus: IncoisDataStatus;
  source: string;
  timestamp: string;
  forecastDate: string;
  validityDate: string;
  isLive: boolean;
  isCached: boolean;
  totalLandingCenters: number;
  activeAdvisoriesCount: number;
  advisories: IncoisPfzAdvisory[];
  pfzLines: IncoisPfzLine[];
  zones: FishingZone[];
  notice?: string;
}

export interface PfzApiResponse {
  success: boolean;
  pfz: NormalizedIncoisPfzPayload;
  error?: string;
}
