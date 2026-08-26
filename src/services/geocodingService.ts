export interface CoastalPortDef {
  id: string;
  name: string;
  category: 'port' | 'harbour';
  categoryLabel: string;
  lat: number;
  lng: number;
  state: string;
  country: string;
  description: string;
  typicalSst: number;
  typicalWaveHeight: number;
  typicalWindSpeed: number;
  typicalChlorophyll: number;
  typicalSuitability: number;
}

export interface ResolvedPlaceInfo {
  name: string;
  category: 'airport' | 'port' | 'harbour' | 'city' | 'town' | 'beach' | 'island' | 'landmark' | 'naval_base' | 'marine_zone' | 'inland' | 'general';
  categoryLabel: string;
  suburb?: string;
  city?: string;
  state?: string;
  country?: string;
  fullAddress?: string;
  iata?: string;
  lat: number;
  lng: number;
  nearestPortName?: string;
  nearestPortDistanceNm?: number;
  nearestPortDistanceKm?: number;
  nearestPortBearing?: string;
  nearestPortCoords?: [number, number];
  isSeaLocation?: boolean;
  isTerrestrial?: boolean;
  terrestrialWeather?: {
    airTemp: number;
    windSpeed: number;
    humidity: number;
    condition: string;
  };
  coastalSeaState?: {
    portName: string;
    waveHeight: number;
    sst: number;
    windSpeed: number;
    chlorophyll: number;
    suitability: number;
  };
}

// Built-in landmark catalog for instantaneous 0ms accurate recognition
interface LandmarkDef {
  name: string;
  category: ResolvedPlaceInfo['category'];
  categoryLabel: string;
  lat: number;
  lng: number;
  radiusKm: number;
  city?: string;
  state?: string;
  country?: string;
  iata?: string;
  isTerrestrial?: boolean;
}

// Major Indian Commercial Seaports & Mechanized Fishing Harbours
export const COASTAL_FISHING_PORTS: CoastalPortDef[] = [
  // --- Tamil Nadu & Puducherry ---
  {
    id: 'port-kasimedu',
    name: 'Kasimedu Fishing Harbour (Royapuram, Chennai)',
    category: 'harbour',
    categoryLabel: 'Mechanized Deep-Sea Trawler Fleet Base',
    lat: 13.1250,
    lng: 80.3020,
    state: 'Tamil Nadu',
    country: 'India',
    description: 'Premier mechanized gillnetter and trawler harbor in northern Tamil Nadu with high pelagic catch.',
    typicalSst: 28.4,
    typicalWaveHeight: 0.8,
    typicalWindSpeed: 14,
    typicalChlorophyll: 1.85,
    typicalSuitability: 88
  },
  {
    id: 'port-chennai',
    name: 'Chennai Port Trust (Deepwater)',
    category: 'port',
    categoryLabel: 'Major Deepwater Seaport & Coastal Terminal',
    lat: 13.0844,
    lng: 80.2944,
    state: 'Tamil Nadu',
    country: 'India',
    description: 'Historic major seaport in the Bay of Bengal handling container and coastal cargo shipping.',
    typicalSst: 28.3,
    typicalWaveHeight: 0.9,
    typicalWindSpeed: 15,
    typicalChlorophyll: 1.60,
    typicalSuitability: 82
  },
  {
    id: 'port-ennore',
    name: 'Kamarajar Port (Ennore)',
    category: 'port',
    categoryLabel: 'Major Bulk Seaport & Lagoon Access',
    lat: 13.2667,
    lng: 80.3333,
    state: 'Tamil Nadu',
    country: 'India',
    description: 'Modern corporate port north of Chennai adjacent to Pulicat lagoon fisheries.',
    typicalSst: 28.5,
    typicalWaveHeight: 0.8,
    typicalWindSpeed: 13,
    typicalChlorophyll: 2.10,
    typicalSuitability: 90
  },
  {
    id: 'port-cuddalore',
    name: 'Cuddalore Old Town Fishing Harbour',
    category: 'harbour',
    categoryLabel: 'Estuarine Fishing Harbour & Landing Base',
    lat: 11.7250,
    lng: 79.7750,
    state: 'Tamil Nadu',
    country: 'India',
    description: 'Gudilam-Uppanar river mouth confluence with high seasonal carangid and shrimp schools.',
    typicalSst: 28.1,
    typicalWaveHeight: 0.85,
    typicalWindSpeed: 16,
    typicalChlorophyll: 2.20,
    typicalSuitability: 86
  },
  {
    id: 'port-puducherry',
    name: 'Puducherry Fishing Harbour (Thengaithittu)',
    category: 'harbour',
    categoryLabel: 'Artisanal & Mechanized Fisheries Harbour',
    lat: 11.9120,
    lng: 79.8250,
    state: 'Puducherry UT',
    country: 'India',
    description: 'Thengaithittu backwater harbor operating fiber boats and multi-day gillnetters.',
    typicalSst: 28.2,
    typicalWaveHeight: 0.9,
    typicalWindSpeed: 14,
    typicalChlorophyll: 1.95,
    typicalSuitability: 85
  },
  {
    id: 'port-nagapattinam',
    name: 'Nagapattinam Fishing Harbour',
    category: 'harbour',
    categoryLabel: 'Major Fisheries Hub near Point Calimere',
    lat: 10.7620,
    lng: 79.8480,
    state: 'Tamil Nadu',
    country: 'India',
    description: 'Key fisheries port along the Coromandel coast with rich coastal shelf gradient.',
    typicalSst: 28.0,
    typicalWaveHeight: 0.9,
    typicalWindSpeed: 15,
    typicalChlorophyll: 2.05,
    typicalSuitability: 89
  },
  {
    id: 'port-tuticorin',
    name: 'V.O. Chidambaranar Port (Tuticorin)',
    category: 'port',
    categoryLabel: 'All-Weather Deep Seaport & Pearl Fishery',
    lat: 8.7520,
    lng: 78.1920,
    state: 'Tamil Nadu',
    country: 'India',
    description: 'Strategic all-weather seaport in the Gulf of Mannar with high pelagic biodiversity.',
    typicalSst: 27.8,
    typicalWaveHeight: 1.0,
    typicalWindSpeed: 17,
    typicalChlorophyll: 2.40,
    typicalSuitability: 91
  },
  {
    id: 'port-rameswaram',
    name: 'Rameswaram & Mandapam Fisheries Jetty',
    category: 'harbour',
    categoryLabel: 'Palk Bay - Gulf of Mannar Fisheries Hub',
    lat: 9.2880,
    lng: 79.3130,
    state: 'Tamil Nadu',
    country: 'India',
    description: 'Sheltered shallow water fisheries station famous for blue swimming crab and squid.',
    typicalSst: 28.6,
    typicalWaveHeight: 0.6,
    typicalWindSpeed: 12,
    typicalChlorophyll: 2.60,
    typicalSuitability: 94
  },
  {
    id: 'port-colachel',
    name: 'Colachel Fishing Harbour (Kanyakumari)',
    category: 'harbour',
    categoryLabel: 'Deep Sea Longline Tuna Hub',
    lat: 8.1750,
    lng: 77.2550,
    state: 'Tamil Nadu',
    country: 'India',
    description: 'Southwestern oceanic longlining center targeting high-value yellowfin tuna.',
    typicalSst: 27.5,
    typicalWaveHeight: 1.1,
    typicalWindSpeed: 16,
    typicalChlorophyll: 2.30,
    typicalSuitability: 92
  },

  // --- Kerala ---
  {
    id: 'port-kochi',
    name: 'Cochin Fisheries Harbour (Thoppumpady)',
    category: 'harbour',
    categoryLabel: 'Major Multi-Day Gillnetter & Purse-Seine Base',
    lat: 9.9380,
    lng: 76.2640,
    state: 'Kerala',
    country: 'India',
    description: 'Foremost fish landing hub on the southwest coast with active Malabar upwelling.',
    typicalSst: 27.2,
    typicalWaveHeight: 0.9,
    typicalWindSpeed: 13,
    typicalChlorophyll: 3.10,
    typicalSuitability: 96
  },
  {
    id: 'port-vizhinjam',
    name: 'Vizhinjam International Seaport & Harbour',
    category: 'port',
    categoryLabel: 'Deepwater Transshipment Hub & Trawler Port',
    lat: 8.3750,
    lng: 76.9950,
    state: 'Kerala',
    country: 'India',
    description: 'Natural deepwater transshipment harbor with deep oceanic access close to shore.',
    typicalSst: 27.4,
    typicalWaveHeight: 1.1,
    typicalWindSpeed: 15,
    typicalChlorophyll: 2.50,
    typicalSuitability: 91
  },
  {
    id: 'port-munambam',
    name: 'Munambam Fishing Harbour (Kochi North)',
    category: 'harbour',
    categoryLabel: 'Mechanized Deep-Sea Fleet Harbour',
    lat: 10.1830,
    lng: 76.1740,
    state: 'Kerala',
    country: 'India',
    description: 'Periyar river mouth harbor hosting hundreds of multi-day deep-sea trawlers.',
    typicalSst: 27.3,
    typicalWaveHeight: 0.85,
    typicalWindSpeed: 14,
    typicalChlorophyll: 2.90,
    typicalSuitability: 93
  },
  {
    id: 'port-neendakara',
    name: 'Neendakara Fishing Harbour (Kollam)',
    category: 'harbour',
    categoryLabel: 'Major Karikkadi Shrimp & Trawler Base',
    lat: 8.9350,
    lng: 76.5380,
    state: 'Kerala',
    country: 'India',
    description: 'Ashtamudi Lake inlet harbor renowned for deep-water shrimp and pelagic fisheries.',
    typicalSst: 27.3,
    typicalWaveHeight: 1.0,
    typicalWindSpeed: 15,
    typicalChlorophyll: 2.80,
    typicalSuitability: 90
  },
  {
    id: 'port-beypore',
    name: 'Beypore Fishing Harbour (Kozhikode)',
    category: 'harbour',
    categoryLabel: 'Historic Malabar Seaport & Fisheries Port',
    lat: 11.1620,
    lng: 75.8050,
    state: 'Kerala',
    country: 'India',
    description: 'Chaliyar river estuary base known for multi-day boat operations and dhow building.',
    typicalSst: 27.5,
    typicalWaveHeight: 0.95,
    typicalWindSpeed: 14,
    typicalChlorophyll: 2.70,
    typicalSuitability: 89
  },

  // --- Karnataka & Goa ---
  {
    id: 'port-mangalore',
    name: 'New Mangalore Port (Panambur) & Bunder',
    category: 'port',
    categoryLabel: 'Major All-Weather Seaport & Fish Landing Center',
    lat: 12.9320,
    lng: 74.8180,
    state: 'Karnataka',
    country: 'India',
    description: 'All-weather port and historic Mangalore Bunder fisheries harbor with high pelagic catch.',
    typicalSst: 27.6,
    typicalWaveHeight: 0.9,
    typicalWindSpeed: 14,
    typicalChlorophyll: 2.60,
    typicalSuitability: 92
  },
  {
    id: 'port-malpe',
    name: 'Malpe Mechanized Fishing Harbour (Udupi)',
    category: 'harbour',
    categoryLabel: 'Premier Purse-Seine Fleet Harbour in India',
    lat: 13.3520,
    lng: 74.6980,
    state: 'Karnataka',
    country: 'India',
    description: 'Largest purse-seine and deep-sea trawler base along the Karnataka coastline.',
    typicalSst: 27.7,
    typicalWaveHeight: 0.85,
    typicalWindSpeed: 13,
    typicalChlorophyll: 2.75,
    typicalSuitability: 94
  },
  {
    id: 'port-mormugao',
    name: 'Mormugao Port & Cutbona Fisheries Jetty (Goa)',
    category: 'port',
    categoryLabel: 'Major Natural Seaport & Fisheries Base',
    lat: 15.4120,
    lng: 73.8050,
    state: 'Goa',
    country: 'India',
    description: 'Natural deepwater harbor at the mouth of the Zuari river with rich coastal biodiversity.',
    typicalSst: 27.8,
    typicalWaveHeight: 0.85,
    typicalWindSpeed: 12,
    typicalChlorophyll: 2.45,
    typicalSuitability: 88
  },

  // --- Maharashtra & Gujarat ---
  {
    id: 'port-mumbai-sassoon',
    name: 'Sassoon Docks (South Mumbai)',
    category: 'harbour',
    categoryLabel: 'Historic Heritage Fishing Docks & Market',
    lat: 18.9130,
    lng: 72.8220,
    state: 'Maharashtra',
    country: 'India',
    description: 'First commercial wet dock in Mumbai and primary center for artisanal and trawler landings.',
    typicalSst: 27.6,
    typicalWaveHeight: 1.0,
    typicalWindSpeed: 15,
    typicalChlorophyll: 2.40,
    typicalSuitability: 87
  },
  {
    id: 'port-jnpt',
    name: 'Jawaharlal Nehru Port (JNPT / Nhava Sheva)',
    category: 'port',
    categoryLabel: 'Premier Container Seaport in India',
    lat: 18.9500,
    lng: 72.9500,
    state: 'Maharashtra',
    country: 'India',
    description: 'Largest container gateway in India handling extensive international marine traffic.',
    typicalSst: 27.7,
    typicalWaveHeight: 0.9,
    typicalWindSpeed: 14,
    typicalChlorophyll: 2.20,
    typicalSuitability: 83
  },
  {
    id: 'port-veraval',
    name: 'Veraval Major Fishing Harbour',
    category: 'harbour',
    categoryLabel: 'Largest Seafood Export & Trawler Hub in India',
    lat: 20.8980,
    lng: 70.3680,
    state: 'Gujarat',
    country: 'India',
    description: 'Saurashtra coast harbor hosting over 4,000 mechanized trawlers and gillnetters.',
    typicalSst: 26.8,
    typicalWaveHeight: 1.1,
    typicalWindSpeed: 18,
    typicalChlorophyll: 3.20,
    typicalSuitability: 95
  },
  {
    id: 'port-porbandar',
    name: 'Porbandar Fishing Harbour',
    category: 'harbour',
    categoryLabel: 'Major Arabian Sea Fisheries Base',
    lat: 21.6380,
    lng: 69.5980,
    state: 'Gujarat',
    country: 'India',
    description: 'Deepwater fisheries harbor specializing in ribbon fish, croakers, and cuttlefish.',
    typicalSst: 26.5,
    typicalWaveHeight: 1.2,
    typicalWindSpeed: 19,
    typicalChlorophyll: 3.00,
    typicalSuitability: 93
  },

  // --- Andhra Pradesh, Odisha & West Bengal ---
  {
    id: 'port-visakhapatnam',
    name: 'Visakhapatnam Port & Fishing Harbour',
    category: 'port',
    categoryLabel: 'Major Natural Seaport & Deep-Sea Trawler Base',
    lat: 17.6920,
    lng: 83.2950,
    state: 'Andhra Pradesh',
    country: 'India',
    description: 'Major natural harbor with deep continental trench and large tuna longline fleet.',
    typicalSst: 28.1,
    typicalWaveHeight: 0.95,
    typicalWindSpeed: 15,
    typicalChlorophyll: 2.10,
    typicalSuitability: 90
  },
  {
    id: 'port-kakinada',
    name: 'Kakinada Deepwater & Fisheries Harbour',
    category: 'port',
    categoryLabel: 'East Coast Offshore Support & Fisheries Base',
    lat: 16.9680,
    lng: 82.2540,
    state: 'Andhra Pradesh',
    country: 'India',
    description: 'Godavari delta harbor with sheltered anchorage and rich coastal prawn fisheries.',
    typicalSst: 28.3,
    typicalWaveHeight: 0.8,
    typicalWindSpeed: 13,
    typicalChlorophyll: 2.30,
    typicalSuitability: 88
  },
  {
    id: 'port-paradip',
    name: 'Paradip Port & Fishing Harbour',
    category: 'port',
    categoryLabel: 'Major Deepwater Bulk Port & Mahanadi Fisheries',
    lat: 20.2650,
    lng: 86.6720,
    state: 'Odisha',
    country: 'India',
    description: 'Mahanadi river confluence harbor known for pomfret, hilsa, and ribbon fish.',
    typicalSst: 27.9,
    typicalWaveHeight: 1.0,
    typicalWindSpeed: 16,
    typicalChlorophyll: 2.50,
    typicalSuitability: 91
  },
  {
    id: 'port-blair',
    name: 'Port Blair Phoenix Bay / Haddo Harbour',
    category: 'port',
    categoryLabel: 'Andaman & Nicobar Oceanic Fisheries Hub',
    lat: 11.6780,
    lng: 92.7320,
    state: 'Andaman and Nicobar Islands',
    country: 'India',
    description: 'Archipelago maritime hub surrounded by coral trenches and oceanic yellowfin tuna schools.',
    typicalSst: 28.5,
    typicalWaveHeight: 0.8,
    typicalWindSpeed: 12,
    typicalChlorophyll: 1.90,
    typicalSuitability: 92
  }
];

const NOTABLE_LANDMARKS: LandmarkDef[] = [
  // --- INLAND CHENNAI & SUBURBS ---
  {
    name: 'Porur, Chennai',
    category: 'city',
    categoryLabel: 'Urban Commercial & Residential Suburb',
    lat: 13.0382,
    lng: 80.1565,
    radiusKm: 4.5,
    city: 'Chennai (Porur)',
    state: 'Tamil Nadu',
    country: 'India',
    isTerrestrial: true
  },
  {
    name: 'Guindy & Saidapet, Chennai',
    category: 'city',
    categoryLabel: 'Industrial & Institutional Suburb',
    lat: 13.0067,
    lng: 80.2030,
    radiusKm: 3.5,
    city: 'Chennai (Guindy)',
    state: 'Tamil Nadu',
    country: 'India',
    isTerrestrial: true
  },
  {
    name: 'Tambaram & Chromepet',
    category: 'city',
    categoryLabel: 'Southern Rail & Commercial Gateway',
    lat: 12.9249,
    lng: 80.1000,
    radiusKm: 5,
    city: 'Tambaram',
    state: 'Tamil Nadu',
    country: 'India',
    isTerrestrial: true
  },
  {
    name: 'Velachery & OMR IT Corridor',
    category: 'city',
    categoryLabel: 'Technology Hub & Residential District',
    lat: 12.9750,
    lng: 80.2200,
    radiusKm: 4,
    city: 'Chennai (Velachery)',
    state: 'Tamil Nadu',
    country: 'India',
    isTerrestrial: true
  },
  {
    name: 'Anna Nagar & Kilpauk',
    category: 'city',
    categoryLabel: 'Central Residential & Commercial Hub',
    lat: 13.0850,
    lng: 80.2150,
    radiusKm: 3.5,
    city: 'Chennai (Anna Nagar)',
    state: 'Tamil Nadu',
    country: 'India',
    isTerrestrial: true
  },

  // --- AIRPORTS ---
  {
    name: 'Chennai International Airport (MAA)',
    category: 'airport',
    categoryLabel: 'International Airport',
    lat: 12.9941,
    lng: 80.1709,
    radiusKm: 5,
    city: 'Chennai (Meenambakkam)',
    state: 'Tamil Nadu',
    country: 'India',
    iata: 'MAA',
    isTerrestrial: true
  },
  {
    name: 'Kempegowda International Airport (BLR)',
    category: 'airport',
    categoryLabel: 'International Airport',
    lat: 13.1986,
    lng: 77.7066,
    radiusKm: 8,
    city: 'Bengaluru (Devanahalli)',
    state: 'Karnataka',
    country: 'India',
    iata: 'BLR',
    isTerrestrial: true
  },
  {
    name: 'Indira Gandhi International Airport (DEL)',
    category: 'airport',
    categoryLabel: 'International Airport',
    lat: 28.5562,
    lng: 77.1000,
    radiusKm: 9,
    city: 'New Delhi',
    state: 'Delhi NCR',
    country: 'India',
    iata: 'DEL',
    isTerrestrial: true
  },
  {
    name: 'Chhatrapati Shivaji Maharaj International Airport (BOM)',
    category: 'airport',
    categoryLabel: 'International Airport',
    lat: 19.0896,
    lng: 72.8656,
    radiusKm: 6,
    city: 'Mumbai (Santaruz/Sahar)',
    state: 'Maharashtra',
    country: 'India',
    iata: 'BOM',
    isTerrestrial: true
  },
  {
    name: 'Cochin International Airport (COK)',
    category: 'airport',
    categoryLabel: 'International Airport (Solar Powered)',
    lat: 10.1556,
    lng: 76.3905,
    radiusKm: 6,
    city: 'Kochi (Nedumbassery)',
    state: 'Kerala',
    country: 'India',
    iata: 'COK',
    isTerrestrial: true
  },
  {
    name: 'Trivandrum International Airport (TRV)',
    category: 'airport',
    categoryLabel: 'Coastal International Airport',
    lat: 8.4821,
    lng: 76.9200,
    radiusKm: 4,
    city: 'Thiruvananthapuram',
    state: 'Kerala',
    country: 'India',
    iata: 'TRV',
    isTerrestrial: true
  },
  {
    name: 'Visakhapatnam International Airport (VTZ)',
    category: 'airport',
    categoryLabel: 'Customs Airport & Naval Air Station (INS Dega)',
    lat: 17.7215,
    lng: 83.2245,
    radiusKm: 4,
    city: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    country: 'India',
    iata: 'VTZ',
    isTerrestrial: true
  },
  {
    name: 'Goa Dabolim International Airport (GOI)',
    category: 'airport',
    categoryLabel: 'International Airport / Naval Air Station',
    lat: 15.3808,
    lng: 73.8314,
    radiusKm: 5,
    city: 'Vasco da Gama',
    state: 'Goa',
    country: 'India',
    iata: 'GOI',
    isTerrestrial: true
  },
  {
    name: 'Manohar International Airport - Mopa (GOX)',
    category: 'airport',
    categoryLabel: 'International Airport',
    lat: 15.7667,
    lng: 73.8667,
    radiusKm: 6,
    city: 'Mopa, Pernem',
    state: 'Goa',
    country: 'India',
    iata: 'GOX',
    isTerrestrial: true
  },
  {
    name: 'Veer Savarkar International Airport (IXZ)',
    category: 'airport',
    categoryLabel: 'Island International Airport (INS Utkrosh)',
    lat: 11.6410,
    lng: 92.7297,
    radiusKm: 3.5,
    city: 'Port Blair',
    state: 'Andaman & Nicobar',
    country: 'India',
    iata: 'IXZ',
    isTerrestrial: true
  },

  // --- COASTAL BEACHES & WATER BODIES ---
  {
    name: 'Marina Beach & Santhome Coast',
    category: 'beach',
    categoryLabel: 'World Second Longest Urban Natural Beach',
    lat: 13.0499,
    lng: 80.2824,
    radiusKm: 3.5,
    city: 'Chennai',
    state: 'Tamil Nadu',
    country: 'India',
    isTerrestrial: false
  },
  {
    name: 'Besant Nagar (Elliot\'s Beach)',
    category: 'beach',
    categoryLabel: 'Coastal Promontory & Fishermen Cove',
    lat: 12.9996,
    lng: 80.2713,
    radiusKm: 2.5,
    city: 'Chennai (Besant Nagar)',
    state: 'Tamil Nadu',
    country: 'India',
    isTerrestrial: false
  },
  {
    name: 'Kovalam (Covelong) Beach & Surf Point',
    category: 'beach',
    categoryLabel: 'Sheltered Coastal Bay & Fishing Village',
    lat: 12.7925,
    lng: 80.2528,
    radiusKm: 3,
    city: 'Kovalam, Chengalpattu',
    state: 'Tamil Nadu',
    country: 'India',
    isTerrestrial: false
  },
  {
    name: 'Mahabalipuram Shore & Temple Beach',
    category: 'beach',
    categoryLabel: 'UNESCO Heritage Coastal Headland',
    lat: 12.6167,
    lng: 80.1983,
    radiusKm: 3.5,
    city: 'Mahabalipuram',
    state: 'Tamil Nadu',
    country: 'India',
    isTerrestrial: false
  },
  {
    name: 'Pulicat Lake & Bird Sanctuary Lagoon',
    category: 'marine_zone',
    categoryLabel: 'Second Largest Brackish Water Lagoon in India',
    lat: 13.4167,
    lng: 80.3167,
    radiusKm: 6,
    city: 'Pulicat / Tiruvallur',
    state: 'Tamil Nadu / Andhra Pradesh',
    country: 'India',
    isTerrestrial: false
  },
  {
    name: 'Dhanushkodi & Adam\'s Bridge',
    category: 'landmark',
    categoryLabel: 'Gulf of Mannar - Palk Strait Convergence',
    lat: 9.1764,
    lng: 79.4172,
    radiusKm: 4,
    city: 'Rameswaram',
    state: 'Tamil Nadu',
    country: 'India',
    isTerrestrial: false
  },
  {
    name: 'Kanyakumari (Cape Comorin)',
    category: 'landmark',
    categoryLabel: 'Tri-Sea Confluence Point (Arabian-Indian-Bay)',
    lat: 8.0883,
    lng: 77.5385,
    radiusKm: 3,
    city: 'Kanyakumari',
    state: 'Tamil Nadu',
    country: 'India',
    isTerrestrial: false
  },
  {
    name: 'Fort Kochi & Chinese Fishing Nets',
    category: 'landmark',
    categoryLabel: 'Heritage Marine & Estuary Zone',
    lat: 9.9658,
    lng: 76.2425,
    radiusKm: 2.5,
    city: 'Kochi',
    state: 'Kerala',
    country: 'India',
    isTerrestrial: false
  },
  {
    name: 'Gateway of India & Colaba Coast',
    category: 'landmark',
    categoryLabel: 'Historic Harbour Landmark & Naval Base',
    lat: 18.9220,
    lng: 72.8347,
    radiusKm: 2.5,
    city: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    isTerrestrial: false
  }
];

export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function calculateBearing(lat1: number, lon1: number, lat2: number, lon2: number): string {
  const y = Math.sin((lon2 - lon1) * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180));
  const x =
    Math.cos(lat1 * (Math.PI / 180)) * Math.sin(lat2 * (Math.PI / 180)) -
    Math.sin(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.cos((lon2 - lon1) * (Math.PI / 180));
  let brng = (Math.atan2(y, x) * 180) / Math.PI;
  brng = (brng + 360) % 360;

  const compassPoints = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(brng / 22.5) % 16;
  return `${Math.round(brng)}° (${compassPoints[index]})`;
}

// In-memory cache for fast reverse geocode queries
const geocodeCache = new Map<string, ResolvedPlaceInfo>();

/**
 * Identify a location from coordinates with instant landmark matching & live OpenStreetMap reverse geocoding
 */
export async function resolveLocationIntelligence(lat: number, lng: number): Promise<ResolvedPlaceInfo> {
  const cacheKey = `${lat.toFixed(3)},${lng.toFixed(3)}`;
  if (geocodeCache.has(cacheKey)) {
    return geocodeCache.get(cacheKey)!;
  }

  // 1. Calculate nearest base coastal port and distance
  let nearestPort = COASTAL_FISHING_PORTS[0];
  let minPortDistanceKm = Infinity;

  for (const port of COASTAL_FISHING_PORTS) {
    const d = calculateDistanceKm(lat, lng, port.lat, port.lng);
    if (d < minPortDistanceKm) {
      minPortDistanceKm = d;
      nearestPort = port;
    }
  }

  const nearestPortDistanceKm = Number(minPortDistanceKm.toFixed(1));
  const nearestPortDistanceNm = Number((minPortDistanceKm * 0.539957).toFixed(1));
  const nearestPortBearing = calculateBearing(lat, lng, nearestPort.lat, nearestPort.lng);

  // Coastal baseline sea state at that port
  const coastalSeaState = {
    portName: nearestPort.name,
    waveHeight: nearestPort.typicalWaveHeight,
    sst: nearestPort.typicalSst,
    windSpeed: nearestPort.typicalWindSpeed,
    chlorophyll: nearestPort.typicalChlorophyll,
    suitability: nearestPort.typicalSuitability
  };

  // 2. Check local notable landmarks first (0ms instantaneous match)
  for (const landmark of NOTABLE_LANDMARKS) {
    const dist = calculateDistanceKm(lat, lng, landmark.lat, landmark.lng);
    if (dist <= landmark.radiusKm) {
      const isLand = landmark.isTerrestrial ?? (landmark.category === 'airport' || landmark.category === 'city' || landmark.category === 'town');
      
      const result: ResolvedPlaceInfo = {
        name: landmark.name,
        category: isLand ? (landmark.category === 'airport' ? 'airport' : 'inland') : landmark.category,
        categoryLabel: landmark.categoryLabel,
        city: landmark.city,
        state: landmark.state,
        country: landmark.country,
        fullAddress: `${landmark.name}, ${landmark.city || ''}, ${landmark.state || ''}, ${landmark.country || ''}`.replace(/,\s*,/g, ',').trim(),
        iata: landmark.iata,
        lat,
        lng,
        nearestPortName: nearestPort.name,
        nearestPortDistanceKm,
        nearestPortDistanceNm,
        nearestPortBearing,
        nearestPortCoords: [nearestPort.lat, nearestPort.lng],
        isSeaLocation: !isLand,
        isTerrestrial: isLand,
        terrestrialWeather: isLand ? {
          airTemp: 31.5,
          windSpeed: 12,
          humidity: 68,
          condition: 'Partly Cloudy'
        } : undefined,
        coastalSeaState
      };
      geocodeCache.set(cacheKey, result);
      return result;
    }
  }

  // Check if directly clicking on one of our Coastal Ports (radius <= 3km)
  for (const port of COASTAL_FISHING_PORTS) {
    const dist = calculateDistanceKm(lat, lng, port.lat, port.lng);
    if (dist <= 3.5) {
      const result: ResolvedPlaceInfo = {
        name: port.name,
        category: port.category,
        categoryLabel: port.categoryLabel,
        city: port.name.split('(')[0].trim(),
        state: port.state,
        country: port.country,
        fullAddress: `${port.name}, ${port.state}, ${port.country}`,
        lat,
        lng,
        nearestPortName: port.name,
        nearestPortDistanceKm: 0,
        nearestPortDistanceNm: 0,
        nearestPortBearing: '0° (N)',
        nearestPortCoords: [port.lat, port.lng],
        isSeaLocation: true,
        isTerrestrial: false,
        coastalSeaState
      };
      geocodeCache.set(cacheKey, result);
      return result;
    }
  }

  // 3. Perform Live OpenStreetMap Reverse Geocoding
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=18&addressdetails=1`,
      {
        signal: controller.signal,
        headers: {
          'Accept-Language': 'en'
        }
      }
    );
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (data && (data.display_name || data.name)) {
        const addr = data.address || {};
        
        let category: ResolvedPlaceInfo['category'] = 'general';
        let categoryLabel = 'Geographic Point';
        let isLand = true;

        const placeNameRaw = data.name || 
          addr.aeroway || 
          addr.airport || 
          addr.harbour || 
          addr.port || 
          addr.beach || 
          addr.suburb || 
          addr.city || 
          addr.town || 
          addr.village || 
          data.display_name?.split(',')[0];

        const rawLower = (placeNameRaw || '').toLowerCase();
        const displayLower = (data.display_name || '').toLowerCase();

        if (data.type === 'aerodrome' || addr.aeroway || data.category === 'aeroway' || rawLower.includes('airport')) {
          category = 'airport';
          categoryLabel = 'Airport / Aerodrome';
          isLand = true;
        } else if (data.type === 'harbour' || data.type === 'port' || rawLower.includes('harbour') || rawLower.includes('marina')) {
          category = 'harbour';
          categoryLabel = 'Fishing Harbour / Marina';
          isLand = false;
        } else if (data.type === 'port' || rawLower.includes('port')) {
          category = 'port';
          categoryLabel = 'Commercial Seaport';
          isLand = false;
        } else if (data.type === 'beach' || rawLower.includes('beach') || displayLower.includes('beach')) {
          category = 'beach';
          categoryLabel = 'Coastal Beach / Shoreline';
          isLand = false;
        } else if (data.type === 'island' || data.type === 'islet') {
          category = 'island';
          categoryLabel = 'Island / Archipelago';
          isLand = false;
        } else if (data.type === 'water' || data.type === 'bay' || data.type === 'sea' || data.type === 'ocean' || data.type === 'gulf') {
          category = 'marine_zone';
          categoryLabel = 'Marine Water Body';
          isLand = false;
        } else {
          // Suburb, town, city, road, building -> terrestrial
          category = 'inland';
          categoryLabel = addr.suburb ? `Urban Suburb (${addr.suburb})` : addr.city ? `City Area (${addr.city})` : 'Inland Terrestrial Point';
          isLand = true;
        }

        const city = addr.city || addr.town || addr.municipality || addr.district || addr.county || '';
        const state = addr.state || addr.region || '';
        const country = addr.country || 'India';
        const suburb = addr.suburb || addr.neighbourhood || addr.residential || '';

        let formattedName = placeNameRaw || `${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`;
        if (category === 'airport' && !formattedName.toLowerCase().includes('airport')) {
          formattedName = `${formattedName} Airport`;
        }

        const result: ResolvedPlaceInfo = {
          name: formattedName,
          category,
          categoryLabel,
          suburb,
          city,
          state,
          country,
          fullAddress: data.display_name || `${formattedName}, ${city}, ${state}, ${country}`,
          lat,
          lng,
          nearestPortName: nearestPort.name,
          nearestPortDistanceKm,
          nearestPortDistanceNm,
          nearestPortBearing,
          nearestPortCoords: [nearestPort.lat, nearestPort.lng],
          isSeaLocation: !isLand,
          isTerrestrial: isLand,
          terrestrialWeather: isLand ? {
            airTemp: 31.0,
            windSpeed: 12,
            humidity: 70,
            condition: 'Partly Cloudy'
          } : undefined,
          coastalSeaState
        };

        geocodeCache.set(cacheKey, result);
        return result;
      }
    }
  } catch (err) {
    // Network timeout or blocked, proceed to fallback
  }

  // 4. Fallback for Offshore Waters / Unnamed coordinates
  const isIndianMaritime = lat >= 4 && lat <= 26 && lng >= 65 && lng <= 95;
  const offshoreName = isIndianMaritime 
    ? `Offshore Marine Sector [${lat.toFixed(4)}°${lat >= 0 ? 'N' : 'S'}, ${lng.toFixed(4)}°${lng >= 0 ? 'E' : 'W'}]`
    : `Marine Coordinate [${lat.toFixed(4)}°${lat >= 0 ? 'N' : 'S'}, ${lng.toFixed(4)}°${lng >= 0 ? 'E' : 'W'}]`;

  const fallback: ResolvedPlaceInfo = {
    name: offshoreName,
    category: 'marine_zone',
    categoryLabel: isIndianMaritime ? 'Indian EEZ Marine Sector' : 'International Marine Waters',
    state: isIndianMaritime ? 'Coastal EEZ' : undefined,
    country: isIndianMaritime ? 'India Waters' : 'International',
    fullAddress: `${offshoreName} • ${nearestPortDistanceNm} NM from ${nearestPort.name}`,
    lat,
    lng,
    nearestPortName: nearestPort.name,
    nearestPortDistanceKm,
    nearestPortDistanceNm,
    nearestPortBearing,
    nearestPortCoords: [nearestPort.lat, nearestPort.lng],
    isSeaLocation: true,
    isTerrestrial: false,
    coastalSeaState
  };

  geocodeCache.set(cacheKey, fallback);
  return fallback;
}
