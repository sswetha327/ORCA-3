import { VesselType, FishingZone } from './marine';

export type SmartAlertSeverity = 'CRITICAL' | 'CAUTION' | 'INFORMATION';

export type SmartAlertType =
  | 'High Wave'
  | 'Strong Wind'
  | 'Severe Gust'
  | 'Storm'
  | 'Heavy Rain'
  | 'Low Visibility'
  | 'Dangerous Current'
  | 'SST Change'
  | 'PFZ Deterioration'
  | 'Route Safety Change';

export type SmartAlertCategory =
  | 'Weather'
  | 'Wave & Swell'
  | 'Ocean Current'
  | 'PFZ & Oceanography'
  | 'Port & Navigation';

export interface SmartAlertOrcaAssessment {
  summary: string;
  confidenceScore: number; // e.g. 92 (%)
  contributingFactors: string[];
}

export interface SmartAlert {
  id: string;
  severity: SmartAlertSeverity;
  type: SmartAlertType;
  title: string;
  category: SmartAlertCategory;
  location: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  issuedAt: string;
  timeAgoFormatted: string;
  expiresAt: string;
  bulletinId: string;
  
  // Numerical Telemetry & Threshold Comparison
  currentValue: string;
  thresholdValue: string;
  metricLabel: string;
  rawCurrentNumber?: number;
  rawThresholdNumber?: number;
  unit?: string;

  // Impact & Operational Recommendations
  impact: string;
  recommendedAction: string;

  // ORCA AI Assessment
  orcaAssessment: SmartAlertOrcaAssessment;

  // Contextual associations
  affectedVesselTypes: VesselType[];
  affectedPorts: string[];
  affectedZoneId?: string;
  affectedZoneName?: string;

  // Integration payloads
  whatIfParameters?: {
    waveHeight?: number;
    windSpeed?: number;
    windGust?: number;
    currentSpeed?: number;
    sst?: number;
    chlorophyll?: number;
    vesselType?: VesselType;
  };

  routeImpact?: {
    needsRecalculation: boolean;
    suggestedHeadingOffsetDeg?: number;
    riskLevel: 'LOW' | 'MODERATE' | 'CAUTION' | 'HIGH';
  };

  // State
  isAcknowledged?: boolean;
  isSimulated: boolean;
  sourceAuthority: string; // e.g. 'INCOIS / ISRO Oceansat-3 Bulletin (Demo Simulation)'
}
