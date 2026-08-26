import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { 
  MapLayerSettings, 
  FishingZone, 
  LocationPoint,
  PlottedVesselRoute,
  VoyageMissionState
} from '../../types/marine';
import { 
  POTENTIAL_FISHING_ZONES, 
  ALL_REGIONAL_FISHING_ZONES,
  COASTAL_LOCATIONS,
  MARINE_ALERTS, 
  COMMUNITY_REPORTS,
  OCEAN_FLOATS_DATA
} from '../../data/marineData';
import { resolveLocationIntelligence, COASTAL_FISHING_PORTS } from '../../services/geocodingService';
import { MapLayerControl } from './MapLayerControl';
import { useGlobalLocation } from '../../context/GlobalLocationContext';
import { 
  Plus, 
  Minus, 
  RotateCcw, 
  Layers, 
  Compass, 
  Ruler,
  Trash2,
  Ship,
  Navigation,
  Anchor,
  X,
  Radio,
  Play,
  Pause,
  AlertTriangle,
  ShieldCheck,
  Bot
} from 'lucide-react';

interface MarineMapCanvasProps {
  layers: MapLayerSettings;
  onToggleLayer: (layerKey: keyof MapLayerSettings) => void;
  selectedZone: FishingZone | null;
  onSelectZone: (zone: FishingZone | null) => void;
  selectedLocation: LocationPoint;
  onSelectLocation?: (location: LocationPoint) => void;
  onMapClickCoordinates?: (lat: number, lng: number, zone?: FishingZone) => void;
  highlightedZoneIds?: string[];
  flyToCoords?: [number, number] | null;
  flyToZoom?: number | null;
  plottedRoute?: PlottedVesselRoute | null;
  onClearPlottedRoute?: () => void;
  activeMission?: VoyageMissionState | null;
}

// Helper to safely extract and validate latitude and longitude numbers
function isValidCoordinate(lat: any, lng: any): boolean {
  return typeof lat === 'number' && typeof lng === 'number' && !isNaN(lat) && !isNaN(lng) && isFinite(lat) && isFinite(lng);
}

function extractLatLng(loc: any): [number, number] | null {
  if (!loc) return null;
  const lat = typeof loc.lat === 'number' ? loc.lat : typeof loc.latitude === 'number' ? loc.latitude : undefined;
  const lng = typeof loc.lng === 'number' ? loc.lng : typeof loc.longitude === 'number' ? loc.longitude : undefined;
  if (isValidCoordinate(lat, lng)) {
    return [lat, lng];
  }
  return null;
}

// Haversine calculation for Nautical Miles & Compass Bearing
function calculateNauticalDistance(lat1: number, lon1: number, lat2: number, lon2: number): { nm: number; km: number; bearing: number } {
  if (!isValidCoordinate(lat1, lon1) || !isValidCoordinate(lat2, lon2)) {
    return { nm: 0, km: 0, bearing: 0 };
  }
  const R_km = 6371; // Earth radius
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const km = R_km * c;
  const nm = km * 0.539957;

  // Initial bearing calculation
  const y = Math.sin(dLon) * Math.cos(lat2 * (Math.PI / 180));
  const x = Math.cos(lat1 * (Math.PI / 180)) * Math.sin(lat2 * (Math.PI / 180)) -
            Math.sin(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.cos(dLon);
  let brng = (Math.atan2(y, x) * 180) / Math.PI;
  brng = (brng + 360) % 360;

  return {
    nm: Number(nm.toFixed(1)),
    km: Number(km.toFixed(1)),
    bearing: Math.round(brng)
  };
}

export const MarineMapCanvas: React.FC<MarineMapCanvasProps> = ({
  layers,
  onToggleLayer,
  selectedZone,
  onSelectZone,
  selectedLocation,
  onSelectLocation,
  onMapClickCoordinates,
  highlightedZoneIds = [],
  flyToCoords,
  flyToZoom,
  plottedRoute,
  onClearPlottedRoute,
  activeMission
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layersGroupRef = useRef<L.LayerGroup | null>(null);
  const measureGroupRef = useRef<L.LayerGroup | null>(null);
  const routeGroupRef = useRef<L.LayerGroup | null>(null);

  const { pfzPayload, pfzZones } = useGlobalLocation();

  const [isLayersOpen, setIsLayersOpen] = useState(false);

  // Nautical Distance Measurement State
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [measurePoints, setMeasurePoints] = useState<{ lat: number; lng: number }[]>([]);
  const [measureResult, setMeasureResult] = useState<{ nm: number; km: number; bearing: number } | null>(null);

  const [clickedCoordInfo, setClickedCoordInfo] = useState<{ lat: number; lng: number; label?: string } | null>(null);
  const [currentZoom, setCurrentZoom] = useState<number>(8);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>({ 
    lat: selectedLocation ? selectedLocation.lat : 13.0827, 
    lng: selectedLocation ? selectedLocation.lng : 80.2707 
  });

  // Keep measure mode in ref for leaflet event listener
  const isMeasuringRef = useRef(isMeasuring);
  isMeasuringRef.current = isMeasuring;
  const measurePointsRef = useRef(measurePoints);
  measurePointsRef.current = measurePoints;

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const initialCoords = extractLatLng(selectedLocation) || [13.0827, 80.2707];
    const initialLat = initialCoords[0];
    const initialLng = initialCoords[1];

    // Create global Leaflet map instance without restrictive bounds
    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLng + 0.35],
      zoom: 8,
      minZoom: 2,
      maxZoom: 18,
      worldCopyJump: true,
      zoomControl: false,
      attributionControl: false
    });

    // OpenStreetMap tile layer with marine dark styling (No API key required)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      className: 'dark-marine-tiles',
      subdomains: ['a', 'b', 'c'],
      maxZoom: 19
    }).addTo(map);

    // Layer Group for dynamic marine telemetry overlays
    const layersGroup = L.layerGroup().addTo(map);
    layersGroupRef.current = layersGroup;

    // Separate Layer Group for distance measurement overlays
    const measureGroup = L.layerGroup().addTo(map);
    measureGroupRef.current = measureGroup;

    // Separate Layer Group for plotted vessel routes
    const routeGroup = L.layerGroup().addTo(map);
    routeGroupRef.current = routeGroup;

    mapInstanceRef.current = map;

    // Track zoom and center
    const updateViewTracking = () => {
      setCurrentZoom(map.getZoom());
      const center = map.getCenter();
      if (isValidCoordinate(center.lat, center.lng)) {
        setMapCenter({
          lat: Number(center.lat.toFixed(4)),
          lng: Number(center.lng.toFixed(4))
        });
      }
    };

    map.on('zoomend', updateViewTracking);
    map.on('moveend', updateViewTracking);

    // Handle Map Click
    map.on('click', (e: L.LeafletMouseEvent) => {
      if (!e.latlng || !isValidCoordinate(e.latlng.lat, e.latlng.lng)) return;
      const lat = Number(e.latlng.lat.toFixed(4));
      const lng = Number(e.latlng.lng.toFixed(4));

      // If measuring distance mode is active
      if (isMeasuringRef.current) {
        const currentPts = measurePointsRef.current;
        if (currentPts.length === 0) {
          setMeasurePoints([{ lat, lng }]);
          setMeasureResult(null);
        } else if (currentPts.length === 1) {
          const pt1 = currentPts[0];
          const pt2 = { lat, lng };
          const result = calculateNauticalDistance(pt1.lat, pt1.lng, pt2.lat, pt2.lng);
          setMeasurePoints([pt1, pt2]);
          setMeasureResult(result);
        } else {
          // Start a new measurement from this point
          setMeasurePoints([{ lat, lng }]);
          setMeasureResult(null);
        }
        return;
      }

      // Normal mode: find if clicked near any PFZ zone
      const clickedZone = ALL_REGIONAL_FISHING_ZONES.find((z) => {
        if (!isValidCoordinate(z.lat, z.lng)) return false;
        const dist = Math.sqrt(Math.pow(z.lat - lat, 2) + Math.pow(z.lng - lng, 2)) * 111;
        return dist <= (z.radiusKm || 15);
      });

      if (clickedZone) {
        setClickedCoordInfo({ lat, lng, label: clickedZone.name });
        onSelectZone(clickedZone);
      } else {
        // Resolve place name asynchronously (Airports, Ports, Cities, Landmarks, Coastlines)
        setClickedCoordInfo({ lat, lng, label: 'Resolving location...' });
        resolveLocationIntelligence(lat, lng).then((resolved) => {
          setClickedCoordInfo({ lat, lng, label: resolved.name });
        }).catch(() => {
          setClickedCoordInfo({ lat, lng });
        });
      }

      if (onMapClickCoordinates) {
        onMapClickCoordinates(lat, lng, clickedZone);
      }
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Nautical Measurement Layer Visuals
  useEffect(() => {
    const group = measureGroupRef.current;
    if (!group) return;

    group.clearLayers();

    if (measurePoints.length > 0) {
      // Waypoint 1
      const p1 = measurePoints[0];
      if (p1 && isValidCoordinate(p1.lat, p1.lng)) {
        const icon1 = L.divIcon({
          className: 'measure-pin-1',
          html: `
            <div class="flex items-center justify-center w-6 h-6 rounded-full bg-cyan-500 border-2 border-slate-950 text-slate-950 text-[10px] font-black shadow-lg animate-bounce">
              A
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });
        L.marker([p1.lat, p1.lng], { icon: icon1 }).addTo(group);

        // Waypoint 2 & connecting line
        if (measurePoints.length > 1) {
          const p2 = measurePoints[1];
          if (p2 && isValidCoordinate(p2.lat, p2.lng)) {
            const icon2 = L.divIcon({
              className: 'measure-pin-2',
              html: `
                <div class="flex items-center justify-center w-6 h-6 rounded-full bg-emerald-400 border-2 border-slate-950 text-slate-950 text-[10px] font-black shadow-lg">
                  B
                </div>
              `,
              iconSize: [24, 24],
              iconAnchor: [12, 12]
            });
            L.marker([p2.lat, p2.lng], { icon: icon2 }).addTo(group);

            // Dashed glowing nautical distance line
            L.polyline([[p1.lat, p1.lng], [p2.lat, p2.lng]], {
              color: '#38BDF8',
              weight: 3,
              dashArray: '6, 6',
              opacity: 0.9
            }).addTo(group);

            // Center line distance badge
            if (measureResult) {
              const midLat = (p1.lat + p2.lat) / 2;
              const midLng = (p1.lng + p2.lng) / 2;

              if (isValidCoordinate(midLat, midLng)) {
                const badgeHtml = `
                  <div class="px-2.5 py-1 rounded-xl bg-slate-950/95 border border-cyan-400 text-cyan-300 text-xs font-mono font-bold shadow-2xl flex items-center gap-1.5 whitespace-nowrap">
                    <span>📏 ${measureResult.nm} NM</span>
                    <span class="text-slate-400 text-[10px]">(${measureResult.km} km)</span>
                    <span class="text-amber-400 text-[10px]">🧭 ${measureResult.bearing}°</span>
                  </div>
                `;

                L.marker([midLat, midLng], {
                  icon: L.divIcon({
                    className: 'measure-distance-label',
                    html: badgeHtml,
                    iconSize: [150, 26],
                    iconAnchor: [75, 13]
                  })
                }).addTo(group);
              }
            }
          }
        }
      }
    }
  }, [measurePoints, measureResult]);

  // Update Plotted Vessel Route and Active Mission Visuals
  const hasFitMissionBoundsRef = useRef<string | null>(null);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = routeGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // ==========================================
    // CASE A: ACTIVE VOYAGE MISSION SIMULATION
    // ==========================================
    if (activeMission && activeMission.status !== 'IDLE' && activeMission.route?.departurePort && activeMission.route?.destinationZone) {
      const dep = activeMission.route.departurePort;
      const dst = activeMission.route.destinationZone;

      const p1 = extractLatLng(dep);
      const p2 = extractLatLng(dst);
      const curPos = extractLatLng(activeMission.currentPosition) || p1;

      if (p1 && p2 && curPos) {
        // 1. Departure Port Waypoint Pin (Origin)
        const depIcon = L.divIcon({
          className: 'mission-dep-marker',
          html: `
            <div class="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#0B1220]/95 border-2 border-emerald-400 text-emerald-300 text-xs font-bold shadow-2xl backdrop-blur-md cursor-pointer hover:scale-105 transition-transform whitespace-nowrap">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0"></span>
              <span class="truncate max-w-[130px]">⚓ ${dep.name.split('/')[0].trim()}</span>
              <span class="text-[9px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-mono">ORIGIN</span>
            </div>
          `,
          iconSize: [180, 28],
          iconAnchor: [90, 14]
        });

        const depMarker = L.marker(p1, { icon: depIcon, zIndexOffset: 1000 }).addTo(group);
        depMarker.bindPopup(`
          <div class="p-2 text-xs">
            <div class="font-bold text-emerald-300 text-sm">⚓ Departure Port (Origin)</div>
            <div class="text-[#F8FAFC] font-semibold mt-0.5">${dep.name}</div>
            <div class="text-[#94A3B8] font-mono text-[10px] mt-1">${p1[0].toFixed(4)}°N, ${p1[1].toFixed(4)}°E</div>
            <div class="text-[#14B8A6] text-[11px] font-semibold mt-1">Departed: ${activeMission.startTimeFormatted}</div>
          </div>
        `);

        // 2. Destination PFZ Pin (Target)
        const dstIcon = L.divIcon({
          className: 'mission-dst-marker',
          html: `
            <div class="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#0B1220]/95 border-2 border-cyan-400 text-cyan-300 text-xs font-bold shadow-2xl backdrop-blur-md cursor-pointer hover:scale-105 transition-transform whitespace-nowrap">
              <span class="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shrink-0"></span>
              <span class="truncate max-w-[140px]">🎯 ${dst.name}</span>
              <span class="text-[9px] px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40 font-mono">${dst.suitabilityScore || 85}%</span>
            </div>
          `,
          iconSize: [190, 28],
          iconAnchor: [95, 14]
        });

        const dstMarker = L.marker(p2, { icon: dstIcon, zIndexOffset: 1000 }).addTo(group);
        dstMarker.bindPopup(`
          <div class="p-2 text-xs">
            <div class="font-bold text-cyan-300 text-sm">🎯 Target Fishing Zone (Destination)</div>
            <div class="text-[#F8FAFC] font-semibold mt-0.5">${dst.name} (${dst.code || 'PFZ'})</div>
            <div class="text-emerald-400 font-semibold text-[11px] mt-1">Suitability: ${dst.suitabilityScore || 85}% • ${dst.tier || 'Tier-1'}</div>
            <div class="text-[#94A3B8] text-[10px] mt-1">Target Species: ${dst.targetSpecies?.join(', ') || 'Pelagic Mix'}</div>
            <div class="text-amber-300 text-[11px] font-semibold mt-1">Current ETA: ${activeMission.currentEta}</div>
          </div>
        `);

        // 3. Waypoints along route (25%, 50%, 75%)
        [0.25, 0.50, 0.75].forEach((frac) => {
          const wpLat = p1[0] + (p2[0] - p1[0]) * frac;
          const wpLng = p1[1] + (p2[1] - p1[1]) * frac;
          if (isValidCoordinate(wpLat, wpLng)) {
            const isPassed = activeMission.progressPct >= frac * 100;
            const wpNm = (activeMission.distanceTotalNm * frac).toFixed(1);

            const wpIcon = L.divIcon({
              className: 'mission-waypoint-marker',
              html: `
                <div class="flex items-center gap-1 px-1.5 py-0.5 rounded-md ${
                  isPassed 
                    ? 'bg-emerald-950/80 border border-emerald-500/60 text-emerald-300' 
                    : 'bg-[#0B1220]/80 border border-[#243350] text-[#64748B]'
                } text-[9px] font-mono shadow whitespace-nowrap">
                  <span>WP${frac * 100}%</span>
                  <span>(${wpNm}NM)</span>
                </div>
              `,
              iconSize: [85, 18],
              iconAnchor: [42, 9]
            });

            L.marker([wpLat, wpLng], { icon: wpIcon, zIndexOffset: 600 }).addTo(group);
          }
        });

        // 4. Traveled Polyline (Solid Glowing Teal from Origin to Vessel)
        if (activeMission.progressPct > 0) {
          L.polyline([p1, curPos], {
            color: '#14B8A6',
            weight: 4.5,
            opacity: 0.95,
            lineCap: 'round'
          }).addTo(group);
        }

        // 5. Remaining Polyline (Dashed Cyan from Vessel to Target PFZ)
        if (activeMission.progressPct < 100) {
          L.polyline([curPos, p2], {
            color: '#38BDF8',
            weight: 2.5,
            dashArray: '6, 6',
            opacity: 0.75
          }).addTo(group);
        }

        // 6. Simulated Vessel Marker (Moving in real time)
        const safetyColor = 
          activeMission.safetyStatus === 'GO' ? 'border-emerald-400 text-emerald-300 bg-emerald-950/90' :
          activeMission.safetyStatus === 'CAUTION' ? 'border-amber-400 text-amber-300 bg-amber-950/90' :
          'border-rose-400 text-rose-300 bg-rose-950/90';

        const vesselHtml = `
          <div class="relative flex flex-col items-center">
            <!-- Radar Pulse Effect -->
            <div class="absolute -top-3 -left-3 w-12 h-12 rounded-full border-2 border-cyan-400/60 animate-ping pointer-events-none"></div>
            
            <!-- Vessel Icon with Heading Rotation -->
            <div class="w-8 h-8 rounded-full bg-[#0B1220] border-2 border-[#14B8A6] flex items-center justify-center text-cyan-300 shadow-2xl z-10">
              <div style="transform: rotate(${activeMission.headingDeg || 0}deg);" class="transition-transform duration-300">
                <span class="text-sm">🚢</span>
              </div>
            </div>

            <!-- Vessel Floating Badge -->
            <div class="mt-1 px-2.5 py-1 rounded-xl border ${safetyColor} text-xs font-mono font-bold shadow-2xl backdrop-blur-md flex items-center gap-1.5 whitespace-nowrap z-20">
              <span class="font-sans font-bold text-[#F8FAFC]">${activeMission.vesselType}</span>
              <span class="text-[#94A3B8]">•</span>
              <span class="text-cyan-300">${(activeMission.currentSpeedKnots || 0).toFixed(1)} kn</span>
              <span class="text-[#94A3B8]">•</span>
              <span>${(activeMission.progressPct || 0).toFixed(0)}%</span>
            </div>
          </div>
        `;

        const vesselIcon = L.divIcon({
          className: 'simulated-vessel-marker',
          html: vesselHtml,
          iconSize: [160, 50],
          iconAnchor: [80, 16]
        });

        const vesselMarker = L.marker(curPos, { icon: vesselIcon, zIndexOffset: 2000 }).addTo(group);
        vesselMarker.bindPopup(`
          <div class="p-2.5 text-xs select-none">
            <div class="flex items-center justify-between gap-2 border-b border-[#243350] pb-1.5 mb-1.5">
              <div class="font-black text-cyan-300 text-sm flex items-center gap-1.5">
                <span>🚢</span>
                <span>${activeMission.vesselType}</span>
              </div>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                SIMULATION
              </span>
            </div>

            <div class="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div>
                <span class="text-[#94A3B8]">POSITION:</span>
                <div class="text-[#F8FAFC] font-bold">${curPos[0].toFixed(4)}°N, ${curPos[1].toFixed(4)}°E</div>
              </div>
              <div>
                <span class="text-[#94A3B8]">SPEED & HEADING:</span>
                <div class="text-[#5EEAD4] font-bold">${(activeMission.currentSpeedKnots || 0).toFixed(1)} kn • ${activeMission.headingDeg || 0}° ${activeMission.compassHeading || 'NE'}</div>
              </div>
              <div>
                <span class="text-[#94A3B8]">DISTANCE:</span>
                <div class="text-[#F8FAFC] font-bold">${(activeMission.distanceTraveledNm || 0).toFixed(1)} / ${activeMission.distanceTotalNm || 0} NM</div>
              </div>
              <div>
                <span class="text-[#94A3B8]">ETA:</span>
                <div class="text-amber-300 font-bold">${activeMission.currentEta}</div>
              </div>
              <div>
                <span class="text-[#94A3B8]">SEA STATE:</span>
                <div class="text-cyan-300 font-bold">${(activeMission.currentWaveHeight || 1.0).toFixed(1)}m wave • ${(activeMission.currentWindSpeed || 15).toFixed(0)} km/h</div>
              </div>
              <div>
                <span class="text-[#94A3B8]">SAFETY:</span>
                <div class="font-bold ${
                  activeMission.safetyStatus === 'GO' ? 'text-emerald-400' :
                  activeMission.safetyStatus === 'CAUTION' ? 'text-amber-400' : 'text-rose-400'
                }">${activeMission.safetyStatus}</div>
              </div>
            </div>
          </div>
        `);

        // Fit bounds once when mission begins
        if (hasFitMissionBoundsRef.current !== activeMission.id) {
          hasFitMissionBoundsRef.current = activeMission.id;
          try {
            const bounds = L.latLngBounds([p1, p2]);
            if (bounds.isValid()) {
              map.fitBounds(bounds, {
                padding: [80, 80],
                maxZoom: 11,
                animate: true,
                duration: 1.2
              });
            }
          } catch (e) {
            // fallback
          }
        }
      }
    }

    // ==========================================
    // CASE B: STATIC PLOTTED ROUTE PREVIEW
    // ==========================================
    else if (plottedRoute && plottedRoute.isActive && plottedRoute.departurePort && plottedRoute.destinationZone) {
      const dep = plottedRoute.departurePort;
      const dst = plottedRoute.destinationZone;

      const p1 = extractLatLng(dep);
      const p2 = extractLatLng(dst);

      if (p1 && p2) {
        // 1. Departure Port Waypoint Pin (Origin)
        const depIcon = L.divIcon({
          className: 'route-dep-marker',
          html: `
            <div class="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#0B1220]/95 border-2 border-emerald-400 text-emerald-300 text-xs font-bold shadow-2xl backdrop-blur-md cursor-pointer hover:scale-105 transition-transform whitespace-nowrap">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0"></span>
              <span class="truncate max-w-[130px]">⚓ ${dep.name.split('/')[0].trim()}</span>
              <span class="text-[9px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-mono">ORIGIN</span>
            </div>
          `,
          iconSize: [180, 28],
          iconAnchor: [90, 14]
        });

        const depMarker = L.marker(p1, { icon: depIcon, zIndexOffset: 1000 }).addTo(group);
        depMarker.bindPopup(`
          <div class="p-2 text-xs">
            <div class="font-bold text-emerald-300 text-sm">⚓ Departure Port</div>
            <div class="text-[#F8FAFC] font-semibold mt-0.5">${dep.name}</div>
            <div class="text-[#94A3B8] font-mono text-[10px] mt-1">${p1[0].toFixed(4)}°N, ${p1[1].toFixed(4)}°E</div>
            <div class="text-[#14B8A6] text-[11px] font-semibold mt-1">Planned Departure: ${plottedRoute.departureTime}</div>
          </div>
        `);

        // 2. Destination PFZ Pin (Target)
        const dstIcon = L.divIcon({
          className: 'route-dst-marker',
          html: `
            <div class="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#0B1220]/95 border-2 border-cyan-400 text-cyan-300 text-xs font-bold shadow-2xl backdrop-blur-md cursor-pointer hover:scale-105 transition-transform whitespace-nowrap">
              <span class="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shrink-0"></span>
              <span class="truncate max-w-[140px]">🎯 ${dst.name}</span>
              <span class="text-[9px] px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40 font-mono">${dst.suitabilityScore || 85}%</span>
            </div>
          `,
          iconSize: [190, 28],
          iconAnchor: [95, 14]
        });

        const dstMarker = L.marker(p2, { icon: dstIcon, zIndexOffset: 1000 }).addTo(group);
        dstMarker.bindPopup(`
          <div class="p-2 text-xs">
            <div class="font-bold text-cyan-300 text-sm">🎯 Target Fishing Zone</div>
            <div class="text-[#F8FAFC] font-semibold mt-0.5">${dst.name} (${dst.code || 'PFZ'})</div>
            <div class="text-emerald-400 font-semibold text-[11px] mt-1">Suitability: ${dst.suitabilityScore || 85}% • ${dst.tier || 'Tier-1'}</div>
            <div class="text-[#94A3B8] text-[10px] mt-1">Target Species: ${dst.targetSpecies?.join(', ') || 'Pelagic Mix'}</div>
            <div class="text-amber-300 text-[11px] font-semibold mt-1">Estimated Arrival ETA: ${plottedRoute.arrivalEta}</div>
          </div>
        `);

        // 3. Glowing Nautical Polyline Transect
        // Outer luminous glow
        L.polyline([p1, p2], {
          color: '#0D9488',
          weight: 8,
          opacity: 0.45,
          lineCap: 'round'
        }).addTo(group);

        // Inner crisp dashed nautical track
        L.polyline([p1, p2], {
          color: '#5EEAD4',
          weight: 3.5,
          dashArray: '8, 8',
          opacity: 0.95
        }).addTo(group);

        // 4. Midpoint Floating Route HUD Badge
        const midLat = (p1[0] + p2[0]) / 2;
        const midLng = (p1[1] + p2[1]) / 2;

        if (isValidCoordinate(midLat, midLng)) {
          const badgeHtml = `
            <div class="px-3 py-1.5 rounded-xl bg-[#0B1220]/95 border-2 border-[#14B8A6] text-[#F8FAFC] text-xs font-mono font-bold shadow-2xl flex items-center gap-2 backdrop-blur-md whitespace-nowrap">
              <span class="text-[#14B8A6] flex items-center gap-1">
                <span>🚢</span>
                <span class="font-sans font-bold">${plottedRoute.vesselType}</span>
              </span>
              <span class="text-[#94A3B8]">•</span>
              <span class="text-[#5EEAD4]">📏 ${plottedRoute.distanceNm} NM</span>
              <span class="text-[#94A3B8]">•</span>
              <span class="text-amber-300">⏱️ ${plottedRoute.estimatedTransitTimeFormatted}</span>
              <span class="text-[#94A3B8]">•</span>
              <span class="text-purple-300">🧭 ${plottedRoute.bearingDeg}°</span>
              <span class="text-[#94A3B8]">•</span>
              <span class="text-emerald-300">ETA ${plottedRoute.arrivalEta}</span>
            </div>
          `;

          L.marker([midLat, midLng], {
            icon: L.divIcon({
              className: 'route-midpoint-hud',
              html: badgeHtml,
              iconSize: [280, 32],
              iconAnchor: [140, 16]
            }),
            zIndexOffset: 1200
          }).addTo(group);
        }

        // 5. Fit Bounds to encompass route smoothly
        try {
          const bounds = L.latLngBounds([p1, p2]);
          if (bounds.isValid()) {
            map.fitBounds(bounds, {
              padding: [75, 75],
              maxZoom: 11,
              animate: true,
              duration: 1.2
            });
          }
        } catch (e) {
          // fallback
        }
      }
    }
  }, [plottedRoute, activeMission]);

  // Handle external flyTo triggers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (flyToCoords && Array.isArray(flyToCoords) && isValidCoordinate(flyToCoords[0], flyToCoords[1])) {
      map.flyTo(flyToCoords, flyToZoom || 8, {
        animate: true,
        duration: 1.2
      });
    } else if (selectedLocation) {
      const coords = extractLatLng(selectedLocation);
      if (coords) {
        const zoom = selectedLocation.defaultZoom || (selectedLocation.type === 'ocean' ? 3 : selectedLocation.type === 'sea' ? 6 : 8);
        const offsetLng = selectedLocation.type === 'ocean' ? 0 : 0.3;
        const targetLng = coords[1] + offsetLng;
        if (isValidCoordinate(coords[0], targetLng)) {
          map.flyTo([coords[0], targetLng], zoom, {
            animate: true,
            duration: 1.0
          });
        }
      }
    }
  }, [flyToCoords, flyToZoom, selectedLocation]);

  // Render Progressive Dynamic Overlays based on currentZoom & layer toggles
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layersGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // ==========================================
    // 1. GLOBAL & REGIONAL WATER BODIES (Oceans & Seas)
    // ==========================================
    COASTAL_LOCATIONS.filter((l) => l.type === 'ocean' || l.type === 'sea').forEach((water) => {
      const coords = extractLatLng(water);
      if (!coords) return;
      const shouldShow = (water.type === 'ocean' && currentZoom <= 5) || (water.type === 'sea' && currentZoom <= 7);
      if (!shouldShow) return;

      const isOcean = water.type === 'ocean';
      const labelHtml = `
        <div class="flex items-center gap-1.5 px-3 py-1 rounded-full ${
          isOcean 
            ? 'bg-slate-950/90 border border-cyan-500/40 text-cyan-200 text-xs font-black tracking-widest uppercase shadow-xl backdrop-blur-md' 
            : 'bg-slate-900/90 border border-blue-500/30 text-blue-200 text-[11px] font-bold tracking-wider uppercase shadow-lg backdrop-blur-sm'
        } cursor-pointer hover:border-cyan-400 hover:text-white transition-all">
          <span class="text-xs">${isOcean ? '🌍' : '🌊'}</span>
          <span>${water.name}</span>
        </div>
      `;

      const marker = L.marker(coords, {
        icon: L.divIcon({
          className: 'ocean-sea-label-marker',
          html: labelHtml,
          iconSize: [160, 30],
          iconAnchor: [80, 15]
        }),
        zIndexOffset: isOcean ? 100 : 200
      });

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        if (onSelectLocation) onSelectLocation(water);
        map.flyTo(coords, water.defaultZoom || (isOcean ? 3 : 6), { duration: 1.2 });
      });

      marker.addTo(group);
    });

    // ==========================================
    // 2. COASTAL PORTS & CITIES (Progressive Density)
    // ==========================================
    COASTAL_LOCATIONS.filter((l) => l.type === 'port' || l.type === 'city').forEach((loc) => {
      const coords = extractLatLng(loc);
      if (!coords) return;
      const isSelectedLoc = selectedLocation?.id === loc.id;
      const isMajorHub = ['chennai', 'mumbai', 'kochi', 'visakhapatnam', 'kolkata', 'colombo', 'dubai', 'singapore', 'tokyo', 'new-york', 'london', 'sydney'].includes(loc.id);

      let shouldRender = false;
      if (isSelectedLoc) {
        shouldRender = true;
      } else if (currentZoom >= 7) {
        shouldRender = true;
      } else if (currentZoom >= 5 && isMajorHub) {
        shouldRender = true;
      }

      if (!shouldRender) return;

      const portHtml = `
        <div class="flex items-center gap-1.5 px-2.5 py-1 rounded-xl ${
          isSelectedLoc 
            ? 'bg-cyan-950/95 border-2 border-cyan-400 text-cyan-300 shadow-xl shadow-cyan-950 scale-105' 
            : 'bg-slate-950/85 border border-slate-700/70 text-slate-200 hover:border-cyan-500 hover:text-white'
        } text-xs font-semibold backdrop-blur-md cursor-pointer transition-all">
          <span class="w-2 h-2 rounded-full ${isSelectedLoc ? 'bg-cyan-400 animate-ping' : loc.isPort ? 'bg-emerald-400' : 'bg-slate-400'}"></span>
          <span class="truncate max-w-[120px]">${loc.name.split(',')[0]}</span>
          ${loc.country && loc.country !== 'India' ? `<span class="text-[9px] text-slate-400 font-mono">(${loc.country.slice(0, 3).toUpperCase()})</span>` : ''}
        </div>
      `;

      const marker = L.marker(coords, {
        icon: L.divIcon({
          className: 'port-city-marker',
          html: portHtml,
          iconSize: [120, 28],
          iconAnchor: [60, 14]
        }),
        zIndexOffset: isSelectedLoc ? 800 : 400
      });

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        if (onSelectLocation) onSelectLocation(loc);
        map.flyTo([coords[0], coords[1] + 0.3], loc.defaultZoom || 8, { duration: 1.0 });
      });

      marker.addTo(group);
    });

    // ==========================================
    // 2B. INDIAN FISHING HARBOURS & SEAPORTS (Nautical Anchor Markers)
    // ==========================================
    if (currentZoom >= 6) {
      COASTAL_FISHING_PORTS.forEach((port) => {
        if (!isValidCoordinate(port.lat, port.lng)) return;
        const isHarbour = port.category === 'harbour';

        const portBadgeHtml = `
          <div class="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-950/90 border border-teal-500/60 text-teal-200 text-xs font-semibold shadow-lg hover:border-teal-300 hover:text-white hover:scale-105 transition-all backdrop-blur-md cursor-pointer whitespace-nowrap">
            <span class="text-xs">${isHarbour ? '⚓' : '🚢'}</span>
            <span class="truncate max-w-[140px]">${port.name.split('(')[0].trim()}</span>
            <span class="text-[9px] px-1 py-0.2 rounded bg-teal-950 text-teal-300 border border-teal-500/40 font-mono">${isHarbour ? 'HARBOUR' : 'PORT'}</span>
          </div>
        `;

        const marker = L.marker([port.lat, port.lng], {
          icon: L.divIcon({
            className: 'fishing-port-marker',
            html: portBadgeHtml,
            iconSize: [160, 28],
            iconAnchor: [80, 14]
          }),
          zIndexOffset: 500
        });

        marker.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          if (onMapClickCoordinates) {
            onMapClickCoordinates(port.lat, port.lng);
          }
        });

        marker.bindTooltip(`
          <div class="p-2 text-xs">
            <div class="font-bold text-teal-300 flex items-center gap-1">
              <span>${isHarbour ? '⚓ Fishing Harbour' : '🚢 Commercial Seaport'}</span>
            </div>
            <div class="text-white font-semibold mt-0.5">${port.name}</div>
            <div class="text-slate-300 text-[10px] mt-1">${port.categoryLabel}</div>
            <div class="text-emerald-400 font-mono text-[10px] mt-1">SST: ${port.typicalSst}°C • Wave: ${port.typicalWaveHeight}m • Fish Suitability: ${port.typicalSuitability}%</div>
          </div>
        `, { sticky: true });

        marker.addTo(group);
      });
    }

    // ==========================================
    // 3. DETAILED MARINE TELEMETRY (Zoom >= 6)
    // ==========================================
    if (currentZoom >= 6) {

      // 3A. Bathymetric Depth Contours Layer
      if (layers.bathymetry) {
        const isobath50m = [
          [20.5, 71.5], [19.0, 72.3], [16.0, 73.1], [13.0, 74.2], [9.5, 75.8], [8.0, 77.2],
          [8.5, 78.5], [10.5, 80.1], [13.0, 80.6], [16.0, 82.5], [18.0, 84.5], [20.5, 87.5]
        ];
        const isobath200m = [
          [20.0, 70.8], [18.5, 71.8], [15.5, 72.6], [12.5, 73.8], [9.0, 75.2], [7.5, 77.0],
          [8.0, 78.9], [10.0, 80.4], [12.8, 81.0], [15.8, 83.2], [17.8, 85.2], [20.0, 88.2]
        ];
        const isobath1000m = [
          [19.0, 69.5], [17.5, 70.5], [14.5, 71.5], [11.5, 72.8], [8.0, 74.5], [6.5, 76.5],
          [7.0, 79.5], [9.2, 81.2], [12.0, 82.2], [15.0, 84.5], [17.0, 86.5], [19.0, 89.5]
        ];

        L.polyline(isobath50m as any, { color: '#0284c7', weight: 1.5, opacity: 0.5, dashArray: '4, 4' })
          .bindTooltip('50m Shelf Isobath', { permanent: false, className: 'text-[10px]' })
          .addTo(group);

        L.polyline(isobath200m as any, { color: '#0369a1', weight: 1.5, opacity: 0.6, dashArray: '6, 6' })
          .bindTooltip('200m Continental Slope', { permanent: false, className: 'text-[10px]' })
          .addTo(group);

        L.polyline(isobath1000m as any, { color: '#075985', weight: 2, opacity: 0.7 })
          .bindTooltip('1000m Deep Ocean Basin', { permanent: false, className: 'text-[10px]' })
          .addTo(group);
      }

      // 3B. Chlorophyll Bloom Overlays (ISRO OCM-3 Phytoplankton Plumes)
      if (layers.chlorophyll && currentZoom >= 7) {
        const bloomPolygons = [
          {
            coords: [[13.4, 80.5], [13.2, 80.8], [12.9, 80.7], [13.1, 80.3]],
            val: '2.4 mg/m³',
            label: 'Chennai Offshore Plume (OCM-3)'
          },
          {
            coords: [[11.9, 80.0], [11.8, 80.3], [11.5, 80.2], [11.6, 79.9]],
            val: '2.1 mg/m³',
            label: 'Puducherry-Cuddalore Upwelling'
          },
          {
            coords: [[9.9, 75.7], [10.2, 75.9], [9.7, 76.2], [9.5, 75.9]],
            val: '3.1 mg/m³',
            label: 'Kochi Malabar Extreme Bloom'
          },
          {
            coords: [[19.2, 72.2], [19.4, 72.5], [18.9, 72.7], [18.8, 72.3]],
            val: '2.5 mg/m³',
            label: 'Mumbai Konkan Shelf Bloom'
          },
          {
            coords: [[17.6, 83.4], [17.8, 83.7], [17.4, 83.8], [17.3, 83.5]],
            val: '1.9 mg/m³',
            label: 'Visakhapatnam Deep Plume'
          }
        ];

        bloomPolygons.forEach((b) => {
          L.polygon(b.coords as any, {
            color: '#10B981',
            fillColor: '#10B981',
            fillOpacity: 0.25,
            weight: 2,
            dashArray: '3, 3'
          })
          .bindPopup(`
            <div class="p-2 text-xs">
              <div class="font-bold text-emerald-400 flex items-center gap-1.5">
                <span>🌿 High Chlorophyll Bloom</span>
              </div>
              <div class="text-slate-200 mt-1 font-mono">${b.label}</div>
              <div class="text-emerald-300 font-bold mt-0.5">Density: ${b.val}</div>
              <div class="text-slate-400 text-[10px] mt-1">Source: ISRO Oceansat-3 OCM-3 Payload</div>
            </div>
          `)
          .addTo(group);
        });
      }

      // 3C. Sea Surface Temperature (SST) Thermal Gradient Fronts
      if (layers.sst && currentZoom >= 7) {
        const thermalFronts = [
          { start: [13.5, 80.5], end: [12.7, 80.8], sst1: '28.1°C', sst2: '28.9°C', label: 'Chennai Front' },
          { start: [12.2, 80.2], end: [11.4, 80.4], sst1: '27.9°C', sst2: '28.8°C', label: 'Cuddalore Front' },
          { start: [19.5, 72.1], end: [18.7, 72.6], sst1: '27.4°C', sst2: '28.2°C', label: 'Konkan Front' },
          { start: [10.2, 75.6], end: [9.4, 76.0], sst1: '26.8°C', sst2: '27.9°C', label: 'Malabar Upwelling Edge' }
        ];

        thermalFronts.forEach((f) => {
          L.polyline([f.start, f.end] as any, {
            color: '#F59E0B',
            weight: 3,
            opacity: 0.8
          })
          .bindTooltip(`🌡️ Thermal Front: ${f.sst1} ↔ ${f.sst2}`, { permanent: false })
          .addTo(group);
        });
      }

      // 3D. Wind & Waves Indicators
      if ((layers.wind || layers.waves) && currentZoom >= 8) {
        const vectorPoints = [
          { lat: 13.2, lng: 80.6, wind: '14 km/h NE', wave: '0.8m' },
          { lat: 12.5, lng: 80.5, wind: '16 km/h NE', wave: '0.9m' },
          { lat: 11.6, lng: 80.3, wind: '15 km/h ENE', wave: '0.85m' },
          { lat: 19.1, lng: 72.4, wind: '16 km/h NW', wave: '1.1m' },
          { lat: 9.8, lng: 75.9, wind: '13 km/h WNW', wave: '0.9m' },
          { lat: 17.5, lng: 83.6, wind: '15 km/h ENE', wave: '1.0m' }
        ];

        vectorPoints.forEach((vp) => {
          const iconHtml = `
            <div class="px-2 py-0.5 rounded-full bg-slate-900/90 border border-cyan-500/40 text-[10px] font-mono text-cyan-300 shadow flex items-center gap-1 whitespace-nowrap">
              ${layers.wind ? `<span>💨 ${vp.wind}</span>` : ''}
              ${layers.waves ? `<span>🌊 ${vp.wave}</span>` : ''}
            </div>
          `;
          const marker = L.marker([vp.lat, vp.lng], {
            icon: L.divIcon({
              className: 'marine-vector-marker',
              html: iconHtml,
              iconSize: [80, 20],
              iconAnchor: [40, 10]
            })
          });
          marker.addTo(group);
        });
      }

      // 3E. Marine Alerts Overlay
      if (layers.marineAlerts && currentZoom >= 7) {
        MARINE_ALERTS.forEach((alert) => {
          const centerCoords: [number, number] = alert.id === 'alert-01' ? [13.25, 80.45] : [11.85, 80.1];
          
          L.circle(centerCoords, {
            radius: 20000,
            color: alert.severity === 'high' ? '#EF4444' : '#F59E0B',
            fillColor: alert.severity === 'high' ? '#EF4444' : '#F59E0B',
            fillOpacity: 0.15,
            weight: 2,
            dashArray: '4, 4'
          })
          .bindPopup(`
            <div class="p-2 text-xs">
              <div class="font-bold text-amber-400 flex items-center gap-1.5">
                <span>⚠️ ${alert.title}</span>
              </div>
              <div class="text-slate-300 mt-1 text-[11px]">${alert.description}</div>
              <div class="text-slate-400 text-[10px] mt-1.5">Bulletin: ${alert.bulletinId}</div>
            </div>
          `)
          .addTo(group);
        });
      }

      // 3F. Community Catch Reports Overlay
      if (layers.communityPulse && currentZoom >= 8) {
        COMMUNITY_REPORTS.forEach((rep) => {
          if (!isValidCoordinate(rep.lat, rep.lng)) return;
          const iconHtml = `
            <div class="w-6 h-6 rounded-full bg-purple-900/90 border border-purple-400 text-purple-200 flex items-center justify-center text-xs shadow-lg animate-pulse cursor-pointer">
              🐟
            </div>
          `;
          const marker = L.marker([rep.lat, rep.lng], {
            icon: L.divIcon({
              className: 'community-pulse-marker',
              html: iconHtml,
              iconSize: [24, 24],
              iconAnchor: [12, 12]
            })
          });

          marker.bindPopup(`
            <div class="p-2 text-xs">
              <div class="font-bold text-purple-300">${rep.vesselName} (${rep.vesselType})</div>
              <div class="text-slate-300 mt-0.5">${rep.fishermanName} • ${rep.port}</div>
              <div class="text-emerald-400 font-semibold mt-1">Species: ${rep.reportedSpecies}</div>
              <div class="text-slate-400 text-[10px] mt-1">${rep.notes}</div>
            </div>
          `);
          marker.addTo(group);
        });
      }

      // 3G. Potential Fishing Zones (PFZs) and Official INCOIS Front Lines
      if (layers.fishingZones) {
        // Draw INCOIS PFZ Front Lines if available
        if (pfzPayload?.pfzLines && pfzPayload.pfzLines.length > 0) {
          pfzPayload.pfzLines.forEach((line) => {
            if (line.geometry?.coordinates) {
              try {
                // MultiLineString or LineString GeoJSON coordinates [lng, lat]
                const rawCoords = line.geometry.type === 'MultiLineString'
                  ? line.geometry.coordinates.map((part: any[]) => part.filter((pt: any[]) => isValidCoordinate(pt[1], pt[0])).map((pt: any[]) => [pt[1], pt[0]]))
                  : line.geometry.coordinates.filter((pt: any[]) => isValidCoordinate(pt[1], pt[0])).map((pt: any[]) => [pt[1], pt[0]]);

                if (rawCoords && rawCoords.length > 0) {
                  const polyline = L.polyline(rawCoords, {
                    color: '#06B6D4',
                    weight: 3,
                    dashArray: '6, 6',
                    opacity: 0.85
                  });

                  polyline.bindTooltip(`
                    <div class="px-2 py-1 bg-slate-950/90 text-white rounded font-sans text-xs">
                      <div class="font-bold text-cyan-300">INCOIS PFZ Thermal Front</div>
                      <div class="text-[10px] text-slate-300">Length: ${line.lengthKm || 0} km • ${line.source || 'INCOIS'}</div>
                    </div>
                  `, { sticky: true });

                  polyline.addTo(group);
                }
              } catch (e) {
                // ignore malformed geometry
              }
            }
          });
        }

        // Draw INCOIS Landing Center Advisory Vectors
        if (pfzPayload?.advisories && pfzPayload.advisories.length > 0 && currentZoom >= 8) {
          pfzPayload.advisories.slice(0, 15).forEach((adv) => {
            const lat1 = Number(adv.latitude);
            const lng1 = Number(adv.longitude);
            const lat2 = Number(adv.targetCoordinates?.latitude);
            const lng2 = Number(adv.targetCoordinates?.longitude);

            if (isValidCoordinate(lat1, lng1) && isValidCoordinate(lat2, lng2)) {
              const vectorLine = L.polyline(
                [
                  [lat1, lng1],
                  [lat2, lng2]
                ],
                {
                  color: adv.status === 'YES' ? '#10B981' : '#64748B',
                  weight: adv.status === 'YES' ? 2 : 1,
                  dashArray: '4, 4',
                  opacity: 0.7
                }
              );

              vectorLine.bindTooltip(`
                <div class="px-2 py-1 bg-slate-950/90 text-white rounded font-sans text-xs">
                  <div class="font-bold text-emerald-300">${adv.landingCenter} ➔ PFZ Vector</div>
                  <div class="text-[10px] text-slate-200">Bearing: ${adv.bearing}° (${adv.direction}) • Dist: ${adv.distanceFromKm}–${adv.distanceToKm} km</div>
                </div>
              `, { sticky: true });

              vectorLine.addTo(group);
            }
          });
        }

        // Render Active Fishing Zones
        const zonesToRender = (pfzZones && pfzZones.length > 0) ? pfzZones : ALL_REGIONAL_FISHING_ZONES;

        zonesToRender.forEach((zone) => {
          const coords = extractLatLng(zone);
          if (!coords) return;
          const [zLat, zLng] = coords;
          const isSelected = selectedZone?.id === zone.id;
          const isHighlighted = highlightedZoneIds.includes(zone.id);
          const radiusMeters = (Number(zone.radiusKm) || 15) * 1000;

          if (currentZoom >= 7 && radiusMeters > 0) {
            const circle = L.circle([zLat, zLng], {
              radius: radiusMeters,
              color: isSelected ? '#38BDF8' : isHighlighted ? '#10B981' : zone.color || '#10B981',
              fillColor: zone.color || '#10B981',
              fillOpacity: isSelected ? 0.35 : 0.2,
              weight: isSelected ? 3 : 2
            });

            circle.on('click', (e) => {
              L.DomEvent.stopPropagation(e);
              onSelectZone(zone);
              if (onMapClickCoordinates) {
                onMapClickCoordinates(zLat, zLng, zone);
              }
            });

            circle.bindTooltip(`
              <div class="px-2 py-1 bg-slate-950/90 text-white rounded font-sans text-xs">
                <div class="font-bold text-cyan-300">${zone.name}</div>
                <div class="text-[10px] text-emerald-400">Suitability: ${zone.suitabilityScore}% • ${zone.tier}</div>
              </div>
            `, { sticky: true, className: 'zone-tooltip' });

            circle.addTo(group);
          }

          if (currentZoom >= 6) {
            const badgeHtml = `
              <div class="px-2 py-0.5 rounded-md bg-slate-950/90 border ${
                isSelected ? 'border-cyan-400 text-cyan-300 scale-110 shadow-cyan-500/50 shadow-lg' : 'border-slate-700 text-slate-200'
              } text-[10px] font-bold tracking-tight shadow flex items-center gap-1 cursor-pointer transition-transform">
                <span class="w-2 h-2 rounded-full" style="background-color: ${zone.color || '#10B981'};"></span>
                <span>${zone.code}</span>
                <span class="text-emerald-400">(${zone.suitabilityScore}%)</span>
              </div>
            `;

            const badgeMarker = L.marker([zLat, zLng], {
              icon: L.divIcon({
                className: 'zone-badge-marker',
                html: badgeHtml,
                iconSize: [80, 20],
                iconAnchor: [40, 10]
              })
            });

            badgeMarker.on('click', (e) => {
              L.DomEvent.stopPropagation(e);
              onSelectZone(zone);
              if (onMapClickCoordinates) {
                onMapClickCoordinates(zLat, zLng, zone);
              }
            });

            badgeMarker.addTo(group);
          }
        });
      }

      // 3H. In-Situ Ocean Floats & Moored Buoys Layer (Argo Profilers, INCOIS Waveriders, NIOT OMNI, Drifters)
      if (layers.oceanFloats !== false) {
        OCEAN_FLOATS_DATA.forEach((float) => {
          if (!isValidCoordinate(float.lat, float.lng)) return;

          const isArgo = float.type === 'Argo Subsurface Float';
          const isWaverider = float.type === 'INCOIS Waverider Buoy';
          const isOmni = float.type === 'NIOT OMNI Deep-Sea Buoy';

          const badgeColor = isArgo 
            ? 'border-cyan-400 bg-cyan-950/90 text-cyan-200' 
            : isWaverider 
            ? 'border-amber-400 bg-amber-950/90 text-amber-200' 
            : isOmni 
            ? 'border-indigo-400 bg-indigo-950/90 text-indigo-200' 
            : 'border-emerald-400 bg-emerald-950/90 text-emerald-200';

          const iconSymbol = isArgo ? '🤿' : isWaverider ? '📡' : isOmni ? '🛰️' : '🧭';
          const shortLabel = isArgo ? 'ARGO FLOAT' : isWaverider ? 'WAVERIDER BUOY' : isOmni ? 'OMNI BUOY' : 'DRIFTER';

          const floatBadgeHtml = `
            <div class="flex items-center gap-1.5 px-2.5 py-1 rounded-xl border ${badgeColor} text-xs font-semibold shadow-xl hover:scale-105 transition-all backdrop-blur-md cursor-pointer whitespace-nowrap">
              <span class="text-xs animate-pulse">${iconSymbol}</span>
              <span class="font-mono text-[11px] font-bold">${float.name.split('(')[0].trim()}</span>
              <span class="text-[9px] px-1.5 py-0.2 rounded bg-black/40 font-mono tracking-wider font-bold">${shortLabel}</span>
            </div>
          `;

          const floatMarker = L.marker([float.lat, float.lng], {
            icon: L.divIcon({
              className: 'ocean-float-marker',
              html: floatBadgeHtml,
              iconSize: [200, 28],
              iconAnchor: [100, 14]
            }),
            zIndexOffset: 600
          });

          floatMarker.bindPopup(`
            <div class="p-3 text-xs max-w-xs font-sans">
              <div class="flex items-center justify-between pb-2 border-b border-slate-700">
                <div class="flex items-center gap-1.5 font-extrabold text-cyan-300">
                  <span class="text-sm">${iconSymbol}</span>
                  <span>${float.name}</span>
                </div>
                <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-900/60 text-cyan-200 border border-cyan-500/40">
                  ${float.wmoId}
                </span>
              </div>

              <div class="mt-2 space-y-1 text-slate-300">
                <div class="text-[11px] font-semibold text-white">${float.seaRegion}</div>
                <div class="text-[10px] text-slate-400">Agency: <span class="text-slate-200 font-medium">${float.agency}</span></div>
                <div class="text-[10px] text-slate-400">Max Depth Profile: <span class="text-emerald-300 font-mono font-bold">${float.depthProfileMeters}m</span></div>
              </div>

              <div class="mt-2.5 p-2 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1.5">
                <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Live In-Situ Telemetry</div>
                <div class="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  <div><span class="text-slate-400">SST:</span> <span class="text-amber-300 font-bold">${float.measurements.surfaceTempC}°C</span></div>
                  ${float.measurements.subsurfaceTempC_100m ? `<div><span class="text-slate-400">100m Temp:</span> <span class="text-cyan-300 font-bold">${float.measurements.subsurfaceTempC_100m}°C</span></div>` : ''}
                  <div><span class="text-slate-400">Salinity:</span> <span class="text-slate-200">${float.measurements.salinityPsu} PSU</span></div>
                  ${float.measurements.significantWaveHeightM ? `<div><span class="text-slate-400">Wave Ht:</span> <span class="text-blue-300 font-bold">${float.measurements.significantWaveHeightM}m</span></div>` : ''}
                  ${float.measurements.wavePeriodSec ? `<div><span class="text-slate-400">Period:</span> <span class="text-slate-300">${float.measurements.wavePeriodSec}s</span></div>` : ''}
                  ${float.measurements.currentSpeedKnots ? `<div><span class="text-slate-400">Current:</span> <span class="text-emerald-300">${float.measurements.currentSpeedKnots} kn</span></div>` : ''}
                </div>
              </div>

              <div class="mt-2 pt-2 border-t border-slate-700/60 space-y-1">
                <div class="text-[10px] text-slate-400 flex items-center justify-between">
                  <span>🛰️ Uplink:</span>
                  <span class="text-slate-200 font-mono text-[9px] truncate max-w-[170px]">${float.transmissionLink}</span>
                </div>
                <div class="text-[10px] text-emerald-400 font-semibold flex items-center justify-between">
                  <span>Status:</span>
                  <span>${float.lastUplink}</span>
                </div>
                <p class="text-[10px] text-slate-400 mt-1 leading-relaxed border-t border-slate-800 pt-1">
                  ${float.description}
                </p>
              </div>
            </div>
          `, { className: 'marine-dark-popup' });

          floatMarker.addTo(group);
        });
      }

    } // end detailed telemetry check

  }, [layers, selectedZone, highlightedZoneIds, selectedLocation, currentZoom, pfzPayload, pfzZones]);

  // Zoom Controls
  const handleZoomIn = () => {
    mapInstanceRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapInstanceRef.current?.zoomOut();
  };

  // Reset / Recenter View to currently selected operational location
  const handleRecenterToLocation = () => {
    if (selectedLocation && mapInstanceRef.current) {
      const coords = extractLatLng(selectedLocation);
      if (coords) {
        const zoom = selectedLocation.defaultZoom || (selectedLocation.type === 'ocean' ? 3 : selectedLocation.type === 'sea' ? 6 : 8);
        const offsetLng = selectedLocation.type === 'ocean' ? 0 : 0.3;
        const targetLng = coords[1] + offsetLng;
        if (isValidCoordinate(coords[0], targetLng)) {
          mapInstanceRef.current.flyTo([coords[0], targetLng], zoom, { duration: 1.0 });
        }
      }
    }
  };

  // Clear Nautical Distance Measurement
  const handleClearMeasurement = () => {
    setMeasurePoints([]);
    setMeasureResult(null);
  };

  const activeLayerCount = Object.values(layers).filter(Boolean).length;

  return (
    <div className="relative w-full h-full min-h-[420px] bg-[#0B1220] rounded-xl overflow-hidden flex flex-col">
      
      {/* Top Left: Selected Operational Location Floating Badge */}
      <div 
        id="orca-map-top-location-badge"
        className="absolute top-3 left-3 z-30 pointer-events-auto"
      >
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/95 backdrop-blur-md border border-[#E5EAF2] shadow-sm text-xs text-[#0F172A]">
          <Compass className="w-3.5 h-3.5 text-[#1677FF] shrink-0" />
          <span className="font-bold text-[#0F172A] truncate max-w-[180px] sm:max-w-xs">
            {selectedLocation?.name ? `${selectedLocation.name}${selectedLocation.country ? `, ${selectedLocation.country}` : ''}` : 'Chennai, India'}
          </span>
        </div>
      </div>

      {/* Top Right: Map Action Tools (Nautical Distance & Layers) */}
      <div className="absolute top-3 right-3 z-30 flex items-center gap-2 pointer-events-auto">
        {/* Nautical Distance Tool Button */}
        <button
          id="nautical-distance-tool-btn"
          onClick={() => {
            const nextState = !isMeasuring;
            setIsMeasuring(nextState);
            if (!nextState) {
              handleClearMeasurement();
            }
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold shadow-sm transition-all cursor-pointer ${
            isMeasuring 
              ? 'bg-[#1677FF] text-white border-[#1677FF] font-bold' 
              : 'bg-white/95 hover:bg-slate-50 text-[#0F172A] border-[#E5EAF2]'
          }`}
          title="Click any two points on the map to measure nautical miles (NM) and compass bearing"
        >
          <Ruler className="w-3.5 h-3.5" />
          <span>{isMeasuring ? 'Measuring Active' : 'Nautical Distance'}</span>
        </button>

        {/* Clear Measure Button (when active and points exist) */}
        {isMeasuring && measurePoints.length > 0 && (
          <button
            onClick={handleClearMeasurement}
            className="p-1.5 rounded-xl bg-white/95 hover:bg-slate-50 text-slate-500 hover:text-rose-600 border border-[#E5EAF2] shadow-sm transition-colors cursor-pointer"
            title="Clear Measurement"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Layers Button */}
        <div className="relative">
          <button
            id="orca-open-layers-btn"
            onClick={() => setIsLayersOpen(!isLayersOpen)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold shadow-sm transition-all cursor-pointer ${
              isLayersOpen 
                ? 'bg-[#1677FF] text-white border-[#1677FF] font-bold' 
                : 'bg-white/95 hover:bg-slate-50 text-[#0F172A] border-[#E5EAF2]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Layers</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
              isLayersOpen 
                ? 'bg-white text-[#1677FF] font-bold' 
                : 'bg-slate-100 text-slate-700'
            }`}>
              {activeLayerCount}
            </span>
          </button>

          {/* Anchored Floating Map Layer Control Panel */}
          {isLayersOpen && (
            <div className="absolute right-0 top-full mt-2 z-50">
              <MapLayerControl
                isOpen={isLayersOpen}
                onClose={() => setIsLayersOpen(false)}
                layers={layers}
                onToggleLayer={onToggleLayer}
              />
            </div>
          )}
        </div>
      </div>

      {/* Floating Map Zoom & Recenter Controls on Right (Stacked below Top Bar) */}
      <div className="absolute right-3 top-14 z-20 flex flex-col gap-1.5 pointer-events-auto">
        <button
          id="map-zoom-in-btn"
          onClick={handleZoomIn}
          title="Zoom In"
          className="p-2.5 rounded-xl bg-white/95 hover:bg-slate-50 text-slate-700 hover:text-[#1677FF] border border-[#E5EAF2] shadow-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          id="map-zoom-out-btn"
          onClick={handleZoomOut}
          title="Zoom Out"
          className="p-2.5 rounded-xl bg-white/95 hover:bg-slate-50 text-slate-700 hover:text-[#1677FF] border border-[#E5EAF2] shadow-sm transition-all cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          id="map-reset-recenter-btn"
          onClick={handleRecenterToLocation}
          title={`Recenter to ${selectedLocation?.name || 'Selected Location'}`}
          className="p-2.5 rounded-xl bg-white/95 hover:bg-slate-50 text-slate-700 hover:text-[#1677FF] border border-[#E5EAF2] shadow-sm transition-all cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Measurement Mode Helper Pill (Centered when active) */}
      {isMeasuring && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
          <div className="px-3.5 py-1.5 rounded-full bg-white/95 border border-[#E5EAF2] text-[#0F172A] text-xs font-semibold shadow-md backdrop-blur-md flex items-center gap-2">
            <Ruler className="w-3.5 h-3.5 text-[#1677FF]" />
            <span>
              {measurePoints.length === 0 
                ? 'Click starting point on map (Point A)...' 
                : measurePoints.length === 1 
                ? 'Click destination point on map (Point B)...' 
                : `Measured: ${measureResult?.nm} NM (${measureResult?.km} km) • Bearing ${measureResult?.bearing}°`}
            </span>
          </div>
        </div>
      )}

      {/* Active Voyage Mission Simulation Top Notification Pill */}
      {activeMission && (activeMission.status === 'IN_TRANSIT' || activeMission.status === 'PAUSED') && !isMeasuring ? (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-20 pointer-events-auto max-w-[92%]">
          <div className="px-3.5 py-1.5 rounded-xl bg-white/95 border border-[#E5EAF2] text-[#0F172A] text-xs shadow-md backdrop-blur-md flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping shrink-0"></span>
            
            <div className="flex items-center gap-1.5 font-bold truncate">
              <span className="text-[#1677FF]">🚢 VOYAGE ACTIVE:</span>
              <span className="truncate">{activeMission.vesselType}</span>
              <span className="text-slate-400">➔</span>
              <span className="text-[#0F172A] truncate">{activeMission.destinationZoneName}</span>
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px] shrink-0">
              <span className="text-emerald-700 font-bold">
                {activeMission.progressPct.toFixed(0)}% ({activeMission.distanceRemainingNm.toFixed(1)} NM left)
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-amber-700 font-semibold">ETA {activeMission.currentEta}</span>
              <span className="text-slate-300">•</span>
              <span className={`px-1.5 py-0.2 rounded font-bold text-[10px] ${
                activeMission.status === 'PAUSED' ? 'bg-amber-50 text-amber-800 border border-amber-200' :
                'bg-emerald-50 text-emerald-800 border border-emerald-200'
              }`}>
                {activeMission.status}
              </span>
              <span className="px-1.5 py-0.2 rounded bg-blue-50 text-[#1677FF] border border-blue-100 text-[9px] font-bold">
                SIMULATION
              </span>
            </div>
          </div>
        </div>
      ) : plottedRoute?.isActive && !isMeasuring ? (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-20 pointer-events-auto max-w-[90%]">
          <div className="px-3.5 py-1.5 rounded-xl bg-white/95 border border-[#E5EAF2] text-[#0F172A] text-xs shadow-md backdrop-blur-md flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping shrink-0"></span>
            <div className="flex items-center gap-1.5 font-bold truncate">
              <span className="text-[#1677FF]">🚢 Route Plotted:</span>
              <span className="truncate">{plottedRoute.departurePort.name.split('/')[0].trim()} ➔ {plottedRoute.destinationZone.name}</span>
            </div>
            <span className="text-slate-600 font-mono shrink-0">({plottedRoute.distanceNm} NM • {plottedRoute.estimatedTransitTimeFormatted})</span>
            {onClearPlottedRoute && (
              <button
                type="button"
                onClick={onClearPlottedRoute}
                className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-200 shrink-0 cursor-pointer"
                title="Clear route from map"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      ) : null}

      {/* Leaflet Map Stage Container */}
      <div ref={mapContainerRef} className="w-full h-full flex-1 z-10" />

      {/* Bottom Telemetry HUD Bar */}
      <div className="absolute bottom-3 left-3 right-3 z-20 pointer-events-none flex items-center justify-between gap-2 px-3.5 py-1.5 rounded-xl bg-white/95 backdrop-blur-md border border-[#E5EAF2] text-[11px] text-[#64748B] shadow-sm">
        <div className="flex items-center gap-3 font-mono">
          <div className="flex items-center gap-1.5 text-[#0F172A] font-bold">
            <Compass className="w-3.5 h-3.5 text-[#1677FF]" />
            <span>{selectedLocation?.name || 'Chennai Offshore Sector'}</span>
          </div>
          {clickedCoordInfo && (
            <div className="hidden sm:flex items-center gap-1 text-[#64748B]">
              <span>Point:</span>
              <span className="text-[#0F172A] font-semibold">{clickedCoordInfo.lat}°N, {clickedCoordInfo.lng}°E</span>
              {clickedCoordInfo.label && <span className="text-[#0F172A]">({clickedCoordInfo.label})</span>}
            </div>
          )}
          <div className="hidden md:flex items-center gap-1 text-[#64748B]">
            <span>Zoom:</span>
            <span className="text-[#0F172A] font-bold">{currentZoom}x</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {selectedLocation?.inDemoCoverage ? (
            <>
              <span className="text-[10px] text-[#64748B] hidden sm:inline">ISRO Oceansat-3 + INCOIS Telemetry</span>
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]"></span>
                <span>OPERATIONAL SECTOR</span>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-[#1677FF] border border-blue-200 text-[10px] font-bold">
              <span>ACTIVE SECTOR</span>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
