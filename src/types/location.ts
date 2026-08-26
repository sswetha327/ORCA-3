import { LocationPoint, MarineObservation, WeatherObservation } from './marine';

export type LocationType = 
  | 'city' 
  | 'port' 
  | 'coastal_region' 
  | 'ocean_region' 
  | 'custom_coordinates';

export type LocationDataScope = 'LIVE' | 'DEMO' | 'SIMULATED';
export type LocationCategory = 'india_primary' | 'global_demo';

export interface GlobalLocation {
  id: string;
  locationName: string;
  country: string;
  latitude: number;
  longitude: number;
  locationType: LocationType;
  oceanRegion: string;
  nearestPort: string;
  displayLabel: string;
  state?: string;
  isPort?: boolean;
  defaultZoom?: number;
  inDemoCoverage: boolean;
  description: string;
  dataStatus: 'Live Telemetry' | 'Demonstration Dataset' | 'Prototype Simulation';
  scopeStatus?: LocationDataScope;
  category?: LocationCategory;
}

export function getLocationScopeStatus(loc: GlobalLocation): LocationDataScope {
  if (loc.scopeStatus) return loc.scopeStatus;
  if (loc.inDemoCoverage) {
    // Chennai, Bay of Bengal, Puducherry, Cuddalore, Nagapattinam, Kochi, Mumbai, Visakhapatnam have live telemetry feeds
    const liveIds = ['chennai', 'mumbai', 'kochi', 'visakhapatnam', 'bay-of-bengal', 'arabian-sea', 'puducherry', 'cuddalore', 'nagapattinam'];
    if (liveIds.includes(loc.id.toLowerCase())) {
      return 'LIVE';
    }
    return 'DEMO';
  }
  return 'SIMULATED';
}

export function getLocationCategory(loc: GlobalLocation): LocationCategory {
  if (loc.category) return loc.category;
  const indianLocations = [
    'chennai', 'mumbai', 'kochi', 'visakhapatnam', 'kolkata', 'puducherry', 
    'goa', 'andaman', 'cuddalore', 'nagapattinam', 'bay-of-bengal', 'arabian-sea'
  ];
  if (indianLocations.includes(loc.id.toLowerCase()) || loc.country.toLowerCase().includes('india')) {
    return 'india_primary';
  }
  return 'global_demo';
}

export function toLocationPoint(loc: GlobalLocation): LocationPoint {
  const lat = typeof loc?.latitude === 'number' && !isNaN(loc.latitude) ? loc.latitude : 13.0827;
  const lng = typeof loc?.longitude === 'number' && !isNaN(loc.longitude) ? loc.longitude : 80.2707;
  return {
    id: loc?.id || 'chennai',
    name: loc?.locationName || 'Chennai',
    lat,
    lng,
    isPort: loc?.isPort ?? (loc?.locationType === 'port' || loc?.locationType === 'city'),
    state: loc?.state || loc?.oceanRegion || 'Tamil Nadu',
    country: loc?.country || 'India',
    type: loc?.locationType === 'ocean_region' ? 'ocean' : loc?.locationType === 'port' ? 'port' : 'city',
    description: loc?.description || 'Operational marine coordinates.',
    defaultZoom: loc?.defaultZoom || (loc?.locationType === 'ocean_region' ? 5 : 8),
    inDemoCoverage: loc?.inDemoCoverage ?? true
  };
}

export function fromLocationPoint(pt: LocationPoint): GlobalLocation {
  const lat = typeof pt?.lat === 'number' && !isNaN(pt.lat) ? pt.lat : 13.0827;
  const lng = typeof pt?.lng === 'number' && !isNaN(pt.lng) ? pt.lng : 80.2707;
  const name = pt?.name || 'Chennai';
  const isOcean = pt?.type === 'ocean' || pt?.type === 'sea' || name.toLowerCase().includes('ocean') || name.toLowerCase().includes('sea');
  const isPort = pt?.isPort || pt?.type === 'port';
  const type: LocationType = isOcean ? 'ocean_region' : isPort ? 'port' : 'city';
  
  return {
    id: pt?.id || `loc-${lat.toFixed(2)}-${lng.toFixed(2)}`,
    locationName: name,
    country: pt?.country || 'India',
    latitude: lat,
    longitude: lng,
    locationType: type,
    oceanRegion: pt?.state || (lng > 80 ? 'Bay of Bengal' : 'Arabian Sea'),
    nearestPort: isPort ? name : 'Nearest Coastal Port',
    displayLabel: `${name} (${type === 'ocean_region' ? 'Ocean Region' : pt?.country || 'Marine Zone'})`,
    state: pt?.state,
    isPort: isPort,
    defaultZoom: pt?.defaultZoom || (isOcean ? 5 : 8),
    inDemoCoverage: pt?.inDemoCoverage ?? true,
    description: pt?.description || 'Marine operational coordinates.',
    dataStatus: (pt?.inDemoCoverage ?? true) ? 'Demonstration Dataset' : 'Prototype Simulation'
  };
}
