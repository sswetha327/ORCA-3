export type OrcaDataStatus = 'LIVE DATA' | 'STALE DATA' | 'DEMONSTRATION DATASET';

export type TelemetrySourceType = 'OPEN_METEO_API' | 'CACHED_LIVE' | 'DEMO_FALLBACK';

export interface NormalizedOrcaTelemetry {
  location: string;
  latitude: number;
  longitude: number;
  timestamp: string; // Returned data observation timestamp
  source: string; // "Open-Meteo" | "Open-Meteo (Cached)" | "Demonstration Dataset"
  sourceType: TelemetrySourceType;
  temperature: number; // °C
  windSpeed: number; // km/h
  windDirection: number; // degrees
  windDirectionCardinal: string; // e.g. "ENE"
  windGust: number; // km/h
  precipitation: number; // mm
  weatherCode: number; // WMO weather code
  weatherCondition: string; // Human readable description e.g. "Partly Cloudy"
  waveHeight: number; // meters
  waveDirection: number; // degrees
  waveDirectionCardinal: string; // e.g. "SE"
  wavePeriod: number; // seconds
  swellHeight: number; // meters
  swellDirection: number; // degrees
  swellDirectionCardinal: string; // e.g. "SE"
  swellPeriod: number; // seconds
  seaSurfaceTemperature: number; // °C
  currentVelocity: number; // m/s
  currentDirection: number; // degrees
  currentDirectionCardinal: string; // e.g. "NNE"
  dataStatus: OrcaDataStatus;
  isDemo: boolean;
  retrievedAt: string;
  relativeHumidity?: number;
  apparentTemperature?: number;
  notice?: string;
}

export interface TelemetryApiResponse {
  success: boolean;
  telemetry: NormalizedOrcaTelemetry;
  error?: string;
}
