import { NormalizedIncoisPfzPayload, PfzApiResponse } from '../types/pfz';

/**
 * Client-side PFZ Service
 * Communicates with the ORCA server-side INCOIS proxy endpoint.
 */

export async function fetchLiveOrcaPfz(
  latitude: number,
  longitude: number,
  locationName: string,
  sectorName?: string,
  forceRefresh: boolean = false
): Promise<NormalizedIncoisPfzPayload> {
  const query = new URLSearchParams({
    lat: latitude.toFixed(4),
    lng: longitude.toFixed(4),
    location: locationName,
    ...(sectorName ? { sector: sectorName } : {}),
    ...(forceRefresh ? { force: 'true' } : {})
  });

  const res = await fetch(`/api/orca/pfz?${query.toString()}`, {
    method: 'GET',
    headers: {
      'Accept': 'application/json'
    }
  });

  if (!res.ok) {
    throw new Error(`INCOIS PFZ request failed with HTTP ${res.status}`);
  }

  const data: PfzApiResponse = await res.json();
  if (!data.success || !data.pfz) {
    throw new Error(data.error || 'Invalid INCOIS PFZ response payload');
  }

  return data.pfz;
}
