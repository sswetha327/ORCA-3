import { LocationPoint, FishingZone, MarineAlert, CommunityReport, MarineObservation, WeatherObservation, OceanFloatPoint } from '../types/marine';
import { findGlobalLocation } from './globalLocations';
import { toLocationPoint } from '../types/location';

export const COASTAL_LOCATIONS: LocationPoint[] = [
  // Primary Indian Demonstration Coastal Hubs (Full Prototype Telemetry)
  {
    id: 'chennai',
    name: 'Chennai, India',
    lat: 13.0827,
    lng: 80.2707,
    isPort: true,
    state: 'Tamil Nadu',
    country: 'India',
    type: 'port',
    defaultZoom: 8,
    inDemoCoverage: true,
    description: 'Major deepwater commercial port and prominent artisanal fishing hub (Royapuram/Kasimedu Harbor).'
  },
  {
    id: 'mumbai',
    name: 'Mumbai, India',
    lat: 18.9220,
    lng: 72.8347,
    isPort: true,
    state: 'Maharashtra',
    country: 'India',
    type: 'port',
    defaultZoom: 8,
    inDemoCoverage: true,
    description: 'Major western maritime hub with Sassoon Dock and Versova artisanal fisheries; active Konkan current.'
  },
  {
    id: 'kochi',
    name: 'Kochi, India',
    lat: 9.9312,
    lng: 76.2673,
    isPort: true,
    state: 'Kerala',
    country: 'India',
    type: 'port',
    defaultZoom: 8,
    inDemoCoverage: true,
    description: 'Arabian Sea multi-day gillnetter and purse-seine hub; rich Malabar upwelling ecosystem.'
  },
  {
    id: 'visakhapatnam',
    name: 'Visakhapatnam, India',
    lat: 17.6868,
    lng: 83.2185,
    isPort: true,
    state: 'Andhra Pradesh',
    country: 'India',
    type: 'port',
    defaultZoom: 8,
    inDemoCoverage: true,
    description: 'Major eastern naval & commercial harbor with deep offshore continental trench and pelagic tuna fleets.'
  },
  {
    id: 'kolkata',
    name: 'Kolkata, India',
    lat: 22.1985,
    lng: 88.2023,
    isPort: true,
    state: 'West Bengal',
    country: 'India',
    type: 'port',
    defaultZoom: 8,
    inDemoCoverage: true,
    description: 'Sundarbans delta and northern Bay of Bengal confluence; prime Hilsa and estuarine prawn habitat.'
  },
  {
    id: 'puducherry',
    name: 'Puducherry, India',
    lat: 11.9416,
    lng: 79.8083,
    isPort: true,
    state: 'Puducherry UT',
    country: 'India',
    type: 'port',
    defaultZoom: 9,
    inDemoCoverage: true,
    description: 'Coastal fishing harbor with active seasonal pelagic tuna & mackerel upwelling fronts.'
  },
  {
    id: 'goa',
    name: 'Goa, India',
    lat: 15.2993,
    lng: 74.1240,
    isPort: true,
    state: 'Goa',
    country: 'India',
    type: 'port',
    defaultZoom: 9,
    inDemoCoverage: true,
    description: 'Mormugao & Zuari estuarine zone with abundant mackerel, kingfish, and coastal reef biodiversity.'
  },
  {
    id: 'cuddalore',
    name: 'Cuddalore, India',
    lat: 11.7480,
    lng: 79.7714,
    isPort: true,
    state: 'Tamil Nadu',
    country: 'India',
    type: 'port',
    defaultZoom: 9,
    inDemoCoverage: true,
    description: 'Gudilam-Uppanar estuary confluence known for shrimp and carangid schools.'
  },
  {
    id: 'nagapattinam',
    name: 'Nagapattinam, India',
    lat: 10.7672,
    lng: 79.8436,
    isPort: true,
    state: 'Tamil Nadu',
    country: 'India',
    type: 'port',
    defaultZoom: 9,
    inDemoCoverage: true,
    description: 'Major fisheries center near Point Calimere with high seasonal productivity.'
  },
  {
    id: 'andaman',
    name: 'Port Blair, Andaman & Nicobar',
    lat: 11.6234,
    lng: 92.7265,
    isPort: true,
    state: 'Andaman and Nicobar Islands',
    country: 'India',
    type: 'port',
    defaultZoom: 8,
    inDemoCoverage: true,
    description: 'Archipelago fishing zone with steep coral trenches, Yellowfin Tuna, and oceanic skipjack aggregations.'
  },
  {
    id: 'mahabalipuram',
    name: 'Mahabalipuram, India',
    lat: 12.6208,
    lng: 80.1944,
    isPort: false,
    state: 'Tamil Nadu',
    country: 'India',
    type: 'city',
    defaultZoom: 9,
    inDemoCoverage: true,
    description: 'Historic coastal landing center with narrow continental shelf gradient.'
  },
  {
    id: 'ennore',
    name: 'Ennore / Pulicat, India',
    lat: 13.2500,
    lng: 80.3300,
    isPort: false,
    state: 'Tamil Nadu',
    country: 'India',
    type: 'city',
    defaultZoom: 9,
    inDemoCoverage: true,
    description: 'Northern lagoon and estuarine fishing zone with high coastal chlorophyll concentration.'
  },

  // Regional Basins (Demo Telemetry Active)
  {
    id: 'bay-of-bengal',
    name: 'Bay of Bengal',
    lat: 14.5000,
    lng: 86.0000,
    isPort: false,
    state: 'Eastern Marine Basin',
    country: 'International / India',
    type: 'sea',
    defaultZoom: 6,
    inDemoCoverage: true,
    description: 'Low-salinity stratified tropical basin influenced by major river runoff and cyclonic vortex dynamics.'
  },
  {
    id: 'arabian-sea',
    name: 'Arabian Sea',
    lat: 15.5000,
    lng: 68.5000,
    isPort: false,
    state: 'Western Marine Basin',
    country: 'International / India',
    type: 'sea',
    defaultZoom: 6,
    inDemoCoverage: true,
    description: 'High-salinity open ocean zone characterized by seasonal Findlater Jet and intense summer upwelling.'
  },
  {
    id: 'indian-ocean',
    name: 'Indian Ocean',
    lat: 0.0000,
    lng: 78.0000,
    isPort: false,
    state: 'Southern Ocean Basin',
    country: 'International',
    type: 'ocean',
    defaultZoom: 4,
    inDemoCoverage: false,
    description: 'Third-largest world ocean basin connecting Asia, Africa, and Australia with equatorial circulation.'
  },

  // Major Global Oceans & Seas (Worldwide Exploration Layer)
  {
    id: 'pacific-ocean',
    name: 'Pacific Ocean',
    lat: 0.0000,
    lng: -160.0000,
    isPort: false,
    state: 'Global Basin',
    country: 'International',
    type: 'ocean',
    defaultZoom: 3,
    inDemoCoverage: false,
    description: 'The largest and deepest of Earth\'s oceanic divisions, extending from the Arctic in the north to the Southern Ocean.'
  },
  {
    id: 'atlantic-ocean',
    name: 'Atlantic Ocean',
    lat: 15.0000,
    lng: -35.0000,
    isPort: false,
    state: 'Global Basin',
    country: 'International',
    type: 'ocean',
    defaultZoom: 3,
    inDemoCoverage: false,
    description: 'Second-largest of the world\'s oceans, separating the Old World from the New World.'
  },
  {
    id: 'mediterranean-sea',
    name: 'Mediterranean Sea',
    lat: 35.0000,
    lng: 18.0000,
    isPort: false,
    state: 'Intercontinental Basin',
    country: 'International',
    type: 'sea',
    defaultZoom: 5,
    inDemoCoverage: false,
    description: 'Sea connected to the Atlantic Ocean, surrounded by the Mediterranean Basin and almost completely enclosed by land.'
  },
  {
    id: 'south-china-sea',
    name: 'South China Sea',
    lat: 12.0000,
    lng: 113.0000,
    isPort: false,
    state: 'Western Pacific',
    country: 'International',
    type: 'sea',
    defaultZoom: 5,
    inDemoCoverage: false,
    description: 'Marginal sea of the Western Pacific Ocean, extending from the Karimata and Malacca straits to the Strait of Taiwan.'
  },

  // Global Maritime Ports & Cities
  {
    id: 'colombo',
    name: 'Colombo, Sri Lanka',
    lat: 6.9271,
    lng: 79.8612,
    isPort: true,
    state: 'Western Province',
    country: 'Sri Lanka',
    type: 'port',
    defaultZoom: 9,
    inDemoCoverage: false,
    description: 'Key southern Indian Ocean & Laccadive Sea maritime gateway with tropical pelagic migratory paths.'
  },
  {
    id: 'dubai',
    name: 'Dubai, UAE',
    lat: 25.2048,
    lng: 55.2708,
    isPort: true,
    state: 'Dubai',
    country: 'United Arab Emirates',
    type: 'port',
    defaultZoom: 9,
    inDemoCoverage: false,
    description: 'Major Persian Gulf maritime trade hub and deep-sea port (Port Rashid & Jebel Ali).'
  },
  {
    id: 'singapore',
    name: 'Singapore',
    lat: 1.3521,
    lng: 103.8198,
    isPort: true,
    state: 'Singapore',
    country: 'Singapore',
    type: 'port',
    defaultZoom: 10,
    inDemoCoverage: false,
    description: 'Global transshipment powerhouse at the vital Malacca-Singapore shipping straits.'
  },
  {
    id: 'jakarta',
    name: 'Jakarta, Indonesia',
    lat: -6.2088,
    lng: 106.8456,
    isPort: true,
    state: 'Java',
    country: 'Indonesia',
    type: 'port',
    defaultZoom: 9,
    inDemoCoverage: false,
    description: 'Port of Tanjung Priok; major maritime center of the Indonesian archipelago.'
  },
  {
    id: 'tokyo',
    name: 'Tokyo, Japan',
    lat: 35.6762,
    lng: 139.6503,
    isPort: true,
    state: 'Kanto',
    country: 'Japan',
    type: 'port',
    defaultZoom: 9,
    inDemoCoverage: false,
    description: 'Tokyo Bay maritime center and Pacific fishing capital at the Kuroshio-Oyashio current confluence.'
  },
  {
    id: 'sydney',
    name: 'Sydney, Australia',
    lat: -33.8688,
    lng: 151.2093,
    isPort: true,
    state: 'New South Wales',
    country: 'Australia',
    type: 'port',
    defaultZoom: 9,
    inDemoCoverage: false,
    description: 'Port Jackson natural harbor on the Tasman Sea and East Australian Current.'
  },
  {
    id: 'cape-town',
    name: 'Cape Town, South Africa',
    lat: -33.9249,
    lng: 18.4241,
    isPort: true,
    state: 'Western Cape',
    country: 'South Africa',
    type: 'port',
    defaultZoom: 9,
    inDemoCoverage: false,
    description: 'Historic Cape of Good Hope Atlantic-Indian Ocean junction and Benguela current upwelling zone.'
  },
  {
    id: 'london',
    name: 'London, UK',
    lat: 51.5074,
    lng: -0.1278,
    isPort: true,
    state: 'Greater London',
    country: 'United Kingdom',
    type: 'city',
    defaultZoom: 9,
    inDemoCoverage: false,
    description: 'Thames estuary port connecting to the North Sea and English Channel.'
  },
  {
    id: 'new-york',
    name: 'New York, USA',
    lat: 40.7128,
    lng: -74.0060,
    isPort: true,
    state: 'New York',
    country: 'United States',
    type: 'port',
    defaultZoom: 9,
    inDemoCoverage: false,
    description: 'Port of New York and New Jersey on the Northwest Atlantic continental shelf.'
  },
  {
    id: 'san-francisco',
    name: 'San Francisco, USA',
    lat: 37.7749,
    lng: -122.4194,
    isPort: true,
    state: 'California',
    country: 'United States',
    type: 'port',
    defaultZoom: 9,
    inDemoCoverage: false,
    description: 'San Francisco Bay and Pacific coastal shelf influenced by the California Current upwelling.'
  },
  {
    id: 'rio-de-janeiro',
    name: 'Rio de Janeiro, Brazil',
    lat: -22.9068,
    lng: -43.1729,
    isPort: true,
    state: 'Rio de Janeiro',
    country: 'Brazil',
    type: 'port',
    defaultZoom: 9,
    inDemoCoverage: false,
    description: 'Guanabara Bay port on the South Atlantic subtropical convergence zone.'
  },
  {
    id: 'honolulu',
    name: 'Honolulu, USA',
    lat: 21.3069,
    lng: -157.8583,
    isPort: true,
    state: 'Hawaii',
    country: 'United States',
    type: 'port',
    defaultZoom: 9,
    inDemoCoverage: false,
    description: 'Central Pacific archipelago maritime hub with deep ocean pelagic billfish ecosystems.'
  }
];

export const INITIAL_MARINE_OBSERVATION: MarineObservation = {
  sst: {
    value: 28.4,
    unit: '°C',
    label: 'Moderate',
    normalMin: 27.0,
    normalMax: 29.5,
    status: 'Optimal'
  },
  chlorophyll: {
    value: 1.82,
    unit: 'mg/m³',
    label: 'High',
    status: 'High'
  },
  salinity: {
    value: 32.8,
    unit: 'PSU'
  },
  dissolvedOxygen: {
    value: 5.6,
    unit: 'mg/L'
  },
  depth: {
    value: 48,
    unit: 'm'
  },
  timestamp: '2026-08-24 09:30 UTC',
  source: 'ISRO Oceansat-3 (OCM-3/SSTM) + INCOIS Telemetry',
  status: 'Demonstration Dataset',
  confidence: 94
};

export const INITIAL_WEATHER_OBSERVATION: WeatherObservation = {
  windSpeed: {
    value: 14,
    unit: 'km/h',
    direction: 'NE',
    status: 'Light'
  },
  waveHeight: {
    value: 0.8,
    unit: 'm',
    status: 'Calm'
  },
  swellPeriod: {
    value: 7.2,
    unit: 's'
  },
  currentSpeed: {
    value: 0.6,
    unit: 'm/s',
    direction: 'NNE'
  },
  rainRisk: {
    value: 10,
    unit: '%',
    status: 'Nil'
  },
  weatherRisk: {
    level: 'LOW',
    summary: 'No active storm cells. Calm Coromandel swell.'
  },
  fishingSuitability: {
    score: 91,
    level: 'High Potential'
  },
  timestamp: '2026-08-24 09:30 UTC',
  source: 'IMD Coastal Radar + NIOT Moored Buoy DS-02',
  status: 'Demonstration Dataset',
  confidence: 92
};

export const POTENTIAL_FISHING_ZONES: FishingZone[] = [
  {
    id: 'zone-a',
    name: 'Zone A — Royapuram Offshore Front',
    code: 'PFZ-CHE-01A',
    lat: 13.1600,
    lng: 80.4600,
    radiusKm: 16,
    suitabilityScore: 91,
    tier: 'High Potential',
    color: '#10B981', // green
    targetSpecies: ['Yellowfin Tuna', 'Indian Mackerel', 'King Seerfish'],
    distanceFromChennaiKm: 24,
    depthMeters: 55,
    sst: 28.2,
    chlorophyll: 2.14,
    windSpeed: 12,
    waveHeight: 0.7,
    safetyStatus: 'Safe',
    recommendedWindow: '05:00 AM – 11:30 AM',
    avoidWindow: 'After 02:00 PM (Thermal Sea Breeze)',
    summary: 'High chlorophyll eddy convergence detected along 50m bathymetric contour with stable thermal gradient.',
    evidence: {
      thermalFront: '0.8°C sharp drop across 4 km transect',
      bloomIntensity: '2.14 mg/m³ peak OCM-3 reflectance',
      oceanEddy: 'Anticyclonic core aggregating forage pelagics',
      distanceFeasibility: '1.2 hr transit from Kasimedu Harbor'
    },
    fuelEstLiters: 35,
    projectedCatchKg: '380 – 520 kg',
    lastUpdated: '1 hour ago'
  },
  {
    id: 'zone-b',
    name: 'Zone B — Puducherry Upwelling Plume',
    code: 'PFZ-PDY-02B',
    lat: 11.9800,
    lng: 80.0800,
    radiusKm: 14,
    suitabilityScore: 82,
    tier: 'Medium Potential',
    color: '#F59E0B', // yellow
    targetSpecies: ['Sardinella Longiceps (Sardines)', 'Carangids (Trevally)', 'Anchovy'],
    distanceFromChennaiKm: 120,
    depthMeters: 42,
    sst: 27.6,
    chlorophyll: 1.76,
    windSpeed: 15,
    waveHeight: 0.9,
    safetyStatus: 'Safe',
    recommendedWindow: '04:30 AM – 10:00 AM',
    avoidWindow: 'Late afternoon swell buildup',
    summary: 'Wind-driven coastal upwelling bringing nutrient-rich bottom waters into surface layers.',
    evidence: {
      thermalFront: 'Cool water tongue (27.6°C) persisting for 18 hrs',
      bloomIntensity: 'Chlorophyll plume extending 12 nm offshore',
      oceanEddy: 'Moderate shear along southern flank',
      distanceFeasibility: '18 km from Puducherry fishing harbor'
    },
    fuelEstLiters: 28,
    projectedCatchKg: '240 – 360 kg',
    lastUpdated: '2 hours ago'
  },
  {
    id: 'zone-c',
    name: 'Zone C — Cuddalore Shelf Convergence',
    code: 'PFZ-CUD-03C',
    lat: 11.6800,
    lng: 80.0400,
    radiusKm: 18,
    suitabilityScore: 88,
    tier: 'High Potential',
    color: '#10B981', // green
    targetSpecies: ['Tiger Shrimp', 'Silver Pomfret', 'Squid', 'Snapper'],
    distanceFromChennaiKm: 165,
    depthMeters: 38,
    sst: 28.5,
    chlorophyll: 1.95,
    windSpeed: 14,
    waveHeight: 0.8,
    safetyStatus: 'Safe',
    recommendedWindow: '05:30 AM – 12:00 PM',
    avoidWindow: 'Night operation without radar caution',
    summary: 'Estuarine nutrient discharge meeting ocean current, forming rich feeding grounds for benthic & pelagic species.',
    evidence: {
      thermalFront: 'Optimal 28.5°C habitat boundary',
      bloomIntensity: 'Elevated phycocyanin and chlorophyll signatures',
      oceanEddy: 'Stable shelf vortex',
      distanceFeasibility: '14 km from Cuddalore Old Town dock'
    },
    fuelEstLiters: 32,
    projectedCatchKg: '310 – 440 kg',
    lastUpdated: '3 hours ago'
  },
  {
    id: 'zone-d',
    name: 'Zone D — Mahabalipuram Deep Ridge',
    code: 'PFZ-MAH-04D',
    lat: 12.5800,
    lng: 80.3800,
    radiusKm: 12,
    suitabilityScore: 76,
    tier: 'Medium Potential',
    color: '#F59E0B', // yellow
    targetSpecies: ['Barracuda', 'Skipjack Tuna', 'Sailfish'],
    distanceFromChennaiKm: 58,
    depthMeters: 75,
    sst: 28.8,
    chlorophyll: 1.35,
    windSpeed: 17,
    waveHeight: 1.1,
    safetyStatus: 'Moderately Safe',
    recommendedWindow: '06:00 AM – 10:30 AM',
    avoidWindow: 'After 01:00 PM due to increasing surface chop',
    summary: 'Deep drop-off ridge with transient pelagic school tracking and moderate chlorophyll density.',
    evidence: {
      thermalFront: 'Weak front with high vertical mixing',
      bloomIntensity: 'Moderate chlorophyll 1.35 mg/m³',
      oceanEddy: 'Linear current boundary along 70m isobath',
      distanceFeasibility: 'Accessible from Muttukadu or Kovalam'
    },
    fuelEstLiters: 45,
    projectedCatchKg: '180 – 290 kg',
    lastUpdated: '4 hours ago'
  },
  {
    id: 'zone-e',
    name: 'Zone E — Nagapattinam Coastal Trench',
    code: 'PFZ-NGP-05E',
    lat: 10.8200,
    lng: 80.1200,
    radiusKm: 20,
    suitabilityScore: 64,
    tier: 'Caution',
    color: '#F59E0B',
    targetSpecies: ['Ribbonfish', 'Anchovy', 'Blue Swimmer Crab'],
    distanceFromChennaiKm: 270,
    depthMeters: 62,
    sst: 29.1,
    chlorophyll: 1.12,
    windSpeed: 21,
    waveHeight: 1.4,
    safetyStatus: 'Caution',
    recommendedWindow: '05:00 AM – 09:00 AM only',
    avoidWindow: 'Afternoon tide reversal & rough rip current',
    summary: 'Palk Strait tidal influence generating rough coastal rip current; moderate fish concentration.',
    evidence: {
      thermalFront: 'Diffuse thermal signature',
      bloomIntensity: 'Scattered chlorophyll bands',
      oceanEddy: 'Fast 1.1 m/s southward current jet',
      distanceFeasibility: '18 km offshore Nagapattinam Port'
    },
    fuelEstLiters: 52,
    projectedCatchKg: '140 – 220 kg',
    lastUpdated: '5 hours ago'
  },
  {
    id: 'zone-f',
    name: 'Zone F — Offshore Bay Trench (International Boundary Proximity)',
    code: 'PFZ-DEEP-06F',
    lat: 12.2000,
    lng: 81.2000,
    radiusKm: 25,
    suitabilityScore: 42,
    tier: 'Caution',
    color: '#EF4444', // red
    targetSpecies: ['Bigeye Tuna', 'Marlin'],
    distanceFromChennaiKm: 140,
    depthMeters: 850,
    sst: 29.4,
    chlorophyll: 0.65,
    windSpeed: 28,
    waveHeight: 2.2,
    safetyStatus: 'Hazardous',
    recommendedWindow: 'Not recommended for small craft (<15m)',
    avoidWindow: 'Continuous high swell risk (>2.0m)',
    summary: 'Deep ocean zone with strong monsoonal current and steep wave dynamics unsuitable for artisanal craft.',
    evidence: {
      thermalFront: 'Homogeneous warm pool',
      bloomIntensity: 'Oligotrophic water (<0.7 mg/m³)',
      oceanEddy: 'Strong divergent surface drift',
      distanceFeasibility: 'Requires multi-day mechanized vessel with AIS'
    },
    fuelEstLiters: 110,
    projectedCatchKg: '90 – 160 kg',
    lastUpdated: '6 hours ago'
  }
];

export const MARINE_ALERTS: MarineAlert[] = [
  {
    id: 'alert-01',
    title: 'Squally Wind Warning off North Tamil Nadu Coast',
    category: 'Weather',
    severity: 'moderate',
    area: 'Ennore to Mahabalipuram (15-40 km offshore)',
    issuedAt: '2026-08-24 06:00 UTC',
    expiresAt: '2026-08-25 18:00 UTC',
    description: 'Gusty northeasterly winds reaching 35-45 km/h expected during afternoon convective cloud formation.',
    recommendations: [
      'Artisanal FRP boats advise returning to harbor before 14:00 hrs',
      'Maintain VHF Channel 16 listening watch',
      'Avoid anchoring near exposed sandbars'
    ],
    affectedPorts: ['Chennai Port', 'Royapuram Kasimedu', 'Ennore'],
    bulletinId: 'IMD-MA-2026-08-884'
  },
  {
    id: 'alert-02',
    title: 'High Swell & Tidal Surge Advisory',
    category: 'High Swell',
    severity: 'low',
    area: 'Puducherry & Cuddalore Coastal Belt',
    issuedAt: '2026-08-24 04:00 UTC',
    expiresAt: '2026-08-25 12:00 UTC',
    description: 'Southern ocean swell arriving with 12-14 second periods, causing breaker waves of 1.2m to 1.5m at harbor mouths during high tide.',
    recommendations: [
      'Exercise caution while navigating narrow harbor entrance bar',
      'Secure shore-moored country craft above spring high tide line'
    ],
    affectedPorts: ['Puducherry Harbor', 'Cuddalore Port'],
    bulletinId: 'INCOIS-SS-2026-TN-042'
  },
  {
    id: 'alert-03',
    title: 'Chlorophyll Bloom & Pelagic Advisory (Zone A & C)',
    category: 'PFZ Advisory',
    severity: 'low',
    area: 'Chennai Offshore 20-30 km & Cuddalore 15 km',
    issuedAt: '2026-08-24 07:30 UTC',
    expiresAt: '2026-08-26 00:00 UTC',
    description: 'Exceptional chlorophyll-a bloom (1.9 - 2.2 mg/m³) mapped via Oceansat-3 OCM sensor with dense sardine and mackerel schools.',
    recommendations: [
      'High catch potential for purse-seiners and ring-seiners',
      'Target depth range: 25 - 45 meters'
    ],
    affectedPorts: ['Kasimedu Harbor', 'Cuddalore Old Town'],
    bulletinId: 'INCOIS-ISRO-PFZ-2026-119'
  }
];

export const ALL_REGIONAL_MARINE_ALERTS: MarineAlert[] = [
  ...MARINE_ALERTS,
  // Mumbai Alerts
  {
    id: 'alert-mumbai-01',
    title: 'Konkan Coast Localized Thermal Wind Advisory',
    category: 'Weather',
    severity: 'moderate',
    area: 'Mumbai Harbour to Alibaug (15-30 km offshore)',
    issuedAt: '2026-08-24 05:30 UTC',
    expiresAt: '2026-08-25 17:00 UTC',
    description: 'Afternoon thermal gradient expected to generate gusty northwesterlies up to 32 km/h across Mumbai outer anchorage.',
    recommendations: [
      'Artisanal FRP craft advise completing fishing operations before 13:30 hrs',
      'Maintain standard VHF Channel 16 watch'
    ],
    affectedPorts: ['Sassoon Dock', 'Mumbai Port', 'Versova', 'Alibaug'],
    bulletinId: 'IMD-MUM-2026-08-412'
  },
  {
    id: 'alert-mumbai-02',
    title: 'Arabian Sea Swell & Wave Advisory',
    category: 'High Swell',
    severity: 'low',
    area: 'Offshore Mumbai & Ratnagiri shelf (20-50m depth)',
    issuedAt: '2026-08-24 04:00 UTC',
    expiresAt: '2026-08-25 12:00 UTC',
    description: 'South-southwesterly swells of 1.1m to 1.4m. Open sea transit safe for mechanized craft.',
    recommendations: [
      'Exercise caution around Prongs Reef lighthouse approach',
      'Maintain safe headway in tidal currents'
    ],
    affectedPorts: ['Sassoon Dock', 'Karanja', 'Mumbai Port'],
    bulletinId: 'INCOIS-AS-2026-MH-108'
  },
  {
    id: 'alert-mumbai-03',
    title: 'Pelagic Mackerel & Bombay Duck Concentration Notice',
    category: 'PFZ Advisory',
    severity: 'low',
    area: 'Mumbai Continental Shelf (25-45m isobath)',
    issuedAt: '2026-08-24 06:00 UTC',
    expiresAt: '2026-08-26 00:00 UTC',
    description: 'Oceansat-3 OCM mapped high chlorophyll plume (1.85 mg/m³) supporting high pelagic biomass.',
    recommendations: [
      'High catch potential for mechanized purse-seiners and trawl fleet',
      'Target depth range: 20 - 40 meters'
    ],
    affectedPorts: ['Sassoon Dock', 'Versova', 'Mumbai Port'],
    bulletinId: 'INCOIS-ISRO-PFZ-2026-MUM-09'
  },
  // Kochi Alerts
  {
    id: 'alert-kochi-01',
    title: 'Malabar Upwelling & Coastal Current Shear Notice',
    category: 'Ocean Current',
    severity: 'low',
    area: 'Munambam to Cochin Fisheries Harbour',
    issuedAt: '2026-08-24 05:00 UTC',
    expiresAt: '2026-08-25 15:00 UTC',
    description: 'Coastal upwelling jet active with surface current 0.8 m/s southward along the 30m depth contour.',
    recommendations: [
      'Account for southern drift during drift-net deployment',
      'Target boundary fronts for oil sardine and squid'
    ],
    affectedPorts: ['Cochin Fisheries Harbour', 'Munambam', 'Kochi Port'],
    bulletinId: 'INCOIS-KL-2026-08-204'
  },
  {
    id: 'alert-kochi-02',
    title: 'Malabar Coast Afternoon Sea Breeze Advisory',
    category: 'Weather',
    severity: 'low',
    area: 'Chellanam to Vypeen offshore (10-25 km)',
    issuedAt: '2026-08-24 06:30 UTC',
    expiresAt: '2026-08-25 18:00 UTC',
    description: 'Northwesterly sea breeze acceleration expected from 14:00 hrs with wind speeds 20-26 km/h.',
    recommendations: [
      'Small craft advised to plan return transit before 13:30 hrs',
      'Keep navigation lights operational for late return'
    ],
    affectedPorts: ['Cochin Fisheries Harbour', 'Munambam'],
    bulletinId: 'IMD-KOC-2026-08-112'
  },
  // Visakhapatnam Alerts
  {
    id: 'alert-vizag-01',
    title: 'Andhra Offshore Deep Trench Thermal Front Advisory',
    category: 'PFZ Advisory',
    severity: 'low',
    area: 'Visakhapatnam to Gangavaram (20-45 km offshore)',
    issuedAt: '2026-08-24 07:00 UTC',
    expiresAt: '2026-08-26 00:00 UTC',
    description: 'Sharp 0.9°C thermal gradient along the 100m shelf edge with yellowfin tuna and skipjack aggregations.',
    recommendations: [
      'Excellent longline and trolling potential for pelagic tuna fleet',
      'Target 50 - 90m thermocline depth'
    ],
    affectedPorts: ['Visakhapatnam Fishing Harbour', 'Gangavaram Port'],
    bulletinId: 'INCOIS-AP-2026-08-301'
  },
  // Kolkata Alerts
  {
    id: 'alert-kolkata-01',
    title: 'Sundarbans Estuarine Tidal Inflow Watch',
    category: 'Port Warning',
    severity: 'moderate',
    area: 'Sagar Island & Diamond Harbour',
    issuedAt: '2026-08-24 03:30 UTC',
    expiresAt: '2026-08-25 15:00 UTC',
    description: 'Spring tidal bore current reaching 1.2 m/s at estuary mouth. Caution during ebb tide transit.',
    recommendations: [
      'Check tide tables before crossing shallow bar channels',
      'Avoid anchoring in mid-channel fairway'
    ],
    affectedPorts: ['Haldia Dock Complex', 'Namkhana', 'Kolkata Port'],
    bulletinId: 'IWAI-KOL-2026-08-055'
  },
  // Singapore Alerts
  {
    id: 'alert-singapore-01',
    title: 'Singapore Strait Heavy Vessel Traffic & Tidal Current Alert',
    category: 'Port Warning',
    severity: 'moderate',
    area: 'Western Anchorage to Main Strait',
    issuedAt: '2026-08-24 06:00 UTC',
    expiresAt: '2026-08-25 18:00 UTC',
    description: 'High traffic separation scheme transit caution with 1.4 knot tidal stream in southern approaches.',
    recommendations: [
      'Maintain continuous AIS Class B transmission and VHF Channel 12 watch',
      'Strict adherence to Singapore Port Marine Safety regulations'
    ],
    affectedPorts: ['Port of Singapore (PSA)', 'Jurong Port'],
    bulletinId: 'MPA-SG-2026-08-721'
  }
];

// Get Regional Alerts for a Location
export function getRegionalAlerts(locationIdOrName: string): MarineAlert[] {
  const loc = getLocationData(locationIdOrName);
  const id = loc ? loc.id.toLowerCase() : locationIdOrName.toLowerCase();
  const name = loc ? loc.name.toLowerCase() : locationIdOrName.toLowerCase();

  const matched = ALL_REGIONAL_MARINE_ALERTS.filter((a) => {
    if (id === 'mumbai' || name.includes('mumbai')) {
      return a.affectedPorts.some((p) => p.toLowerCase().includes('mumbai') || p.toLowerCase().includes('sassoon') || p.toLowerCase().includes('versova'));
    }
    if (id === 'kochi' || name.includes('kochi') || name.includes('cochin')) {
      return a.affectedPorts.some((p) => p.toLowerCase().includes('cochin') || p.toLowerCase().includes('munambam') || p.toLowerCase().includes('kochi'));
    }
    if (id === 'visakhapatnam' || name.includes('visakhapatnam') || name.includes('vizag')) {
      return a.affectedPorts.some((p) => p.toLowerCase().includes('visakhapatnam') || p.toLowerCase().includes('gangavaram'));
    }
    if (id === 'kolkata' || name.includes('kolkata') || name.includes('haldia')) {
      return a.affectedPorts.some((p) => p.toLowerCase().includes('haldia') || p.toLowerCase().includes('kolkata') || p.toLowerCase().includes('namkhana'));
    }
    if (id === 'singapore' || name.includes('singapore')) {
      return a.affectedPorts.some((p) => p.toLowerCase().includes('singapore') || p.toLowerCase().includes('jurong'));
    }
    if (id === 'chennai' || name.includes('chennai') || name.includes('tamil nadu')) {
      return a.affectedPorts.some((p) => p.toLowerCase().includes('chennai') || p.toLowerCase().includes('kasimedu') || p.toLowerCase().includes('ennore') || p.toLowerCase().includes('puducherry') || p.toLowerCase().includes('cuddalore'));
    }
    return false;
  });

  return matched.length > 0 ? matched : MARINE_ALERTS;
}

export const COMMUNITY_REPORTS: CommunityReport[] = [
  {
    id: 'rep-01',
    fishermanName: 'Capt. Murugan S.',
    vesselName: 'Kadal Thilagam',
    vesselType: 'Mechanized Trawler',
    port: 'Kasimedu, Chennai',
    lat: 13.1450,
    lng: 80.4300,
    timeAgo: '45 mins ago',
    seaState: 'Calm',
    reportedSpecies: 'Yellowfin Tuna & Seerfish',
    catchRate: 'High',
    notes: 'Zone A is very active today! Birds working over feeding schools at 35m depth. Sea is smooth.',
    verified: true
  },
  {
    id: 'rep-02',
    fishermanName: 'P. Anthony Raj',
    vesselName: 'Arogya Matha',
    vesselType: 'Motorized OBM',
    port: 'Puducherry',
    lat: 11.9600,
    lng: 80.0500,
    timeAgo: '2 hrs ago',
    seaState: 'Calm',
    reportedSpecies: 'Indian Mackerel (Kaanangeluthi)',
    catchRate: 'Good',
    notes: 'Moderate current pushing north. 20 boxes of mackerel in 3 hours gillnetting.',
    verified: true
  },
  {
    id: 'rep-03',
    fishermanName: 'K. Balachandran',
    vesselName: 'Velankanni Sea King',
    vesselType: 'Mechanized Trawler',
    port: 'Cuddalore',
    lat: 11.7100,
    lng: 80.0100,
    timeAgo: '3 hrs ago',
    seaState: 'Moderate',
    reportedSpecies: 'White Tiger Prawns & Pomfret',
    catchRate: 'High',
    notes: 'Rich muddy bottom near Zone C. Water color is deep green with rich plankton.',
    verified: true
  },
  {
    id: 'rep-04',
    fishermanName: 'S. Selvam',
    vesselName: 'Meenatchi Amman',
    vesselType: 'Country Craft',
    port: 'Mahabalipuram',
    lat: 12.6100,
    lng: 80.2400,
    timeAgo: '5 hrs ago',
    seaState: 'Moderate',
    reportedSpecies: 'Sardines',
    catchRate: 'Moderate',
    notes: 'Wind picked up slightly around 11:30 AM. Returned safely to beach landing.',
    verified: false
  }
];

export const SENSOR_SOURCES = [
  {
    name: 'ISRO Oceansat-3 (EOS-06)',
    payload: 'Ocean Color Monitor (OCM-3) & SSTM',
    parameters: 'Chlorophyll-a, Sea Surface Temperature (SST), Suspended Sediments',
    resolution: '360m spatial / Daily swath',
    status: 'Operational',
    agency: 'SAC / ISRO & NRSC'
  },
  {
    name: 'Global Argo Robotic Float Array (India Hub)',
    payload: 'Autonomous Subsurface CTD Profiling Floats (0–2000m Depth)',
    parameters: 'Subsurface Temperature Profiles, Halocline Salinity, Deep Currents, Oxygen',
    resolution: 'Continuous 10-day vertical cycle / Iridium satellite uplink',
    status: 'Operational (150+ Indian Ocean Floats)',
    agency: 'INCOIS / MoES & Global Argo Program'
  },
  {
    name: 'INCOIS Coastal Waverider Buoy Network',
    payload: 'Directional Waverider Buoys (Chennai CB-02, Pondy CB-01, Vizag CB-04)',
    parameters: 'Real-time Wave Height, Swell Direction, Sea State Period, SST Ground Truth',
    resolution: 'Continuous telemetry / 30-minute satellite broadcast',
    status: 'Operational',
    agency: 'INCOIS / MoES'
  },
  {
    name: 'NIOT OMNI Deep-Sea Moored Buoy System',
    payload: 'Ocean Moored buoy Network for Northern Indian ocean (BD-08, AD-01)',
    parameters: 'Subsurface Thermistor String, Air-Sea Heat Flux, Wind Vectors, Barometric Pressure',
    resolution: 'Hourly multi-depth telemetry via INSAT / Iridium',
    status: 'Operational',
    agency: 'National Institute of Ocean Technology (NIOT, Chennai)'
  },
  {
    name: 'INSAT-3DR / 3DS',
    payload: 'Imager & Sounder (Thermal IR)',
    parameters: 'Hourly Cloud Motion Vectors, Convective Weather, Sea Surface Temp',
    resolution: '1 km IR / 15-minute cadence',
    status: 'Operational',
    agency: 'ISRO / IMD'
  },
  {
    name: 'NOAA / INCOIS Global Drifter Program (GDP)',
    payload: 'SVP-B Surface Velocity Drifting Buoys',
    parameters: 'Lagrangian Surface Currents, Barometric Pressure, Surface Drift Velocity',
    resolution: 'Hourly GPS positions via Argos-4',
    status: 'Operational',
    agency: 'NOAA & INCOIS'
  },
  {
    name: 'IMD Chennai Doppler Weather Radar (DWR)',
    payload: 'S-Band Doppler Radar (Port of Chennai)',
    parameters: 'Precipitation reflectivity, Squall velocity, Storm cell tracking',
    resolution: '250m radial / 10-minute scan',
    status: 'Operational',
    agency: 'India Meteorological Department'
  }
];

// In-Situ Ocean Floats & Moored Buoys (Argo, Waveriders, NIOT OMNI, Drifters)
export const OCEAN_FLOATS_DATA: OceanFloatPoint[] = [
  {
    id: 'incois-wb-cb02',
    name: 'INCOIS Coastal Waverider CB-02',
    wmoId: 'WMO-23091',
    type: 'INCOIS Waverider Buoy',
    lat: 12.6200,
    lng: 80.2400,
    seaRegion: 'Coromandel Coast (Off Mahabalipuram)',
    agency: 'INCOIS Coastal Network',
    deploymentDate: '2023-04-12',
    lastUplink: '12 mins ago (Live Telemetry)',
    status: 'Transmitting',
    depthProfileMeters: 35,
    measurements: {
      surfaceTempC: 28.6,
      subsurfaceTempC_100m: 27.8,
      salinityPsu: 33.8,
      significantWaveHeightM: 1.2,
      wavePeriodSec: 7.4,
      currentSpeedKnots: 0.8,
      currentDirectionDeg: 38,
      pressureDbar: 3.5
    },
    transmissionLink: 'INSAT-3DR VHF & 4G/GPRS Hybrid Telemetry',
    description: 'Anchored 8.5 NM offshore from Mahabalipuram Lighthouse. Primary ground-truth station for northern Tamil Nadu nearshore swell and sea-state forecasting.'
  },
  {
    id: 'incois-wb-cb01',
    name: 'INCOIS Waverider Buoy CB-01 (Chennai Harbour)',
    wmoId: 'WMO-23092',
    type: 'INCOIS Waverider Buoy',
    lat: 13.1150,
    lng: 80.3650,
    seaRegion: 'North Coromandel (Off Kasimedu / Ennore)',
    agency: 'INCOIS Coastal Network',
    deploymentDate: '2022-11-05',
    lastUplink: '8 mins ago (Live Telemetry)',
    status: 'Transmitting',
    depthProfileMeters: 42,
    measurements: {
      surfaceTempC: 28.9,
      subsurfaceTempC_100m: 27.9,
      salinityPsu: 33.6,
      significantWaveHeightM: 1.4,
      wavePeriodSec: 7.8,
      currentSpeedKnots: 1.1,
      currentDirectionDeg: 45,
      pressureDbar: 4.2
    },
    transmissionLink: 'INSAT-3DS Satellite Downlink',
    description: 'Deploys high-precision accelerometers for significant wave height, peak swell direction, and SST calibration outside Chennai shipping channel.'
  },
  {
    id: 'argo-in-2902189',
    name: 'Argo Robotic Float 2902189',
    wmoId: 'WMO-2902189',
    type: 'Argo Subsurface Float',
    lat: 12.8500,
    lng: 81.1500,
    seaRegion: 'Central Bay of Bengal Trench',
    agency: 'INCOIS / Argo India',
    deploymentDate: '2021-09-18',
    lastUplink: '2 hours ago (Ascended to Surface)',
    status: 'Profiling',
    depthProfileMeters: 2000,
    measurements: {
      surfaceTempC: 28.4,
      subsurfaceTempC_100m: 22.1,
      salinityPsu: 34.2,
      currentSpeedKnots: 0.6,
      currentDirectionDeg: 120,
      oxygenUmolKg: 184,
      pressureDbar: 1980
    },
    transmissionLink: 'Iridium SBD Satellite Transceiver (Two-Way)',
    description: 'Autonomous CTD float executing 10-day vertical profiling cycles from 2,000m depth to surface. Captures the subsurface halocline and cold-water upwelling thermal fronts that attract pelagic Tuna.'
  },
  {
    id: 'niot-omni-bd08',
    name: 'NIOT OMNI Deep-Sea Buoy BD-08',
    wmoId: 'WMO-23008',
    type: 'NIOT OMNI Deep-Sea Buoy',
    lat: 13.9800,
    lng: 82.5200,
    seaRegion: 'Deep Bay of Bengal Basin',
    agency: 'NIOT / MoES',
    deploymentDate: '2020-03-24',
    lastUplink: '25 mins ago (Hourly Telemetry)',
    status: 'Active',
    depthProfileMeters: 500,
    measurements: {
      surfaceTempC: 28.7,
      subsurfaceTempC_100m: 23.4,
      salinityPsu: 33.9,
      significantWaveHeightM: 1.6,
      wavePeriodSec: 8.2,
      currentSpeedKnots: 1.4,
      currentDirectionDeg: 62,
      pressureDbar: 52
    },
    transmissionLink: 'INSAT & Iridium Dual Redundant Satellite Transceiver',
    description: 'Heavy moored buoy equipped with 500m inductive thermistor string, meteorological anemometer, acoustic Doppler current profiler (ADCP), and radiation sensors.'
  },
  {
    id: 'argo-in-2903342',
    name: 'Argo Profiling Float 2903342',
    wmoId: 'WMO-2903342',
    type: 'Argo Subsurface Float',
    lat: 11.4500,
    lng: 80.8200,
    seaRegion: 'Puducherry – Cuddalore Offshore Slope',
    agency: 'INCOIS / Argo India',
    deploymentDate: '2022-06-14',
    lastUplink: '4 hours ago (Surface Uplink)',
    status: 'Profiling',
    depthProfileMeters: 2000,
    measurements: {
      surfaceTempC: 28.2,
      subsurfaceTempC_100m: 21.8,
      salinityPsu: 34.4,
      currentSpeedKnots: 0.9,
      currentDirectionDeg: 88,
      oxygenUmolKg: 192,
      pressureDbar: 1850
    },
    transmissionLink: 'Iridium SBD Satellite Transceiver',
    description: 'Active biogeochemical and physical profiling float monitoring coastal upwelling signatures and thermocline depth variations along the Tamil Nadu continental shelf.'
  },
  {
    id: 'incois-wb-cb03',
    name: 'INCOIS Waverider Buoy CB-03 (Puducherry)',
    wmoId: 'WMO-23093',
    type: 'INCOIS Waverider Buoy',
    lat: 11.9100,
    lng: 79.8850,
    seaRegion: 'Puducherry Coastal Waters',
    agency: 'INCOIS Coastal Network',
    deploymentDate: '2023-01-20',
    lastUplink: '15 mins ago (Live Telemetry)',
    status: 'Transmitting',
    depthProfileMeters: 38,
    measurements: {
      surfaceTempC: 28.3,
      subsurfaceTempC_100m: 27.4,
      salinityPsu: 34.0,
      significantWaveHeightM: 1.1,
      wavePeriodSec: 7.1,
      currentSpeedKnots: 0.7,
      currentDirectionDeg: 50,
      pressureDbar: 3.8
    },
    transmissionLink: 'INSAT-3DR Satellite Downlink',
    description: 'Monitors surf zone dynamics, wave reflections, and coastal current drift off Puducherry Fishing Harbour.'
  },
  {
    id: 'drifter-gdp-44012',
    name: 'Surface Drifter GDP-44012 (SVP-B)',
    wmoId: 'WMO-44012',
    type: 'Surface Drifter Float',
    lat: 12.2000,
    lng: 80.6500,
    seaRegion: 'Coromandel Southward Coastal Current',
    agency: 'NOAA / INCOIS GDP',
    deploymentDate: '2024-01-10',
    lastUplink: '35 mins ago',
    status: 'Active',
    depthProfileMeters: 15,
    measurements: {
      surfaceTempC: 28.5,
      salinityPsu: 33.7,
      currentSpeedKnots: 1.3,
      currentDirectionDeg: 195,
      pressureDbar: 1.5
    },
    transmissionLink: 'Argos-4 Satellite Constellation',
    description: 'Freely drifting surface buoy equipped with a 15-meter holey sock drogue to track exact Lagrangian ocean current vectors and East India Coastal Current (EICC) drift velocity.'
  },
  {
    id: 'niot-omni-ad01',
    name: 'NIOT OMNI Arabian Sea Buoy AD-01',
    wmoId: 'WMO-23001',
    type: 'NIOT OMNI Deep-Sea Buoy',
    lat: 15.0200,
    lng: 69.0500,
    seaRegion: 'Central Arabian Sea',
    agency: 'NIOT / MoES',
    deploymentDate: '2019-10-15',
    lastUplink: '18 mins ago (Live Telemetry)',
    status: 'Active',
    depthProfileMeters: 500,
    measurements: {
      surfaceTempC: 27.6,
      subsurfaceTempC_100m: 20.9,
      salinityPsu: 36.1,
      significantWaveHeightM: 1.8,
      wavePeriodSec: 8.9,
      currentSpeedKnots: 1.2,
      currentDirectionDeg: 310,
      pressureDbar: 50
    },
    transmissionLink: 'INSAT & Iridium Dual Downlink',
    description: 'Key western sentinel buoy tracking Arabian Sea high-salinity water masses, monsoon swells, and tropical storm formations.'
  },
  {
    id: 'incois-wb-kochi',
    name: 'INCOIS Waverider Buoy (Kochi Port)',
    wmoId: 'WMO-23098',
    type: 'INCOIS Waverider Buoy',
    lat: 9.9600,
    lng: 76.1800,
    seaRegion: 'Malabar Coast (Arabian Sea)',
    agency: 'INCOIS Coastal Network',
    deploymentDate: '2022-08-11',
    lastUplink: '5 mins ago (Live Telemetry)',
    status: 'Transmitting',
    depthProfileMeters: 30,
    measurements: {
      surfaceTempC: 27.2,
      subsurfaceTempC_100m: 26.5,
      salinityPsu: 34.8,
      significantWaveHeightM: 1.5,
      wavePeriodSec: 9.1,
      currentSpeedKnots: 1.0,
      currentDirectionDeg: 335,
      pressureDbar: 3.0
    },
    transmissionLink: 'INSAT-3DS Satellite Downlink',
    description: 'Tracks long-period swell entering the Vembanad estuary entrance and provides real-time wave warnings for artisanal purse-seine fishermen.'
  },
  {
    id: 'argo-in-2903511',
    name: 'Argo Deep Profiler 2903511',
    wmoId: 'WMO-2903511',
    type: 'Argo Subsurface Float',
    lat: 17.2000,
    lng: 84.1000,
    seaRegion: 'North Bay of Bengal (Off Vizag)',
    agency: 'INCOIS / Argo India',
    deploymentDate: '2023-05-19',
    lastUplink: '1 hour ago (Surface Uplink)',
    status: 'Profiling',
    depthProfileMeters: 2000,
    measurements: {
      surfaceTempC: 28.8,
      subsurfaceTempC_100m: 21.4,
      salinityPsu: 32.9,
      currentSpeedKnots: 0.8,
      currentDirectionDeg: 75,
      oxygenUmolKg: 178,
      pressureDbar: 1950
    },
    transmissionLink: 'Iridium Satellite SBD',
    description: 'Measures low-salinity riverine freshwater cap from Godavari-Krishna estuaries and captures deep ocean thermocline dynamics.'
  }
];

// Additional Regional Zones for Multi-Region Exploration
export const ALL_REGIONAL_FISHING_ZONES: FishingZone[] = [
  ...POTENTIAL_FISHING_ZONES,
  {
    id: 'zone-mumbai-01',
    name: 'Mumbai Offshore High — Bombay High Shelf',
    code: 'PFZ-MUM-01',
    lat: 19.1200,
    lng: 72.3500,
    radiusKm: 22,
    suitabilityScore: 89,
    tier: 'High Potential',
    color: '#10B981',
    targetSpecies: ['Bombay Duck (Harpadon)', 'Pomfret', 'Indian Salmon (Rawas)', 'Prawns'],
    distanceFromChennaiKm: 1100,
    depthMeters: 65,
    sst: 27.8,
    chlorophyll: 2.35,
    windSpeed: 16,
    waveHeight: 1.1,
    safetyStatus: 'Safe',
    recommendedWindow: '05:30 AM – 11:30 AM',
    avoidWindow: 'Monsoon afternoon gust periods',
    summary: 'High nutrient upwelling on Konkan shelf with dense zooplankton and juvenile clupeid shoals.',
    evidence: {
      thermalFront: '0.9°C divergence boundary',
      bloomIntensity: '2.35 mg/m³ peak OCM-3 Chlorophyll',
      oceanEddy: 'Stable shelf clockwise recirculation',
      distanceFeasibility: '35 km from Sassoon Dock / Versova'
    },
    fuelEstLiters: 42,
    projectedCatchKg: '420 – 580 kg',
    lastUpdated: '1 hour ago'
  },
  {
    id: 'zone-kochi-01',
    name: 'Kochi Malabar Upwelling Front',
    code: 'PFZ-KOC-01',
    lat: 9.8500,
    lng: 75.8500,
    radiusKm: 18,
    suitabilityScore: 93,
    tier: 'High Potential',
    color: '#10B981',
    targetSpecies: ['Oil Sardines', 'Mackerel', 'Squid', 'Anchovies'],
    distanceFromChennaiKm: 650,
    depthMeters: 45,
    sst: 26.9,
    chlorophyll: 3.10,
    windSpeed: 13,
    waveHeight: 0.9,
    safetyStatus: 'Safe',
    recommendedWindow: '05:00 AM – 12:00 PM',
    avoidWindow: 'Late afternoon heavy sea chop',
    summary: 'Intense Malabar coastal upwelling delivering cool, nutrient-packed waters with rich pelagic biomass.',
    evidence: {
      thermalFront: '1.2°C thermal drop across 5 km transect',
      bloomIntensity: '3.10 mg/m³ extreme coastal bloom',
      oceanEddy: 'Cyclonic coastal core',
      distanceFeasibility: '28 km from Munambam / Cochin Fisheries Harbor'
    },
    fuelEstLiters: 38,
    projectedCatchKg: '500 – 720 kg',
    lastUpdated: '2 hours ago'
  },
  {
    id: 'zone-vizag-01',
    name: 'Visakhapatnam Deep Trench Front',
    code: 'PFZ-VTZ-01',
    lat: 17.5500,
    lng: 83.5500,
    radiusKm: 24,
    suitabilityScore: 86,
    tier: 'High Potential',
    color: '#10B981',
    targetSpecies: ['Yellowfin Tuna', 'Skipjack', 'Mahi Mahi', 'Ribbonfish'],
    distanceFromChennaiKm: 620,
    depthMeters: 120,
    sst: 28.6,
    chlorophyll: 1.88,
    windSpeed: 15,
    waveHeight: 1.0,
    safetyStatus: 'Safe',
    recommendedWindow: '04:30 AM – 11:00 AM',
    avoidWindow: 'Afternoon surface thermal drift',
    summary: 'Deep continental slope upwelling front along Andhra shelf attracting large oceanic pelagic predators.',
    evidence: {
      thermalFront: '0.7°C front along 100m isobath',
      bloomIntensity: '1.88 mg/m³ phytoplankton band',
      oceanEddy: 'East India Coastal Current (EICC) vortex',
      distanceFeasibility: '32 km from Vizag Harbor'
    },
    fuelEstLiters: 48,
    projectedCatchKg: '360 – 490 kg',
    lastUpdated: '2 hours ago'
  },
  {
    id: 'zone-goa-01',
    name: 'Goa Mormugao Shelf Convergence',
    code: 'PFZ-GOA-01',
    lat: 15.2200,
    lng: 73.6500,
    radiusKm: 16,
    suitabilityScore: 84,
    tier: 'Medium Potential',
    color: '#F59E0B',
    targetSpecies: ['Kingfish (Surmai)', 'Mackerel', 'Red Snapper', 'Squid'],
    distanceFromChennaiKm: 850,
    depthMeters: 52,
    sst: 27.5,
    chlorophyll: 2.05,
    windSpeed: 14,
    waveHeight: 0.85,
    safetyStatus: 'Safe',
    recommendedWindow: '05:00 AM – 10:30 AM',
    avoidWindow: 'Afternoon thermocline depression',
    summary: 'Zuari estuary discharge mixing with Arabian shelf waters, ideal for motorized ring-seiners.',
    evidence: {
      thermalFront: '0.6°C thermal boundary',
      bloomIntensity: '2.05 mg/m³ chlorophyll plume',
      oceanEddy: 'Gentle northward coastal current',
      distanceFeasibility: '22 km from Betul / Cutbona Jetty'
    },
    fuelEstLiters: 30,
    projectedCatchKg: '280 – 410 kg',
    lastUpdated: '3 hours ago'
  },
  {
    id: 'zone-andaman-01',
    name: 'Andaman South Reef Pelagic Trench',
    code: 'PFZ-AND-01',
    lat: 11.4500,
    lng: 92.9500,
    radiusKm: 25,
    suitabilityScore: 92,
    tier: 'High Potential',
    color: '#10B981',
    targetSpecies: ['Bigeye Tuna', 'Yellowfin', 'Sailfish', 'Grouper', 'Snapper'],
    distanceFromChennaiKm: 1350,
    depthMeters: 350,
    sst: 29.1,
    chlorophyll: 1.45,
    windSpeed: 12,
    waveHeight: 0.7,
    safetyStatus: 'Safe',
    recommendedWindow: '05:00 AM – 01:00 PM',
    avoidWindow: 'Squall rain bands during SW monsoon transitions',
    summary: 'Deep oceanic drop-off near Rutland Island with crystal waters and massive oceanic tuna schools.',
    evidence: {
      thermalFront: 'Steep coral ridge temperature deflection',
      bloomIntensity: '1.45 mg/m³ clear oceanic productivity',
      oceanEddy: 'Andaman Sea internal solitary waves',
      distanceFeasibility: '25 km from Junglighat / Phoenix Bay'
    },
    fuelEstLiters: 55,
    projectedCatchKg: '450 – 650 kg',
    lastUpdated: '4 hours ago'
  },
  {
    id: 'zone-singapore-01',
    name: 'Singapore Strait Pelagic Convergence',
    code: 'PFZ-SGP-01',
    lat: 1.2200,
    lng: 103.8800,
    radiusKm: 15,
    suitabilityScore: 85,
    tier: 'High Potential',
    color: '#10B981',
    targetSpecies: ['Spanish Mackerel (Tenggiri)', 'Giant Trevally', 'Barramundi (Siakap)', 'Squid'],
    distanceFromChennaiKm: 2900,
    depthMeters: 45,
    sst: 29.5,
    chlorophyll: 1.85,
    windSpeed: 11,
    waveHeight: 0.5,
    safetyStatus: 'Safe',
    recommendedWindow: '06:00 AM – 11:30 AM',
    avoidWindow: 'Heavy commercial shipping fairway lanes (TSS)',
    summary: 'Nutrient-rich tidal mixing zone between Malacca Strait and South China Sea with active baitfish aggregation.',
    evidence: {
      thermalFront: '0.6°C temperature gradient at eastern strait entrance',
      bloomIntensity: '1.85 mg/m³ stable chlorophyll reading',
      oceanEddy: 'Tidal rip current boundary',
      distanceFeasibility: '18 km from Jurong / Marina South Pier'
    },
    fuelEstLiters: 32,
    projectedCatchKg: '320 – 460 kg',
    lastUpdated: '1 hour ago'
  },
  {
    id: 'zone-singapore-02',
    name: 'Johor Strait Eastern Shallows',
    code: 'PFZ-SGP-02',
    lat: 1.4100,
    lng: 104.0500,
    radiusKm: 12,
    suitabilityScore: 78,
    tier: 'Medium Potential',
    color: '#F59E0B',
    targetSpecies: ['Mangrove Jack', 'Threadfin (Senangin)', 'Mud Crab'],
    distanceFromChennaiKm: 2920,
    depthMeters: 28,
    sst: 29.8,
    chlorophyll: 2.10,
    windSpeed: 9,
    waveHeight: 0.4,
    safetyStatus: 'Safe',
    recommendedWindow: '05:30 AM – 10:30 AM',
    avoidWindow: 'Afternoon convective showers',
    summary: 'Sheltered estuarine mangrove channel with high primary chlorophyll productivity.',
    evidence: {
      thermalFront: 'Warm estuarine boundary (29.8°C)',
      bloomIntensity: '2.10 mg/m³ localized bloom',
      oceanEddy: 'Calm tidal current flow',
      distanceFeasibility: '12 km from Changi Point'
    },
    fuelEstLiters: 22,
    projectedCatchKg: '190 – 310 kg',
    lastUpdated: '3 hours ago'
  },
  {
    id: 'zone-mumbai-02',
    name: 'Mumbai South — Alibaug Coastal Bank',
    code: 'PFZ-MUM-02',
    lat: 18.7200,
    lng: 72.7000,
    radiusKm: 18,
    suitabilityScore: 84,
    tier: 'Medium Potential',
    color: '#10B981',
    targetSpecies: ['Black Pomfret', 'Indian Mackerel', 'Seerfish', 'Squid'],
    distanceFromChennaiKm: 1080,
    depthMeters: 45,
    sst: 28.0,
    chlorophyll: 2.10,
    windSpeed: 14,
    waveHeight: 1.0,
    safetyStatus: 'Safe',
    recommendedWindow: '05:00 AM – 11:00 AM',
    avoidWindow: 'Afternoon coastal thermal chop',
    summary: 'Shallow coastal bank off Raigad coast with active zooplankton feeding grounds.',
    evidence: {
      thermalFront: '0.7°C front along 30m depth gradient',
      bloomIntensity: '2.10 mg/m³ chlorophyll signature',
      oceanEddy: 'Cyclonic coastal gyre',
      distanceFeasibility: '22 km from Sassoon Dock / Bhaucha Dhakka'
    },
    fuelEstLiters: 34,
    projectedCatchKg: '340 – 480 kg',
    lastUpdated: '2 hours ago'
  },
  {
    id: 'zone-kochi-02',
    name: 'Kochi North — Munambam Pelagic Bank',
    code: 'PFZ-KOC-02',
    lat: 10.1800,
    lng: 75.9200,
    radiusKm: 16,
    suitabilityScore: 88,
    tier: 'High Potential',
    color: '#10B981',
    targetSpecies: ['Tuna (Kera)', 'Threadfin Bream (Kilimeen)', 'Cuttlefish'],
    distanceFromChennaiKm: 660,
    depthMeters: 52,
    sst: 27.2,
    chlorophyll: 2.80,
    windSpeed: 12,
    waveHeight: 0.8,
    safetyStatus: 'Safe',
    recommendedWindow: '05:30 AM – 12:30 PM',
    avoidWindow: 'Late afternoon swell buildup',
    summary: 'Nutrient-rich shelf extension with deep thermocline upwelling.',
    evidence: {
      thermalFront: '1.0°C thermal transition zone',
      bloomIntensity: '2.80 mg/m³ sustained phytoplankton plume',
      oceanEddy: 'Malabar coastal eddy flow',
      distanceFeasibility: '20 km from Munambam Fishing Harbour'
    },
    fuelEstLiters: 30,
    projectedCatchKg: '420 – 590 kg',
    lastUpdated: '3 hours ago'
  },
  {
    id: 'zone-kolkata-01',
    name: 'Sundarbans Estuarine Front — Sandheads',
    code: 'PFZ-KOL-01',
    lat: 21.3500,
    lng: 88.3500,
    radiusKm: 20,
    suitabilityScore: 86,
    tier: 'High Potential',
    color: '#10B981',
    targetSpecies: ['Hilsa (Tenualosa ilisha)', 'Pomfret', 'Tiger Prawns', 'Bhetki'],
    distanceFromChennaiKm: 1400,
    depthMeters: 32,
    sst: 28.6,
    chlorophyll: 2.90,
    windSpeed: 16,
    waveHeight: 1.1,
    safetyStatus: 'Safe',
    recommendedWindow: '05:00 AM – 11:30 AM',
    avoidWindow: 'Spring tide bore and low visibility periods',
    summary: 'High nutrient discharge from Ganges-Brahmaputra delta meeting northern Bay of Bengal saline waters.',
    evidence: {
      thermalFront: 'Salinity and temperature mixing front',
      bloomIntensity: '2.90 mg/m³ extreme estuarine bloom',
      oceanEddy: 'Tidal plume convergence',
      distanceFeasibility: '35 km from Kakdwip / Frasergunj Harbor'
    },
    fuelEstLiters: 40,
    projectedCatchKg: '450 – 620 kg',
    lastUpdated: '2 hours ago'
  }
];

// Helper to get PFZs sorted and annotated by distance to any given location point
export function getRegionalFishingZones(location?: LocationPoint | { lat?: number; lng?: number; latitude?: number; longitude?: number }): FishingZone[] {
  if (!location) return ALL_REGIONAL_FISHING_ZONES;
  
  const lat = location.lat ?? (location as any).latitude ?? 13.0827;
  const lng = location.lng ?? (location as any).longitude ?? 80.2707;

  // Calculate distance from this location to every PFZ
  return [...ALL_REGIONAL_FISHING_ZONES].sort((a, b) => {
    const distA = Math.hypot(a.lat - lat, (a.lng - lng) * Math.cos(lat * Math.PI / 180));
    const distB = Math.hypot(b.lat - lat, (b.lng - lng) * Math.cos(lat * Math.PI / 180));
    return distA - distB;
  });
}

// Demo Coverage Checker
export function isInsideDemoCoverage(lat: number, lng: number): boolean {
  // Indian Coastal Waters, Bay of Bengal, Arabian Sea, Andaman Sea
  return lat >= 4.0 && lat <= 25.5 && lng >= 64.0 && lng <= 96.5;
}

// Location Data Helper
export function getLocationData(queryOrId: string): LocationPoint | undefined {
  if (!queryOrId) return undefined;
  const q = queryOrId.toLowerCase().trim();

  // Direct ID match in coastal locations
  const byId = COASTAL_LOCATIONS.find((l) => l?.id && l.id.toLowerCase() === q);
  if (byId) return byId;

  // Exact or prefix name match
  const byNameExact = COASTAL_LOCATIONS.find((l) => l?.name && l.name.toLowerCase() === q);
  if (byNameExact) return byNameExact;

  // Partial match across name, state, country, or id in COASTAL_LOCATIONS
  const matchedCoastal = COASTAL_LOCATIONS.find((l) => {
    if (!l || !l.name) return false;
    const nameLower = l.name.toLowerCase();
    const idLower = (l.id || '').toLowerCase();
    const stateLower = (l.state || '').toLowerCase();
    const countryLower = (l.country || '').toLowerCase();
    const cityPart = nameLower.split(',')[0].trim();
    return nameLower.includes(q) || 
      q.includes(nameLower) || 
      idLower.includes(q) || 
      q.includes(idLower) || 
      cityPart === q || 
      nameLower.startsWith(q) ||
      (stateLower && stateLower.includes(q)) ||
      (countryLower && countryLower.includes(q));
  });
  if (matchedCoastal) return matchedCoastal;

  // Fallback to global master locations
  const globalLoc = findGlobalLocation(queryOrId);
  if (globalLoc) {
    return toLocationPoint(globalLoc);
  }

  return undefined;
}

// Location-specific Marine Condition Lookup
export function getMarineConditions(locationIdOrName: string): MarineObservation {
  const loc = getLocationData(locationIdOrName);
  const id = loc ? loc.id : locationIdOrName.toLowerCase();

  switch (id) {
    case 'mumbai':
      return {
        sst: { value: 27.8, unit: '°C', label: 'Optimal', normalMin: 26.5, normalMax: 29.0, status: 'Optimal' },
        chlorophyll: { value: 2.35, unit: 'mg/m³', label: 'Very High', status: 'High' },
        salinity: { value: 35.6, unit: 'PSU' },
        dissolvedOxygen: { value: 5.8, unit: 'mg/L' },
        depth: { value: 55, unit: 'm' },
        timestamp: 'Live ISRO Telemetry',
        source: 'ISRO Oceansat-3 (OCM-3/SSTM) + INCOIS Western Buoy MB-01',
        status: 'Demonstration Dataset',
        confidence: 93
      };
    case 'kochi':
      return {
        sst: { value: 26.9, unit: '°C', label: 'Cool Upwelling', normalMin: 26.0, normalMax: 28.5, status: 'Optimal' },
        chlorophyll: { value: 3.10, unit: 'mg/m³', label: 'Extreme Bloom', status: 'High' },
        salinity: { value: 34.2, unit: 'PSU' },
        dissolvedOxygen: { value: 6.1, unit: 'mg/L' },
        depth: { value: 42, unit: 'm' },
        timestamp: 'Live INCOIS Buoy',
        source: 'INCOIS Malabar Waverider + Oceansat-3 OCM',
        status: 'Demonstration Dataset',
        confidence: 96
      };
    case 'visakhapatnam':
      return {
        sst: { value: 28.6, unit: '°C', label: 'Warm Trench', normalMin: 27.5, normalMax: 29.8, status: 'Optimal' },
        chlorophyll: { value: 1.88, unit: 'mg/m³', label: 'High', status: 'High' },
        salinity: { value: 31.8, unit: 'PSU' },
        dissolvedOxygen: { value: 5.4, unit: 'mg/L' },
        depth: { value: 120, unit: 'm' },
        timestamp: 'Live Coastal Radar',
        source: 'ISRO Oceansat-3 + IMD Visakhapatnam Doppler',
        status: 'Demonstration Dataset',
        confidence: 91
      };
    case 'goa':
      return {
        sst: { value: 27.5, unit: '°C', label: 'Optimal', normalMin: 26.5, normalMax: 29.0, status: 'Optimal' },
        chlorophyll: { value: 2.05, unit: 'mg/m³', label: 'High', status: 'High' },
        salinity: { value: 35.1, unit: 'PSU' },
        dissolvedOxygen: { value: 5.7, unit: 'mg/L' },
        depth: { value: 48, unit: 'm' },
        timestamp: 'Live NIO Goa Sensor',
        source: 'NIO Goa Coastal Station + Oceansat-3',
        status: 'Demonstration Dataset',
        confidence: 92
      };
    case 'kolkata':
      return {
        sst: { value: 29.0, unit: '°C', label: 'Warm Estuarine', normalMin: 27.5, normalMax: 30.0, status: 'Warm' },
        chlorophyll: { value: 2.75, unit: 'mg/m³', label: 'High Nutrient', status: 'High' },
        salinity: { value: 24.5, unit: 'PSU' },
        dissolvedOxygen: { value: 5.2, unit: 'mg/L' },
        depth: { value: 26, unit: 'm' },
        timestamp: 'Live Hooghly Riverine Station',
        source: 'IMD Kolkata + Oceansat-3 SSTM',
        status: 'Demonstration Dataset',
        confidence: 90
      };
    case 'colombo':
      return {
        sst: { value: 28.9, unit: '°C', label: 'Tropical Oceanic', normalMin: 27.8, normalMax: 29.8, status: 'Optimal' },
        chlorophyll: { value: 1.42, unit: 'mg/m³', label: 'Moderate', status: 'Moderate' },
        salinity: { value: 34.8, unit: 'PSU' },
        dissolvedOxygen: { value: 5.5, unit: 'mg/L' },
        depth: { value: 320, unit: 'm' },
        timestamp: 'NARA Sri Lanka / INCOIS Relay',
        source: 'INCOIS Satellite Relay + Regional Buoy',
        status: 'Demonstration Dataset',
        confidence: 89
      };
    case 'andaman':
      return {
        sst: { value: 29.1, unit: '°C', label: 'Tropical Trench', normalMin: 28.0, normalMax: 30.0, status: 'Optimal' },
        chlorophyll: { value: 1.45, unit: 'mg/m³', label: 'Moderate Pelagic', status: 'Moderate' },
        salinity: { value: 33.2, unit: 'PSU' },
        dissolvedOxygen: { value: 5.9, unit: 'mg/L' },
        depth: { value: 450, unit: 'm' },
        timestamp: 'Port Blair INCOIS Station',
        source: 'ISRO EOS-06 / OCM-3 + Deep Sea Buoy DS-03',
        status: 'Demonstration Dataset',
        confidence: 94
      };
    case 'arabian-sea':
      return {
        sst: { value: 27.4, unit: '°C', label: 'Open Basin', normalMin: 26.0, normalMax: 29.0, status: 'Optimal' },
        chlorophyll: { value: 1.95, unit: 'mg/m³', label: 'High', status: 'High' },
        salinity: { value: 36.2, unit: 'PSU' },
        dissolvedOxygen: { value: 5.6, unit: 'mg/L' },
        depth: { value: 2400, unit: 'm' },
        timestamp: 'Arabian Sea Moored Array',
        source: 'RAMA Moored Buoy Array + Oceansat-3',
        status: 'Demonstration Dataset',
        confidence: 95
      };
    case 'bay-of-bengal':
      return {
        sst: { value: 28.8, unit: '°C', label: 'Tropical Stratified', normalMin: 27.5, normalMax: 30.0, status: 'Optimal' },
        chlorophyll: { value: 1.65, unit: 'mg/m³', label: 'Moderate-High', status: 'Moderate' },
        salinity: { value: 31.4, unit: 'PSU' },
        dissolvedOxygen: { value: 5.3, unit: 'mg/L' },
        depth: { value: 2100, unit: 'm' },
        timestamp: 'Bay of Bengal Moored Array',
        source: 'INCOIS OMNI Buoy BD-08 + Oceansat-3',
        status: 'Demonstration Dataset',
        confidence: 94
      };
    case 'indian-ocean':
      return {
        sst: { value: 29.2, unit: '°C', label: 'Equatorial Warm Pool', normalMin: 28.0, normalMax: 30.2, status: 'Optimal' },
        chlorophyll: { value: 0.95, unit: 'mg/m³', label: 'Oligotrophic', status: 'Low' },
        salinity: { value: 34.5, unit: 'PSU' },
        dissolvedOxygen: { value: 5.4, unit: 'mg/L' },
        depth: { value: 3800, unit: 'm' },
        timestamp: 'Equatorial Deep Mooring',
        source: 'Global Ocean Observing System (GOOS) + ISRO',
        status: 'Demonstration Dataset',
        confidence: 92
      };
    case 'singapore':
      return {
        sst: { value: 29.5, unit: '°C', label: 'Tropical Equatorial', normalMin: 28.5, normalMax: 30.5, status: 'Optimal' },
        chlorophyll: { value: 1.85, unit: 'mg/m³', label: 'Moderate-High Plume', status: 'High' },
        salinity: { value: 32.2, unit: 'PSU' },
        dissolvedOxygen: { value: 5.7, unit: 'mg/L' },
        depth: { value: 45, unit: 'm' },
        timestamp: 'Singapore Strait Coastal Sensor',
        source: 'MPA Singapore Marine Sensors + Satellite Models',
        status: 'Prototype Simulation',
        confidence: 90
      };
    case 'dubai':
      return {
        sst: { value: 31.2, unit: '°C', label: 'Warm Persian Gulf', normalMin: 29.0, normalMax: 33.0, status: 'Warm' },
        chlorophyll: { value: 1.15, unit: 'mg/m³', label: 'Moderate Pelagic', status: 'Moderate' },
        salinity: { value: 39.5, unit: 'PSU' },
        dissolvedOxygen: { value: 4.9, unit: 'mg/L' },
        depth: { value: 35, unit: 'm' },
        timestamp: 'Port Rashid Marine Sensor',
        source: 'Persian Gulf Hydrographic Sensor Relay',
        status: 'Prototype Simulation',
        confidence: 88
      };
    default:
      return INITIAL_MARINE_OBSERVATION;
  }
}

// Location-specific Weather Lookup
export function getWeatherObservation(locationIdOrName: string): WeatherObservation {
  const loc = getLocationData(locationIdOrName);
  const id = loc ? loc.id : locationIdOrName.toLowerCase();

  switch (id) {
    case 'mumbai':
      return {
        windSpeed: { value: 16, unit: 'km/h', direction: 'NW', status: 'Moderate' },
        waveHeight: { value: 1.1, unit: 'm', status: 'Moderate' },
        swellPeriod: { value: 8.4, unit: 's' },
        currentSpeed: { value: 0.8, unit: 'm/s', direction: 'SSE' },
        rainRisk: { value: 15, unit: '%', status: 'Light' },
        weatherRisk: { level: 'LOW', summary: 'Good Konkan navigation window. Minor offshore chop.' },
        fishingSuitability: { score: 89, level: 'High Potential' },
        timestamp: 'Live IMD Colaba Forecast',
        source: 'IMD Mumbai + Sassoon Coastal Waverider',
        status: 'Demonstration Dataset',
        confidence: 93
      };
    case 'kochi':
      return {
        windSpeed: { value: 13, unit: 'km/h', direction: 'WNW', status: 'Light' },
        waveHeight: { value: 0.9, unit: 'm', status: 'Calm' },
        swellPeriod: { value: 9.1, unit: 's' },
        currentSpeed: { value: 0.7, unit: 'm/s', direction: 'SE' },
        rainRisk: { value: 20, unit: '%', status: 'Light' },
        weatherRisk: { level: 'LOW', summary: 'Calm Malabar morning sea state. Optimal purse-seine weather.' },
        fishingSuitability: { score: 93, level: 'High Potential' },
        timestamp: 'Live IMD Cochin Telemetry',
        source: 'IMD Cochin + INCOIS Waverider Buoy',
        status: 'Demonstration Dataset',
        confidence: 95
      };
    case 'visakhapatnam':
      return {
        windSpeed: { value: 15, unit: 'km/h', direction: 'ENE', status: 'Moderate' },
        waveHeight: { value: 1.0, unit: 'm', status: 'Calm' },
        swellPeriod: { value: 7.8, unit: 's' },
        currentSpeed: { value: 0.9, unit: 'm/s', direction: 'NE' },
        rainRisk: { value: 10, unit: '%', status: 'Nil' },
        weatherRisk: { level: 'LOW', summary: 'Clear offshore visibility. EICC current running steady.' },
        fishingSuitability: { score: 86, level: 'High Potential' },
        timestamp: 'Live Vizag Port Radar',
        source: 'IMD Doppler Radar Vizag + INCOIS',
        status: 'Demonstration Dataset',
        confidence: 91
      };
    case 'goa':
      return {
        windSpeed: { value: 14, unit: 'km/h', direction: 'NW', status: 'Light' },
        waveHeight: { value: 0.85, unit: 'm', status: 'Calm' },
        swellPeriod: { value: 8.0, unit: 's' },
        currentSpeed: { value: 0.5, unit: 'm/s', direction: 'SSE' },
        rainRisk: { value: 5, unit: '%', status: 'Nil' },
        weatherRisk: { level: 'LOW', summary: 'Smooth sea conditions. Ideal artisanal gillnetting window.' },
        fishingSuitability: { score: 84, level: 'High Potential' },
        timestamp: 'Live Panaji Met Center',
        source: 'IMD Goa + NIO Waverider',
        status: 'Demonstration Dataset',
        confidence: 92
      };
    case 'kolkata':
      return {
        windSpeed: { value: 18, unit: 'km/h', direction: 'S', status: 'Moderate' },
        waveHeight: { value: 1.2, unit: 'm', status: 'Moderate' },
        swellPeriod: { value: 6.5, unit: 's' },
        currentSpeed: { value: 1.2, unit: 'm/s', direction: 'S' },
        rainRisk: { value: 30, unit: '%', status: 'Light' },
        weatherRisk: { level: 'MODERATE', summary: 'Active tidal estuarine currents in Hooghly delta. Exercise caution.' },
        fishingSuitability: { score: 78, level: 'Moderate' },
        timestamp: 'Live Kolkata Doppler',
        source: 'IMD Kolkata Doppler Radar',
        status: 'Demonstration Dataset',
        confidence: 88
      };
    case 'colombo':
      return {
        windSpeed: { value: 17, unit: 'km/h', direction: 'SW', status: 'Moderate' },
        waveHeight: { value: 1.3, unit: 'm', status: 'Moderate' },
        swellPeriod: { value: 10.5, unit: 's' },
        currentSpeed: { value: 0.8, unit: 'm/s', direction: 'E' },
        rainRisk: { value: 25, unit: '%', status: 'Light' },
        weatherRisk: { level: 'LOW', summary: 'Southern swell passing. Normal tropical fishing conditions.' },
        fishingSuitability: { score: 82, level: 'Moderate' },
        timestamp: 'Colombo Met Department',
        source: 'Sri Lanka Met + Regional Buoys',
        status: 'Demonstration Dataset',
        confidence: 89
      };
    case 'singapore':
      return {
        windSpeed: { value: 11, unit: 'km/h', direction: 'SW', status: 'Light' },
        waveHeight: { value: 0.5, unit: 'm', status: 'Calm' },
        swellPeriod: { value: 6.0, unit: 's' },
        currentSpeed: { value: 0.7, unit: 'm/s', direction: 'E' },
        rainRisk: { value: 20, unit: '%', status: 'Light' },
        weatherRisk: { level: 'LOW', summary: 'Calm strait conditions. Smooth water with light equatorial breeze.' },
        fishingSuitability: { score: 87, level: 'High Potential' },
        timestamp: 'Singapore Meteorological Service Telemetry',
        source: 'NEA Singapore + Satellite Marine Radar',
        status: 'Prototype Simulation',
        confidence: 90
      };
    case 'dubai':
      return {
        windSpeed: { value: 15, unit: 'km/h', direction: 'NW', status: 'Light' },
        waveHeight: { value: 0.8, unit: 'm', status: 'Calm' },
        swellPeriod: { value: 5.5, unit: 's' },
        currentSpeed: { value: 0.4, unit: 'm/s', direction: 'NE' },
        rainRisk: { value: 0, unit: '%', status: 'Nil' },
        weatherRisk: { level: 'LOW', summary: 'Warm, calm Persian Gulf coastal waters. Good navigation visibility.' },
        fishingSuitability: { score: 83, level: 'High Potential' },
        timestamp: 'Dubai Marine Station',
        source: 'UAE NCM Marine Center',
        status: 'Prototype Simulation',
        confidence: 89
      };
    case 'andaman':
      return {
        windSpeed: { value: 12, unit: 'km/h', direction: 'E', status: 'Light' },
        waveHeight: { value: 0.7, unit: 'm', status: 'Calm' },
        swellPeriod: { value: 8.5, unit: 's' },
        currentSpeed: { value: 0.5, unit: 'm/s', direction: 'N' },
        rainRisk: { value: 15, unit: '%', status: 'Nil' },
        weatherRisk: { level: 'LOW', summary: 'Gentle archipelagic breeze. Excellent deep-sea gamefish conditions.' },
        fishingSuitability: { score: 92, level: 'High Potential' },
        timestamp: 'Port Blair Met Radar',
        source: 'IMD Port Blair Radar + INCOIS',
        status: 'Demonstration Dataset',
        confidence: 94
      };
    case 'arabian-sea':
      return {
        windSpeed: { value: 22, unit: 'km/h', direction: 'NW', status: 'Moderate' },
        waveHeight: { value: 1.6, unit: 'm', status: 'Moderate' },
        swellPeriod: { value: 9.8, unit: 's' },
        currentSpeed: { value: 1.0, unit: 'm/s', direction: 'SE' },
        rainRisk: { value: 10, unit: '%', status: 'Nil' },
        weatherRisk: { level: 'MODERATE', summary: 'Moderate open ocean swell. Suitable for multi-day steel vessels.' },
        fishingSuitability: { score: 80, level: 'Moderate' },
        timestamp: 'RAMA Telemetry Broadcast',
        source: 'RAMA Moored Network + IMD Marine',
        status: 'Demonstration Dataset',
        confidence: 94
      };
    case 'bay-of-bengal':
      return {
        windSpeed: { value: 20, unit: 'km/h', direction: 'NE', status: 'Moderate' },
        waveHeight: { value: 1.5, unit: 'm', status: 'Moderate' },
        swellPeriod: { value: 8.6, unit: 's' },
        currentSpeed: { value: 0.9, unit: 'm/s', direction: 'SW' },
        rainRisk: { value: 15, unit: '%', status: 'Light' },
        weatherRisk: { level: 'LOW', summary: 'Standard open basin conditions. No active low-pressure depressions.' },
        fishingSuitability: { score: 85, level: 'High Potential' },
        timestamp: 'INCOIS Basin Broadcast',
        source: 'INCOIS OMNI Array + INSAT-3DS',
        status: 'Demonstration Dataset',
        confidence: 93
      };
    case 'indian-ocean':
      return {
        windSpeed: { value: 24, unit: 'km/h', direction: 'SE', status: 'Moderate' },
        waveHeight: { value: 2.0, unit: 'm', status: 'Rough' },
        swellPeriod: { value: 12.0, unit: 's' },
        currentSpeed: { value: 1.4, unit: 'm/s', direction: 'E' },
        rainRisk: { value: 20, unit: '%', status: 'Light' },
        weatherRisk: { level: 'MODERATE', summary: 'Long period southern ocean swell. Caution for small craft.' },
        fishingSuitability: { score: 70, level: 'Moderate' },
        timestamp: 'Equatorial Mooring Telemetry',
        source: 'GOOS Ocean Observing Array',
        status: 'Demonstration Dataset',
        confidence: 91
      };
    default:
      return INITIAL_WEATHER_OBSERVATION;
  }
}

// Get Fishing Zones for a Location
export function getFishingZonesForLocation(locationIdOrName: string): FishingZone[] {
  const loc = getLocationData(locationIdOrName);
  const id = loc ? loc.id : locationIdOrName.toLowerCase();

  const matched = ALL_REGIONAL_FISHING_ZONES.filter((z) => {
    if (id === 'mumbai') return z.id.includes('mumbai');
    if (id === 'singapore') return z.id.includes('singapore');
    if (id === 'kochi') return z.id.includes('kochi');
    if (id === 'visakhapatnam') return z.id.includes('vizag');
    if (id === 'goa') return z.id.includes('goa');
    if (id === 'andaman') return z.id.includes('andaman');
    if (id === 'puducherry') return z.id === 'zone-b';
    if (id === 'cuddalore') return z.id === 'zone-c';
    if (id === 'nagapattinam') return z.id === 'zone-e';
    if (id === 'mahabalipuram') return z.id === 'zone-d';
    return z.id.startsWith('zone-') && !z.id.includes('mumbai') && !z.id.includes('singapore') && !z.id.includes('kochi') && !z.id.includes('vizag') && !z.id.includes('goa') && !z.id.includes('andaman');
  });

  return matched.length > 0 ? matched : POTENTIAL_FISHING_ZONES;
}

// Standard Vessel Operational Specifications
export const VESSEL_CONFIGS: Record<string, {
  type: string;
  defaultSpeed: number;
  minSpeed: number;
  maxSpeed: number;
  fuelRatePerHour: number;
  maxSafeWaveHeight: number;
  maxSafeWindSpeed: number;
  description: string;
  hullClass: string;
}> = {
  'Motorized Traditional (OBM)': {
    type: 'Motorized Traditional (OBM)',
    defaultSpeed: 8.5,
    minSpeed: 4.0,
    maxSpeed: 12.0,
    fuelRatePerHour: 7.5,
    maxSafeWaveHeight: 1.4,
    maxSafeWindSpeed: 30,
    description: '28-32ft FRP Vallam/Kattumaram with Outboard Motor (9.9–25 HP). Single-day artisanal coastal transit.',
    hullClass: 'Planer / Open Displacement'
  },
  'Artisanal FRP': {
    type: 'Artisanal FRP',
    defaultSpeed: 10.0,
    minSpeed: 5.0,
    maxSpeed: 14.0,
    fuelRatePerHour: 9.5,
    maxSafeWaveHeight: 1.8,
    maxSafeWindSpeed: 36,
    description: '30-36ft Reinforced Fiberglass Motorized Boat (30–60 HP). Rapid coastal and near-offshore operations.',
    hullClass: 'Semi-Displacement FRP'
  },
  'Mechanized Trawler / Gillnetter': {
    type: 'Mechanized Trawler / Gillnetter',
    defaultSpeed: 8.0,
    minSpeed: 4.5,
    maxSpeed: 11.5,
    fuelRatePerHour: 16.0,
    maxSafeWaveHeight: 2.2,
    maxSafeWindSpeed: 45,
    description: '45-60ft Inboard Diesel Mechanized Craft (110–180 HP). Multi-day shelf and slope bottom/pelagic trawling.',
    hullClass: 'Heavy Displacement Steel/Wood'
  },
  'Deep-Sea Tuna Longliner': {
    type: 'Deep-Sea Tuna Longliner',
    defaultSpeed: 12.0,
    minSpeed: 6.0,
    maxSpeed: 18.0,
    fuelRatePerHour: 28.0,
    maxSafeWaveHeight: 2.8,
    maxSafeWindSpeed: 52,
    description: '50-85ft Deep Oceanic Pelagic Vessel (200–350 HP). Multi-day oceanic tuna longlining.',
    hullClass: 'Deep-Draft Pelagic'
  }
};

