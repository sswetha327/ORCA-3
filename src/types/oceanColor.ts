export type OceanColorDataStatus = 
  | 'LIVE INCOIS OCEAN COLOR'
  | 'STALE INCOIS OCEAN COLOR'
  | 'DEMONSTRATION DATASET';

export interface NormalizedOceanColorPayload {
  chlorophyll: number;
  unit: string; // "mg/m³"
  latitude: number;
  longitude: number;
  observationTime: string;
  source: string; // "INCOIS"
  dataset: string; // "incois_oceansat2_datasets" | "INCOIS Oceansat-2 OCM"
  dataStatus: OceanColorDataStatus;
  retrievalTime: string;
  gridDistanceKm?: number;
  nearestGridLat?: number;
  nearestGridLng?: number;
  searchRadiusKm?: number;
  notice?: string;
}
