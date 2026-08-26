import { SmartAlert, SmartAlertType, SmartAlertSeverity } from '../types/smartAlert';
import { VesselType } from '../types/marine';
import { getLocationData, getMarineConditions, getWeatherObservation } from './marineData';

// Sector-specific pre-configured Smart Alerts
export const REGIONAL_SMART_ALERTS: Record<string, SmartAlert[]> = {
  // ==========================================
  // CHENNAI & NORTH TAMIL NADU SECTOR
  // ==========================================
  chennai: [
    {
      id: 'alert-chn-01',
      severity: 'CRITICAL',
      type: 'High Wave',
      title: 'High Swell & Breaker Warning off Kasimedu Outer Bar',
      category: 'Wave & Swell',
      location: 'Chennai North Offshore — Ennore to Kasimedu Outer Channel',
      coordinates: { lat: 13.1250, lng: 80.3200 },
      issuedAt: '2026-08-25 06:45 IST',
      timeAgoFormatted: '15 mins ago',
      expiresAt: '2026-08-25 18:00 IST',
      bulletinId: 'INCOIS-SS-2026-TN-088',
      currentValue: '1.8 m',
      thresholdValue: '1.2 m (Artisanal FRP limit)',
      metricLabel: 'Significant Wave Height',
      rawCurrentNumber: 1.8,
      rawThresholdNumber: 1.2,
      unit: 'm',
      impact: 'Artisanal FRP hull stability threshold exceeded; severe pitch/roll risk during harbor bar crossing and open-water drift.',
      recommendedAction: 'Delay departure until 14:00 IST swell relaxation or restrict operations to mechanized crafts (>45ft).',
      orcaAssessment: {
        summary: 'Wave conditions are approaching the selected vessel\'s safety threshold. ORCA recommends delaying departure until afternoon swell attenuation.',
        confidenceScore: 92,
        contributingFactors: ['Swell Period (14.2s)', 'Long-period Southern swell train', 'Artisanal FRP 1.2m Hull Cap']
      },
      affectedVesselTypes: ['Artisanal FRP'],
      affectedPorts: ['Kasimedu Fishing Harbour', 'Royapuram Basin', 'Ennore Port'],
      affectedZoneId: 'zone-a',
      affectedZoneName: 'Zone A — Pulicat Trench Pelagic Zone',
      whatIfParameters: {
        waveHeight: 1.8,
        windSpeed: 24,
        windGust: 32,
        vesselType: 'Artisanal FRP'
      },
      routeImpact: {
        needsRecalculation: true,
        suggestedHeadingOffsetDeg: 15,
        riskLevel: 'HIGH'
      },
      isSimulated: true,
      sourceAuthority: 'INCOIS / ISRO Marine Early Warning (Demonstration Simulation)'
    },
    {
      id: 'alert-chn-02',
      severity: 'CAUTION',
      type: 'Strong Wind',
      title: 'Afternoon Thermal Squall Advisory off Coromandel Shelf',
      category: 'Weather',
      location: 'Kasimedu to Mahabalipuram (15–35 km offshore)',
      coordinates: { lat: 12.8500, lng: 80.3500 },
      issuedAt: '2026-08-25 06:00 IST',
      timeAgoFormatted: '1 hour ago',
      expiresAt: '2026-08-25 16:30 IST',
      bulletinId: 'IMD-MA-2026-TN-412',
      currentValue: '36 km/h (Gusts 44 km/h)',
      thresholdValue: '30 km/h (Small Craft limit)',
      metricLabel: 'Wind Velocity & Gusts',
      rawCurrentNumber: 36,
      rawThresholdNumber: 30,
      unit: 'km/h',
      impact: 'Steep wind-wave chop development (0.9m) over short fetch; increased fuel consumption by +18% on return leg.',
      recommendedAction: 'Plan return transits before 13:30 IST; throttle down to 7 knots to reduce bow slamming.',
      orcaAssessment: {
        summary: 'Thermal land-sea breeze gradient generating localized wind shear. Mechanized craft safe with moderate throttle management.',
        confidenceScore: 88,
        contributingFactors: ['Afternoon Thermal Convection', 'Northeasterly Fetch', 'Fuel Burn Surge (+18%)']
      },
      affectedVesselTypes: ['Artisanal FRP', 'Mechanized Trawler'],
      affectedPorts: ['Kasimedu Fishing Harbour', 'Kovalam Bay', 'Mahabalipuram'],
      affectedZoneId: 'zone-b',
      affectedZoneName: 'Zone B — Chennai Offshore Thermal Front',
      whatIfParameters: {
        waveHeight: 1.3,
        windSpeed: 36,
        windGust: 44,
        vesselType: 'Artisanal FRP'
      },
      routeImpact: {
        needsRecalculation: false,
        riskLevel: 'CAUTION'
      },
      isSimulated: true,
      sourceAuthority: 'IMD Chennai Marine Meteorological Bulletin'
    },
    {
      id: 'alert-chn-03',
      severity: 'INFORMATION',
      type: 'PFZ Deterioration',
      title: 'Zone B Thermal Boundary Diffusion Notice',
      category: 'PFZ & Oceanography',
      location: 'Chennai Offshore 30 km (Zone B)',
      coordinates: { lat: 13.2200, lng: 80.5200 },
      issuedAt: '2026-08-25 05:30 IST',
      timeAgoFormatted: '2 hours ago',
      expiresAt: '2026-08-26 00:00 IST',
      bulletinId: 'INCOIS-ISRO-PFZ-2026-119',
      currentValue: 'SST 29.3°C (+0.8°C shift)',
      thresholdValue: '28.4°C (Optimal front delta)',
      metricLabel: 'Surface Temperature Gradient',
      rawCurrentNumber: 29.3,
      rawThresholdNumber: 28.4,
      unit: '°C',
      impact: 'Thermal gradient weakened from 0.8°C/km to 0.2°C/km; pelagic schools dispersing 8 NM eastward into deeper water.',
      recommendedAction: 'Target Zone A (Pulicat Trench) or Zone C (Cuddalore Shelf) for optimal pelagic catch density.',
      orcaAssessment: {
        summary: 'Oceansat-3 thermal imaging indicates diffuse eddy boundary in Zone B. Catch probability shifted toward Zone A.',
        confidenceScore: 94,
        contributingFactors: ['Oceansat-3 OCM S3-Front Mismatch', 'Eastward Dispersion', 'Zone A High Score (94/100)']
      },
      affectedVesselTypes: ['Artisanal FRP', 'Mechanized Trawler', 'Longliner'],
      affectedPorts: ['Kasimedu Fishing Harbour', 'Royapuram Basin'],
      affectedZoneId: 'zone-b',
      affectedZoneName: 'Zone B — Chennai Offshore Thermal Front',
      whatIfParameters: {
        sst: 29.3,
        chlorophyll: 1.2,
        waveHeight: 0.8,
        windSpeed: 14
      },
      routeImpact: {
        needsRecalculation: true,
        riskLevel: 'LOW'
      },
      isSimulated: true,
      sourceAuthority: 'INCOIS PFZ Validation Advisory'
    },
    {
      id: 'alert-chn-04',
      severity: 'CAUTION',
      type: 'Dangerous Current',
      title: 'Southward Shelf Edge Rip Current Shear',
      category: 'Ocean Current',
      location: 'Nagapattinam to Cuddalore Shelf Slope (Zone E proximity)',
      coordinates: { lat: 10.8200, lng: 80.1200 },
      issuedAt: '2026-08-25 04:15 IST',
      timeAgoFormatted: '3 hours ago',
      expiresAt: '2026-08-25 22:00 IST',
      bulletinId: 'INCOIS-CUR-2026-TN-031',
      currentValue: '1.1 m/s (2.1 knots)',
      thresholdValue: '0.6 m/s (Stationary gear limit)',
      metricLabel: 'Surface Current Velocity',
      rawCurrentNumber: 1.1,
      rawThresholdNumber: 0.6,
      unit: 'm/s',
      impact: 'Drift-nets and longlines subject to heavy lateral drag and line entanglement along 60m isobath.',
      recommendedAction: 'Weigh down gillnets or offset deployment heading by 25° northward to counter surface drift.',
      orcaAssessment: {
        summary: 'Palk Strait outflow jet creating strong southerly cross-current. Use caution with static gillnets.',
        confidenceScore: 89,
        contributingFactors: ['Palk Strait Ebb Jet', 'Lateral Net Drag', 'Stationary Gear Drift']
      },
      affectedVesselTypes: ['Artisanal FRP', 'Mechanized Trawler'],
      affectedPorts: ['Cuddalore Port', 'Nagapattinam Harbour'],
      affectedZoneId: 'zone-e',
      affectedZoneName: 'Zone E — Nagapattinam Coastal Trench',
      whatIfParameters: {
        waveHeight: 1.4,
        windSpeed: 21,
        vesselType: 'Artisanal FRP'
      },
      routeImpact: {
        needsRecalculation: false,
        riskLevel: 'CAUTION'
      },
      isSimulated: true,
      sourceAuthority: 'INCOIS Coastal Current Diagnostic (Simulation)'
    }
  ],

  // ==========================================
  // MUMBAI & KONKAN COAST SECTOR
  // ==========================================
  mumbai: [
    {
      id: 'alert-mum-01',
      severity: 'CRITICAL',
      type: 'High Wave',
      title: 'Arabian Sea Swell Exceedance off Prongs Reef Approach',
      category: 'Wave & Swell',
      location: 'Offshore Mumbai Harbour Approaches & Prongs Lighthouse Bar',
      coordinates: { lat: 18.8900, lng: 72.7800 },
      issuedAt: '2026-08-25 07:00 IST',
      timeAgoFormatted: '10 mins ago',
      expiresAt: '2026-08-25 19:00 IST',
      bulletinId: 'INCOIS-AS-2026-MH-219',
      currentValue: '1.9 m',
      thresholdValue: '1.2 m (Artisanal Small Boat limit)',
      metricLabel: 'Significant Wave Height',
      rawCurrentNumber: 1.9,
      rawThresholdNumber: 1.2,
      unit: 'm',
      impact: 'Steep breaker waves over shallow reef shelf; dangerous surfing and yawing risks for open FRP crafts.',
      recommendedAction: 'Small crafts advise staying in inner Sassoon/Karanja channels; mechanized vessels exercise channel pilotage.',
      orcaAssessment: {
        summary: 'Wave height exceeds small boat safe operating envelope at harbor mouth. ORCA recommends holding departure.',
        confidenceScore: 95,
        contributingFactors: ['Reef Shoal Amplification', 'South-Southwest Swell 13s', 'Prongs Bar Breakers']
      },
      affectedVesselTypes: ['Artisanal FRP'],
      affectedPorts: ['Sassoon Dock', 'Versova Fishing Port', 'Mumbai Port'],
      affectedZoneId: 'zone-mumbai-01',
      affectedZoneName: 'PFZ Alpha off Mumbai',
      whatIfParameters: {
        waveHeight: 1.9,
        windSpeed: 26,
        windGust: 35,
        vesselType: 'Artisanal FRP'
      },
      routeImpact: {
        needsRecalculation: true,
        suggestedHeadingOffsetDeg: 20,
        riskLevel: 'HIGH'
      },
      isSimulated: true,
      sourceAuthority: 'INCOIS Arabian Sea Regional Forecast'
    },
    {
      id: 'alert-mum-02',
      severity: 'CAUTION',
      type: 'Strong Wind',
      title: 'Northwesterly Thermal Wind Surge across Outer Anchorage',
      category: 'Weather',
      location: 'Mumbai Outer Anchorage to Alibaug Shelf',
      coordinates: { lat: 18.9100, lng: 72.7200 },
      issuedAt: '2026-08-25 06:15 IST',
      timeAgoFormatted: '45 mins ago',
      expiresAt: '2026-08-25 17:30 IST',
      bulletinId: 'IMD-MUM-2026-MH-338',
      currentValue: '34 km/h (Gusts 42 km/h)',
      thresholdValue: '28 km/h',
      metricLabel: 'Wind Speed',
      rawCurrentNumber: 34,
      rawThresholdNumber: 28,
      unit: 'km/h',
      impact: 'Short choppy seas building up to 1.1m in fairway; moderate rolling risk for gillnetters.',
      recommendedAction: 'Secure deck cargo and stow free-hanging net lines; proceed via sheltered southern fairway.',
      orcaAssessment: {
        summary: 'Afternoon sea breeze acceleration across Konkan coastal shelf. Manageable for mechanized trawlers.',
        confidenceScore: 89,
        contributingFactors: ['Thermal Gradient', 'Short Fetch Wave Growth', 'Outer Anchorage Choppiness']
      },
      affectedVesselTypes: ['Artisanal FRP', 'Mechanized Trawler'],
      affectedPorts: ['Sassoon Dock', 'Versova', 'Alibaug'],
      affectedZoneId: 'zone-mumbai-02',
      affectedZoneName: 'Zone M-B — Bombay High Outer Pelagic',
      whatIfParameters: {
        waveHeight: 1.2,
        windSpeed: 34,
        windGust: 42,
        vesselType: 'Mechanized Trawler'
      },
      routeImpact: {
        needsRecalculation: false,
        riskLevel: 'CAUTION'
      },
      isSimulated: true,
      sourceAuthority: 'IMD Mumbai Regional Marine Centre'
    },
    {
      id: 'alert-mum-03',
      severity: 'INFORMATION',
      type: 'PFZ Deterioration',
      title: 'Chlorophyll Plume Intensification off Versova',
      category: 'PFZ & Oceanography',
      location: 'Versova to Uttan Offshore 20–35 km',
      coordinates: { lat: 19.1600, lng: 72.6800 },
      issuedAt: '2026-08-25 05:00 IST',
      timeAgoFormatted: '2.5 hours ago',
      expiresAt: '2026-08-26 06:00 IST',
      bulletinId: 'INCOIS-ISRO-PFZ-2026-MUM-44',
      currentValue: 'Chlorophyll-a 2.1 mg/m³',
      thresholdValue: '1.4 mg/m³ (Baseline)',
      metricLabel: 'Chlorophyll Concentration',
      rawCurrentNumber: 2.1,
      rawThresholdNumber: 1.4,
      unit: 'mg/m³',
      impact: 'Dense aggregation of Indian Mackerel and Bombay Duck schools along the 25–40m depth contour.',
      recommendedAction: 'Excellent purse-seining and trawl opportunity; target 25–35m isobath during flood tide.',
      orcaAssessment: {
        summary: 'Oceansat-3 ocean color sensor confirms productive upwelling bloom. High fishing potential index (93/100).',
        confidenceScore: 96,
        contributingFactors: ['Oceansat-3 OCM-3 Chlorophyll Surge', 'High Phytoplankton Density', 'Pelagic School Confirmation']
      },
      affectedVesselTypes: ['Artisanal FRP', 'Mechanized Trawler', 'Longliner'],
      affectedPorts: ['Versova', 'Sassoon Dock', 'Uttan'],
      affectedZoneId: 'zone-mumbai-01',
      affectedZoneName: 'Zone M-A — Konkan Shelf Convergence',
      whatIfParameters: {
        chlorophyll: 2.1,
        sst: 28.2,
        waveHeight: 0.9,
        windSpeed: 16
      },
      routeImpact: {
        needsRecalculation: false,
        riskLevel: 'LOW'
      },
      isSimulated: true,
      sourceAuthority: 'INCOIS-ISRO Joint Oceanography Cell'
    }
  ],

  // ==========================================
  // KOCHI & MALABAR COAST SECTOR
  // ==========================================
  kochi: [
    {
      id: 'alert-koc-01',
      severity: 'CRITICAL',
      type: 'Dangerous Current',
      title: 'Malabar Coastal Upwelling Jet & Dangerous Current Shear',
      category: 'Ocean Current',
      location: 'Munambam to Cochin Fisheries Harbour (10–25 km offshore)',
      coordinates: { lat: 9.9800, lng: 76.1800 },
      issuedAt: '2026-08-25 06:30 IST',
      timeAgoFormatted: '25 mins ago',
      expiresAt: '2026-08-25 20:00 IST',
      bulletinId: 'INCOIS-KL-2026-08-204',
      currentValue: '1.3 m/s (2.5 knots)',
      thresholdValue: '0.7 m/s (Drift Net limit)',
      metricLabel: 'Southward Upwelling Jet Current',
      rawCurrentNumber: 1.3,
      rawThresholdNumber: 0.7,
      unit: 'm/s',
      impact: 'Rapid southward vessel drift and net twisting; heavy risk of line parting for surface drift nets.',
      recommendedAction: 'Engage continuous helm tracking; deploy drift nets with 30° western angle against coastal shear jet.',
      orcaAssessment: {
        summary: 'Strong southward current jet active along 30m isobath. Drift netting hazardous without power maneuvering.',
        confidenceScore: 93,
        contributingFactors: ['Malabar Coastal Upwelling Jet', 'Surface Shear (1.3 m/s)', 'Net Snag & Drift Hazard']
      },
      affectedVesselTypes: ['Artisanal FRP', 'Mechanized Trawler'],
      affectedPorts: ['Cochin Fisheries Harbour', 'Munambam Port', 'Vypeen'],
      affectedZoneId: 'zone-kochi-01',
      affectedZoneName: 'PFZ Alpha off Kochi',
      whatIfParameters: {
        waveHeight: 1.3,
        windSpeed: 22,
        currentSpeed: 1.3,
        vesselType: 'Artisanal FRP'
      },
      routeImpact: {
        needsRecalculation: true,
        suggestedHeadingOffsetDeg: 25,
        riskLevel: 'HIGH'
      },
      isSimulated: true,
      sourceAuthority: 'INCOIS Kerala Marine Advisory (Demo Simulation)'
    },
    {
      id: 'alert-koc-02',
      severity: 'CAUTION',
      type: 'Heavy Rain',
      title: 'Localized Monsoonal Rain Band & Visibility Restriction',
      category: 'Weather',
      location: 'Chellanam to Alappuzha Coastal Corridor',
      coordinates: { lat: 9.7500, lng: 76.2200 },
      issuedAt: '2026-08-25 05:45 IST',
      timeAgoFormatted: '1.2 hours ago',
      expiresAt: '2026-08-25 15:00 IST',
      bulletinId: 'IMD-KOC-2026-KL-118',
      currentValue: 'Visibility 1.8 km (Rain: 32 mm/h)',
      thresholdValue: 'Visibility 5.0 km (Safe Navigation)',
      metricLabel: 'Optical Visibility',
      rawCurrentNumber: 1.8,
      rawThresholdNumber: 5.0,
      unit: 'km',
      impact: 'Dense rain squall reducing optical line-of-sight; collision risk in high-density nearshore traffic channels.',
      recommendedAction: 'Maintain mandatory sound fog signals (one prolonged blast every 2 mins); activate radar / AIS beacon.',
      orcaAssessment: {
        summary: 'Monsoon squall band moving eastward across Kochi approaches. Slow down to steerage way speed.',
        confidenceScore: 90,
        contributingFactors: ['Rain Cloud Cluster', 'Optical Visibility Drop (1.8 km)', 'Channel Collision Hazard']
      },
      affectedVesselTypes: ['Artisanal FRP', 'Mechanized Trawler', 'Longliner'],
      affectedPorts: ['Cochin Fisheries Harbour', 'Kalamukku', 'Munambam'],
      affectedZoneId: 'zone-kochi-02',
      affectedZoneName: 'Zone K-B — Alappuzha Mud Bank',
      whatIfParameters: {
        waveHeight: 1.1,
        windSpeed: 28,
        windGust: 38,
        vesselType: 'Artisanal FRP'
      },
      routeImpact: {
        needsRecalculation: false,
        riskLevel: 'CAUTION'
      },
      isSimulated: true,
      sourceAuthority: 'IMD Kerala Coastal Advisory'
    },
    {
      id: 'alert-koc-03',
      severity: 'INFORMATION',
      type: 'SST Change',
      title: 'Malabar Upwelling Cold Water Front (Sardine Aggregation)',
      category: 'PFZ & Oceanography',
      location: 'Offshore Fort Kochi 15–28 km',
      coordinates: { lat: 9.9400, lng: 76.1000 },
      issuedAt: '2026-08-25 04:30 IST',
      timeAgoFormatted: '3.5 hours ago',
      expiresAt: '2026-08-26 02:00 IST',
      bulletinId: 'INCOIS-ISRO-PFZ-2026-KOC-05',
      currentValue: 'SST 26.8°C (-1.6°C cool pocket)',
      thresholdValue: '28.4°C (Ambient Shelf)',
      metricLabel: 'Surface Temperature Anomaly',
      rawCurrentNumber: 26.8,
      rawThresholdNumber: 28.4,
      unit: '°C',
      impact: 'Nutrient-rich subsurface water reaching surface; massive oil sardine, mackerel, and squid aggregations.',
      recommendedAction: 'Target the thermal front boundary where 26.8°C upwelling water meets 28.2°C ambient coastal shelf.',
      orcaAssessment: {
        summary: 'Pronounced upwelling front mapped via thermal infrared sensors. Exceptional catch forecast for ring-seine vessels.',
        confidenceScore: 97,
        contributingFactors: ['Coastal Upwelling SST Signature (-1.6°C)', 'High Zooplankton Density', 'Oil Sardine High Catch Feasibility']
      },
      affectedVesselTypes: ['Artisanal FRP', 'Mechanized Trawler', 'Longliner'],
      affectedPorts: ['Cochin Fisheries Harbour', 'Munambam', 'Chellanam'],
      affectedZoneId: 'zone-kochi-01',
      affectedZoneName: 'Zone K-A — Malabar Shelf Pelagic Front',
      whatIfParameters: {
        sst: 26.8,
        chlorophyll: 2.3,
        waveHeight: 0.8,
        windSpeed: 14
      },
      routeImpact: {
        needsRecalculation: false,
        riskLevel: 'LOW'
      },
      isSimulated: true,
      sourceAuthority: 'INCOIS PFZ Special Mission Advisory'
    }
  ],

  // ==========================================
  // VISAKHAPATNAM SECTOR
  // ==========================================
  visakhapatnam: [
    {
      id: 'alert-viz-01',
      severity: 'CRITICAL',
      type: 'Severe Gust',
      title: 'Offshore Cyclonic Wind Shear Warning off Dolphin\'s Nose',
      category: 'Weather',
      location: 'Visakhapatnam Deep Trench (20–45 km offshore)',
      coordinates: { lat: 17.6500, lng: 83.3500 },
      issuedAt: '2026-08-25 07:15 IST',
      timeAgoFormatted: '5 mins ago',
      expiresAt: '2026-08-25 18:00 IST',
      bulletinId: 'IMD-AP-2026-08-301',
      currentValue: '48 km/h (Gusts 58 km/h)',
      thresholdValue: '35 km/h (Trawler safety threshold)',
      metricLabel: 'Peak Wind Gust',
      rawCurrentNumber: 48,
      rawThresholdNumber: 35,
      unit: 'km/h',
      impact: 'Steep short-period seas (2.1m) and sudden steering loss hazard on exposed outer shelf.',
      recommendedAction: 'All small & medium vessels return to inner fishing harbour; longliners secure deck gear.',
      orcaAssessment: {
        summary: 'Cyclonic shear zone developing across Andhra continental slope. Delay all offshore departures.',
        confidenceScore: 94,
        contributingFactors: ['Bay of Bengal Cyclonic Shear', 'Steep Sea State (2.1m)', 'Gale Gusts > 55 km/h']
      },
      affectedVesselTypes: ['Artisanal FRP', 'Mechanized Trawler', 'Longliner'],
      affectedPorts: ['Visakhapatnam Fishing Harbour', 'Gangavaram Port'],
      affectedZoneId: 'zone-vizag-01',
      affectedZoneName: 'PFZ Alpha off Visakhapatnam',
      whatIfParameters: {
        waveHeight: 2.1,
        windSpeed: 48,
        windGust: 58,
        vesselType: 'Mechanized Trawler'
      },
      routeImpact: {
        needsRecalculation: true,
        riskLevel: 'HIGH'
      },
      isSimulated: true,
      sourceAuthority: 'IMD Cyclone Warning Centre Visakhapatnam'
    },
    {
      id: 'alert-viz-02',
      severity: 'INFORMATION',
      type: 'SST Change',
      title: 'Andhra Offshore Deep Trench Tuna Front Advisory',
      category: 'PFZ & Oceanography',
      location: 'Visakhapatnam Shelf Edge (100m isobath)',
      coordinates: { lat: 17.5800, lng: 83.4800 },
      issuedAt: '2026-08-25 05:00 IST',
      timeAgoFormatted: '2.5 hours ago',
      expiresAt: '2026-08-26 00:00 IST',
      bulletinId: 'INCOIS-AP-2026-08-302',
      currentValue: 'Delta 0.9°C Front',
      thresholdValue: '0.4°C',
      metricLabel: 'Thermocline Gradient',
      rawCurrentNumber: 0.9,
      rawThresholdNumber: 0.4,
      unit: '°C',
      impact: 'Yellowfin Tuna and Skipjack concentrated along steep 100m shelf break.',
      recommendedAction: 'Deploy longlines at 60–90m depth along eastern edge of thermal gradient.',
      orcaAssessment: {
        summary: 'Excellent pelagic longline conditions mapped along shelf break thermocline.',
        confidenceScore: 91,
        contributingFactors: ['100m Isobath Upwelling', 'Thermocline Front (0.9°C)', 'Yellowfin Tuna Aggregation']
      },
      affectedVesselTypes: ['Longliner', 'Mechanized Trawler'],
      affectedPorts: ['Visakhapatnam Fishing Harbour'],
      affectedZoneId: 'zone-vizag-01',
      affectedZoneName: 'Zone V-A — Andhra Deep Trench',
      whatIfParameters: {
        sst: 28.5,
        chlorophyll: 1.6,
        waveHeight: 1.0,
        windSpeed: 16
      },
      routeImpact: {
        needsRecalculation: false,
        riskLevel: 'LOW'
      },
      isSimulated: true,
      sourceAuthority: 'INCOIS Oceansat-3 Pelagic Bulletin'
    }
  ],

  // ==========================================
  // KOLKATA & SUNDARBANS SECTOR
  // ==========================================
  kolkata: [
    {
      id: 'alert-kol-01',
      severity: 'CRITICAL',
      type: 'Dangerous Current',
      title: 'Sundarbans Estuary Spring Tidal Bore Hazard',
      category: 'Port & Navigation',
      location: 'Sagar Island to Diamond Harbour Fairway',
      coordinates: { lat: 21.6500, lng: 88.0500 },
      issuedAt: '2026-08-25 06:00 IST',
      timeAgoFormatted: '1.5 hours ago',
      expiresAt: '2026-08-25 16:00 IST',
      bulletinId: 'IWAI-KOL-2026-08-055',
      currentValue: '1.4 m/s (2.8 knots bore tide)',
      thresholdValue: '0.8 m/s (Safe Estuarine Navigation)',
      metricLabel: 'Tidal Bore Current Velocity',
      rawCurrentNumber: 1.4,
      rawThresholdNumber: 0.8,
      unit: 'm/s',
      impact: 'Rapid water displacement over shifting sandbars; extreme grounding hazard for deep-draft crafts.',
      recommendedAction: 'Strictly avoid fairway crossings during 2 hours before and after peak spring tide.',
      orcaAssessment: {
        summary: 'Spring tidal bore active in Hooghly estuary mouth. Crossings unsafe for small crafts.',
        confidenceScore: 96,
        contributingFactors: ['Spring Tide Amplitude (4.8m)', 'Tidal Bore Jet (1.4 m/s)', 'Shifting Estuarine Sandbars']
      },
      affectedVesselTypes: ['Artisanal FRP', 'Mechanized Trawler'],
      affectedPorts: ['Haldia Dock Complex', 'Namkhana Port', 'Kolkata Port'],
      affectedZoneId: 'zone-kolkata-01',
      affectedZoneName: 'PFZ Alpha off Kolkata',
      whatIfParameters: {
        waveHeight: 1.4,
        windSpeed: 24,
        vesselType: 'Artisanal FRP'
      },
      routeImpact: {
        needsRecalculation: true,
        riskLevel: 'HIGH'
      },
      isSimulated: true,
      sourceAuthority: 'Inland Waterways Authority & Port of Kolkata (Demo Simulation)'
    }
  ]
};

// Function to synthesize dynamically tailored Smart Alerts for any location / coordinates
export function getSmartAlertsForLocation(locationIdOrName: string, lat?: number, lng?: number): SmartAlert[] {
  const loc = getLocationData(locationIdOrName);
  const id = (loc ? loc.id : locationIdOrName).toLowerCase();
  const name = (loc ? loc.name : locationIdOrName).toLowerCase();

  if (id === 'mumbai' || name.includes('mumbai') || name.includes('bombay') || name.includes('maharashtra')) {
    return REGIONAL_SMART_ALERTS.mumbai;
  }
  if (id === 'kochi' || name.includes('kochi') || name.includes('cochin') || name.includes('kerala')) {
    return REGIONAL_SMART_ALERTS.kochi;
  }
  if (id === 'visakhapatnam' || name.includes('visakhapatnam') || name.includes('vizag') || name.includes('andhra')) {
    return REGIONAL_SMART_ALERTS.visakhapatnam;
  }
  if (id === 'kolkata' || name.includes('kolkata') || name.includes('calcutta') || name.includes('haldia') || name.includes('sundarban')) {
    return REGIONAL_SMART_ALERTS.kolkata;
  }
  if (id === 'chennai' || name.includes('chennai') || name.includes('tamil nadu') || name.includes('ennore') || name.includes('kasimedu')) {
    return REGIONAL_SMART_ALERTS.chennai;
  }

  // Fallback for custom GPS coordinates or other coastal cities: synthesize tailored smart alerts from location telemetry
  const marine = getMarineConditions(locationIdOrName);
  const weather = getWeatherObservation(locationIdOrName);
  const currentLat = lat ?? (loc ? loc.lat : 13.0827);
  const currentLng = lng ?? (loc ? loc.lng : 80.2707);
  const displayName = loc ? loc.name : locationIdOrName;

  const waveVal = weather.waveHeight?.value ?? 1.1;
  const windVal = weather.windSpeed?.value ?? 16;
  const sstVal = marine.sst?.value ?? 28.5;

  const synthesizedAlerts: SmartAlert[] = [
    {
      id: `alert-gen-${id}-01`,
      severity: waveVal > 1.4 ? 'CRITICAL' : waveVal > 1.0 ? 'CAUTION' : 'INFORMATION',
      type: 'High Wave',
      title: `Coastal Swell Advisory off ${displayName.split(',')[0]}`,
      category: 'Wave & Swell',
      location: `${displayName} (15–30 km offshore sector)`,
      coordinates: { lat: currentLat + 0.08, lng: currentLng + 0.12 },
      issuedAt: '2026-08-25 06:30 IST',
      timeAgoFormatted: '20 mins ago',
      expiresAt: '2026-08-25 18:00 IST',
      bulletinId: `INCOIS-LOC-${id.toUpperCase().slice(0, 4)}-01`,
      currentValue: `${waveVal.toFixed(1)} m`,
      thresholdValue: '1.2 m (Artisanal Small Craft Limit)',
      metricLabel: 'Significant Wave Height',
      rawCurrentNumber: waveVal,
      rawThresholdNumber: 1.2,
      unit: 'm',
      impact: waveVal > 1.2 
        ? 'Small artisanal crafts subject to increased pitch and rolling in open waters.' 
        : 'Sea conditions nominal for standard operations.',
      recommendedAction: waveVal > 1.2 
        ? 'Delay departure or operate larger mechanized crafts (>45ft).' 
        : 'Maintain standard lookout and monitor channel depths.',
      orcaAssessment: {
        summary: `Local sea state at ${displayName.split(',')[0]} is recording ${waveVal.toFixed(1)}m waves. ORCA recommends normal safety vigilance.`,
        confidenceScore: 90,
        contributingFactors: ['Telemetry Model Estimate', `Wave Height (${waveVal.toFixed(1)}m)`, 'Hull Stability Matrix']
      },
      affectedVesselTypes: ['Artisanal FRP', 'Mechanized Trawler'],
      affectedPorts: [loc?.nearestPort || `${displayName.split(',')[0]} Harbour`],
      affectedZoneId: 'default-zone',
      affectedZoneName: `PFZ Alpha off ${displayName.split(',')[0]}`,
      whatIfParameters: {
        waveHeight: waveVal,
        windSpeed: windVal,
        sst: sstVal,
        vesselType: 'Artisanal FRP'
      },
      routeImpact: {
        needsRecalculation: waveVal > 1.2,
        riskLevel: waveVal > 1.4 ? 'HIGH' : waveVal > 1.0 ? 'CAUTION' : 'LOW'
      },
      isSimulated: true,
      sourceAuthority: 'INCOIS / ISRO Prototype Regional Simulation'
    },
    {
      id: `alert-gen-${id}-02`,
      severity: windVal > 28 ? 'CRITICAL' : windVal > 20 ? 'CAUTION' : 'INFORMATION',
      type: 'Strong Wind',
      title: `Surface Wind & Thermal Front Advisory off ${displayName.split(',')[0]}`,
      category: 'Weather',
      location: `Offshore ${displayName.split(',')[0]} Shelf Corridor`,
      coordinates: { lat: currentLat + 0.15, lng: currentLng + 0.08 },
      issuedAt: '2026-08-25 05:45 IST',
      timeAgoFormatted: '1 hour ago',
      expiresAt: '2026-08-25 17:00 IST',
      bulletinId: `IMD-LOC-${id.toUpperCase().slice(0, 4)}-02`,
      currentValue: `${windVal.toFixed(0)} km/h (Gusts ${(windVal * 1.3).toFixed(0)} km/h)`,
      thresholdValue: '30 km/h',
      metricLabel: 'Wind Velocity',
      rawCurrentNumber: windVal,
      rawThresholdNumber: 30,
      unit: 'km/h',
      impact: 'Surface chop development and fuel consumption adjustments across active transects.',
      recommendedAction: 'Check fuel reserves (+20% safety margin) and secure all loose fishing gear on deck.',
      orcaAssessment: {
        summary: `Wind speeds at ${displayName.split(',')[0]} are currently ${windVal.toFixed(0)} km/h. Manageable for motorized craft.`,
        confidenceScore: 88,
        contributingFactors: ['Wind Observation', 'Fetch Duration', 'Fuel Reserve Safety Margin']
      },
      affectedVesselTypes: ['Artisanal FRP', 'Mechanized Trawler'],
      affectedPorts: [loc?.nearestPort || `${displayName.split(',')[0]} Harbour`],
      whatIfParameters: {
        waveHeight: waveVal,
        windSpeed: windVal,
        windGust: Math.round(windVal * 1.3),
        vesselType: 'Mechanized Trawler'
      },
      routeImpact: {
        needsRecalculation: false,
        riskLevel: windVal > 25 ? 'CAUTION' : 'LOW'
      },
      isSimulated: true,
      sourceAuthority: 'IMD Coastal Marine Weather Bulletin'
    }
  ];

  return synthesizedAlerts;
}

// Generate a simulated dynamic alert of specific type for real-time testing
export function generateTestSmartAlert(
  type: SmartAlertType,
  locationName: string,
  lat: number,
  lng: number,
  severity: SmartAlertSeverity = 'CRITICAL'
): SmartAlert {
  const locShort = locationName.split(',')[0];
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const uniqueId = `sim-alert-${Date.now()}`;

  switch (type) {
    case 'High Wave':
      return {
        id: uniqueId,
        severity,
        type: 'High Wave',
        title: `HIGH WAVE ALERT — Simulated 1.8m Swell Surge off ${locShort}`,
        category: 'Wave & Swell',
        location: `${locShort} Coastal Shelf & Harbor Approach (10–30 km offshore)`,
        coordinates: { lat: lat + 0.1, lng: lng + 0.12 },
        issuedAt: `${now.toISOString().split('T')[0]} ${timeStr} IST`,
        timeAgoFormatted: 'Just now (Simulated)',
        expiresAt: 'In 6 hours',
        bulletinId: `SIM-WAVE-${Date.now().toString().slice(-4)}`,
        currentValue: '1.8 m',
        thresholdValue: '1.2 m (Artisanal FRP limit)',
        metricLabel: 'Significant Wave Height',
        rawCurrentNumber: 1.8,
        rawThresholdNumber: 1.2,
        unit: 'm',
        impact: 'Artisanal FRP voyage safety reduced. Hull pitch exceeds stability envelope; risk of swamping on open transits.',
        recommendedAction: 'Delay departure immediately or divert to sheltered inner coastal fairway.',
        orcaAssessment: {
          summary: 'Wave conditions are approaching the selected vessel\'s safety threshold. ORCA recommends delaying departure.',
          confidenceScore: 93,
          contributingFactors: ['Simulated Swell Influx (1.8m)', 'Artisanal FRP 1.2m Threshold', 'Swamping Hazard Risk']
        },
        affectedVesselTypes: ['Artisanal FRP'],
        affectedPorts: [`${locShort} Fisheries Harbour`],
        affectedZoneId: 'zone-a',
        affectedZoneName: `PFZ Alpha off ${locShort}`,
        whatIfParameters: {
          waveHeight: 1.8,
          windSpeed: 26,
          windGust: 34,
          vesselType: 'Artisanal FRP'
        },
        routeImpact: {
          needsRecalculation: true,
          suggestedHeadingOffsetDeg: 20,
          riskLevel: 'HIGH'
        },
        isSimulated: true,
        sourceAuthority: 'ORCA Interactive Test Simulator (Prototype Simulation)'
      };

    case 'Strong Wind':
    case 'Severe Gust':
    case 'Storm':
      return {
        id: uniqueId,
        severity: 'CRITICAL',
        type: 'Severe Gust',
        title: `STORM & SEVERE GUST WARNING — Squall Surge off ${locShort}`,
        category: 'Weather',
        location: `${locShort} Offshore Corridor (15–40 km)`,
        coordinates: { lat: lat + 0.15, lng: lng + 0.1 },
        issuedAt: `${now.toISOString().split('T')[0]} ${timeStr} IST`,
        timeAgoFormatted: 'Just now (Simulated)',
        expiresAt: 'In 4 hours',
        bulletinId: `SIM-SQUALL-${Date.now().toString().slice(-4)}`,
        currentValue: '46 km/h (Gusts 56 km/h)',
        thresholdValue: '30 km/h (Small Craft limit)',
        metricLabel: 'Peak Wind Velocity',
        rawCurrentNumber: 46,
        rawThresholdNumber: 30,
        unit: 'km/h',
        impact: 'Sudden squall with rapid wind shear; danger of capsizing for open boats and gear loss.',
        recommendedAction: 'All small craft return to port immediately; mechanized vessels drop speed to 6 knots.',
        orcaAssessment: {
          summary: 'Severe convective squall cell detected. ORCA advises immediate return to harbor for all craft under 40ft.',
          confidenceScore: 95,
          contributingFactors: ['Squall Wind Spike (46 km/h)', 'Rapid Fetch Growth', 'High Capsize Vulnerability']
        },
        affectedVesselTypes: ['Artisanal FRP', 'Mechanized Trawler'],
        affectedPorts: [`${locShort} Harbour`],
        whatIfParameters: {
          waveHeight: 1.9,
          windSpeed: 46,
          windGust: 56,
          vesselType: 'Artisanal FRP'
        },
        routeImpact: {
          needsRecalculation: true,
          riskLevel: 'HIGH'
        },
        isSimulated: true,
        sourceAuthority: 'ORCA Interactive Test Simulator (Prototype Simulation)'
      };

    case 'SST Change':
    case 'PFZ Deterioration':
      return {
        id: uniqueId,
        severity: 'CAUTION',
        type: 'PFZ Deterioration',
        title: `PFZ SUITABILITY DEGRADATION — Thermal Boundary Shift off ${locShort}`,
        category: 'PFZ & Oceanography',
        location: `Primary PFZ Sector off ${locShort}`,
        coordinates: { lat: lat + 0.2, lng: lng + 0.15 },
        issuedAt: `${now.toISOString().split('T')[0]} ${timeStr} IST`,
        timeAgoFormatted: 'Just now (Simulated)',
        expiresAt: 'In 12 hours',
        bulletinId: `SIM-PFZ-${Date.now().toString().slice(-4)}`,
        currentValue: 'SST 29.8°C (+1.4°C shift)',
        thresholdValue: '28.4°C (Optimal habitat envelope)',
        metricLabel: 'SST Front Deviation',
        rawCurrentNumber: 29.8,
        rawThresholdNumber: 28.4,
        unit: '°C',
        impact: 'Fish biomass migrating deeper into thermocline (>60m); catch rate in primary zone reduced by -45%.',
        recommendedAction: 'Compare alternative PFZ zones or target outer shelf edge convergence.',
        orcaAssessment: {
          summary: 'Warm water pocket diffused active feeding front. ORCA recommends comparing secondary PFZ targets.',
          confidenceScore: 91,
          contributingFactors: ['Thermal Dissipation (+1.4°C)', 'Biomass Depth Migration', 'Catch Feasibility Drop']
        },
        affectedVesselTypes: ['Artisanal FRP', 'Mechanized Trawler', 'Longliner'],
        affectedPorts: [`${locShort} Harbour`],
        affectedZoneId: 'zone-b',
        affectedZoneName: `PFZ Zone B off ${locShort}`,
        whatIfParameters: {
          sst: 29.8,
          chlorophyll: 0.9,
          waveHeight: 0.8,
          windSpeed: 14
        },
        routeImpact: {
          needsRecalculation: true,
          riskLevel: 'CAUTION'
        },
        isSimulated: true,
        sourceAuthority: 'ORCA Interactive Test Simulator (Prototype Simulation)'
      };

    default:
      return {
        id: uniqueId,
        severity: 'CAUTION',
        type,
        title: `SIMULATED ALERT — ${type} Advisory for ${locShort}`,
        category: 'Weather',
        location: `${locShort} Marine Sector`,
        coordinates: { lat: lat + 0.1, lng: lng + 0.1 },
        issuedAt: `${now.toISOString().split('T')[0]} ${timeStr} IST`,
        timeAgoFormatted: 'Just now (Simulated)',
        expiresAt: 'In 6 hours',
        bulletinId: `SIM-ALERT-${Date.now().toString().slice(-4)}`,
        currentValue: 'Exceeding standard threshold',
        thresholdValue: 'Nominal baseline',
        metricLabel: type,
        impact: `Simulated ${type} event triggered for test scenarios and multi-agent evaluation.`,
        recommendedAction: 'Review route plan and test parameters in What-If Simulator.',
        orcaAssessment: {
          summary: `Simulated ${type} condition injected. Test operational and navigation response across ORCA modules.`,
          confidenceScore: 90,
          contributingFactors: ['User Injected Test Scenario', `${type} Threshold`, 'System Integration Check']
        },
        affectedVesselTypes: ['Artisanal FRP', 'Mechanized Trawler'],
        affectedPorts: [`${locShort} Harbour`],
        whatIfParameters: {
          waveHeight: 1.6,
          windSpeed: 32,
          vesselType: 'Artisanal FRP'
        },
        routeImpact: {
          needsRecalculation: true,
          riskLevel: 'CAUTION'
        },
        isSimulated: true,
        sourceAuthority: 'ORCA Interactive Test Simulator'
      };
  }
}
