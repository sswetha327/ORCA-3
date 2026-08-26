import { NormalizedOceanColorPayload, OceanColorDataStatus } from '../types/oceanColor';

export interface OceanColorApiResponse {
  success: boolean;
  oceanColor?: NormalizedOceanColorPayload;
  error?: string;
}

/**
 * Client-side INCOIS ERDDAP Ocean Colour / Chlorophyll Service
 * Communicates with ORCA server-side proxy endpoint.
 */
export async function fetchLiveOrcaOceanColor(
  latitude: number,
  longitude: number,
  locationName: string,
  forceRefresh: boolean = false
): Promise<NormalizedOceanColorPayload> {
  const query = new URLSearchParams({
    lat: latitude.toFixed(4),
    lng: longitude.toFixed(4),
    location: locationName,
    ...(forceRefresh ? { force: 'true' } : {})
  });

  const res = await fetch(`/api/orca/ocean-color?${query.toString()}`, {
    method: 'GET',
    headers: {
      'Accept': 'application/json'
    }
  });

  if (!res.ok) {
    throw new Error(`INCOIS ocean color request failed with HTTP ${res.status}`);
  }

  const data: OceanColorApiResponse = await res.json();
  if (!data.success || !data.oceanColor) {
    throw new Error(data.error || 'Invalid INCOIS ocean color response payload');
  }

  return data.oceanColor;
}
