import React, { useState, useMemo } from 'react';
import { 
  FishingZone, 
  MapLayerSettings, 
  LocationPoint, 
  MarineObservation, 
  WeatherObservation,
  MarineAlert,
  PlottedVesselRoute,
  VoyageMissionState,
  VoyageDecisionVerdict
} from '../types/marine';
import { POTENTIAL_FISHING_ZONES, getRegionalFishingZones } from '../data/marineData';
import { MarineMapCanvas } from '../components/map/MarineMapCanvas';
import { MarineMetricBar } from '../components/dashboard/MarineMetricBar';
import { LocationIntelligenceModal } from '../components/map/LocationIntelligenceModal';
import { VesselRoutePlanner } from '../components/dashboard/VesselRoutePlanner';
import { evaluateVoyageSafetyVerdict } from '../utils/voyageSafetyEngine';
import { 
  Radio, 
  AlertTriangle, 
  ChevronRight, 
  Compass, 
  ShieldCheck,
  ShieldAlert,
  AlertOctagon,
  Fish,
  Sliders,
  Ship,
  Map as MapIcon,
  Navigation,
  Activity,
  Layers,
  Maximize2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  MessageSquare,
  Clock,
  Fuel,
  TrendingUp,
  CheckCircle2,
  X,
  Play,
  Pause,
  RotateCcw,
  Square
} from 'lucide-react';

interface DashboardPageProps {
  selectedLocation: LocationPoint;
  onSelectLocation: (loc: LocationPoint) => void;
  layers: MapLayerSettings;
  onToggleLayer: (layerKey: keyof MapLayerSettings) => void;
  marineObs: MarineObservation;
  weatherObs: WeatherObservation;
  alerts: MarineAlert[];
  selectedZone: FishingZone | null;
  onSelectZone: (zone: FishingZone | null) => void;
  onNavigateToTab: (tabId: any) => void;
  onOpenCompare: (zoneAId: string, zoneBId: string) => void;
  activeMission?: VoyageMissionState | null;
  onStartVoyage?: (
    route: PlottedVesselRoute,
    safetyVerdict: VoyageDecisionVerdict,
    safetyBadgeTitle: string,
    safetyConsensusScore: number
  ) => void;
  onPauseMission?: () => void;
  onResumeMission?: () => void;
  onAbortMission?: (reason?: string) => void;
  onSetSimulationSpeed?: (multiplier: number) => void;
  onAskOrca?: (query?: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  selectedLocation,
  onSelectLocation,
  layers,
  onToggleLayer,
  marineObs,
  weatherObs,
  alerts,
  selectedZone,
  onSelectZone,
  onNavigateToTab,
  onOpenCompare,
  activeMission,
  onStartVoyage,
  onPauseMission,
  onResumeMission,
  onAbortMission,
  onSetSimulationSpeed,
  onAskOrca
}) => {
  // Modal & Route Planner drawer state
  const [isRoutePlannerOpen, setIsRoutePlannerOpen] = useState<boolean>(false);
  const [isSafetyDetailsOpen, setIsSafetyDetailsOpen] = useState<boolean>(false);
  const [clickedCoords, setClickedCoords] = useState<{ lat: number; lng: number; zone?: FishingZone } | null>(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState<boolean>(false);
  const [highlightedZoneIds, setHighlightedZoneIds] = useState<string[]>(['zone-a']);
  const [plottedRoute, setPlottedRoute] = useState<PlottedVesselRoute | null>(null);
  const [isLayerControlOpen, setIsLayerControlOpen] = useState<boolean>(false);

  // Dynamic Safety Decision Engine computation using the current operational conditions
  const safetyDecision = useMemo(() => {
    return evaluateVoyageSafetyVerdict({
      selectedLocation,
      selectedZone,
      weatherObs,
      marineObs,
      alerts,
      vesselType: 'Mechanized Trawler',
      departureTime: '05:30 AM'
    });
  }, [selectedLocation, selectedZone, weatherObs, marineObs, alerts]);

  // Determine top fishing opportunity
  const bestZone = useMemo(() => {
    const regionalZones = getRegionalFishingZones(selectedLocation?.id || 'chennai');
    const pool = regionalZones.length > 0 ? regionalZones : POTENTIAL_FISHING_ZONES;
    if (selectedZone) return selectedZone;
    return [...pool].sort((a, b) => b.suitabilityScore - a.suitabilityScore)[0] || pool[0];
  }, [selectedLocation, selectedZone]);

  // Top alerts for compact panel
  const topAlerts = useMemo(() => {
    return alerts.slice(0, 3);
  }, [alerts]);

  const handleMapClick = (lat: number, lng: number, zone?: FishingZone) => {
    setClickedCoords({ lat, lng, zone });
    setIsLocationModalOpen(true);
  };

  const handleOpenRoutePlannerWithZone = (zone?: FishingZone) => {
    if (zone) onSelectZone(zone);
    setIsRoutePlannerOpen(true);
  };

  return (
    <div id="orca-main-dashboard" className="flex-1 p-4 md:p-6 flex flex-col gap-5 bg-[#F8FAFC] text-[#0F172A]">
      
      {/* ========================================================================= */}
      {/* LEVEL 1: LOCATION + LIVE STATUS CONTEXT STRIP */}
      {/* ========================================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-50 text-[#1677FF] border border-blue-100 shrink-0">
            <Radio className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider">
                Maritime Operational Control
              </h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Live Fleet Sync
              </span>
            </div>
            <p className="text-xs text-[#64748B] font-medium">
              {selectedLocation.name} • {selectedLocation.state || selectedLocation.oceanRegion || 'Marine Basin'} • {selectedLocation.inDemoCoverage ? 'ISRO Oceansat-3 Telemetry' : 'High-Res Ocean Model'}
            </p>
          </div>
        </div>

        {/* Quick Alert Indicator / Notification Banner */}
        {alerts.length > 0 && (
          <button
            onClick={() => onNavigateToTab('alerts')}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100/80 border border-amber-200 text-amber-800 text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto shadow-2xs"
            title="View Active Marine Advisory in Alerts Center"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 animate-bounce" />
            <span className="truncate max-w-[260px] font-medium">{alerts[0].title}</span>
            <ChevronRight className="w-3.5 h-3.5 text-amber-500" />
          </button>
        )}
      </div>

      {/* Active Mission Transit Dock (Prominently rendered if voyage is actively simulated) */}
      {activeMission && (activeMission.status === 'IN_TRANSIT' || activeMission.status === 'PAUSED') && (
        <div className="p-3.5 rounded-xl bg-white border border-emerald-300 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-black">
              <Ship className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-[#0F172A]">ACTIVE MISSION IN PROGRESS</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {activeMission.status === 'IN_TRANSIT' ? 'TRANSIT RUNNING' : 'PAUSED'}
                </span>
              </div>
              <p className="text-xs text-[#64748B]">
                {activeMission.departurePortName} ➔ {activeMission.destinationZoneName} • Progress: {activeMission.progressPct.toFixed(0)}% ({activeMission.distanceRemainingNm.toFixed(1)} NM remaining)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeMission.status === 'IN_TRANSIT' && onPauseMission && (
              <button
                onClick={onPauseMission}
                className="px-2.5 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </button>
            )}
            {activeMission.status === 'PAUSED' && onResumeMission && (
              <button
                onClick={onResumeMission}
                className="px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Resume</span>
              </button>
            )}
            {onAbortMission && (
              <button
                onClick={() => onAbortMission('Aborted from dashboard control')}
                className="px-2.5 py-1.5 rounded-md bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-semibold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Abort</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* LEVEL 2: TWO-COLUMN OPERATIONAL WORKSPACE (MAP + SAFETY STATUS) */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* LEFT: LIVE OPERATIONAL MAP CARD (7 or 8 Cols) */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden min-h-[480px]">
          {/* Card Header */}
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2 bg-white">
            <div className="flex items-center gap-2.5">
              <div className="w-2 h-2 rounded-full bg-[#16A34A] animate-ping" />
              <h2 className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider">
                Live Operational Map
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                LIVE
              </span>
            </div>

            {/* Map Action Controls */}
            <div className="flex items-center gap-2">
              {/* Layers Toggle Button */}
              <div className="relative">
                <button
                  onClick={() => setIsLayerControlOpen(!isLayerControlOpen)}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                    isLayerControlOpen 
                      ? 'bg-blue-50 text-[#1677FF] border-blue-100 shadow-2xs' 
                      : 'bg-slate-50 hover:bg-slate-100 text-[#0F172A] border-slate-200'
                  }`}
                  title="Toggle Map Layers"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Layers</span>
                </button>

                {/* Layer Control Popover */}
                {isLayerControlOpen && (
                  <div className="absolute right-0 top-full mt-1.5 w-56 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-3 text-xs space-y-2 animate-in fade-in zoom-in-95">
                    <div className="font-bold text-[#0F172A] border-b border-slate-100 pb-1.5">
                      Map Display Layers
                    </div>
                    <div className="space-y-1.5">
                      {[
                        { key: 'sst' as const, label: 'Sea Surface Temp (SST)' },
                        { key: 'chlorophyll' as const, label: 'Chlorophyll-a Bloom' },
                        { key: 'fishingZones' as const, label: 'Potential Fishing Zones' },
                        { key: 'wind' as const, label: 'Wind Vector Particles' },
                        { key: 'waves' as const, label: 'Wave & Swell Field' },
                        { key: 'alerts' as const, label: 'Advisory Warning Zones' },
                        { key: 'eezBoundary' as const, label: 'EEZ Maritime Boundary' }
                      ].map((lyr) => (
                        <label key={lyr.key} className="flex items-center justify-between text-[#0F172A] hover:bg-slate-50 p-1 rounded cursor-pointer">
                          <span className="font-medium">{lyr.label}</span>
                          <input
                            type="checkbox"
                            checked={!!layers[lyr.key]}
                            onChange={() => onToggleLayer(lyr.key)}
                            className="rounded border-slate-300 text-[#1677FF] focus:ring-0 cursor-pointer"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Open Full Map Button */}
              <button
                id="dashboard-open-full-map-btn"
                onClick={() => onNavigateToTab('explore_map')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1677FF] hover:bg-blue-600 text-white text-xs font-bold transition-colors shadow-2xs cursor-pointer"
              >
                <span>Open Full Map</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Map Body Canvas */}
          <div className="relative flex-1 min-h-[380px] bg-slate-900">
            <MarineMapCanvas
              selectedLocation={selectedLocation}
              onSelectLocation={onSelectLocation}
              layers={layers}
              onToggleLayer={onToggleLayer}
              selectedZone={selectedZone}
              onSelectZone={onSelectZone}
              highlightedZoneIds={highlightedZoneIds}
              onMapClickCoordinates={handleMapClick}
              plottedRoute={plottedRoute}
              onClearPlottedRoute={() => setPlottedRoute(null)}
              activeMission={activeMission}
            />
          </div>

          {/* Clean Map Legend Strip */}
          <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-600 flex-wrap gap-2">
            <div className="flex items-center gap-4 flex-wrap">
              <span className="font-bold text-slate-700">Map Legend:</span>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 border border-cyan-600" />
                <span>Your Vessel</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>PFZs (Fishing Zones)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span>Alerts</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-1 rounded bg-cyan-400" />
                <span>INCOIS Thermal Fronts</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded bg-purple-500" />
                <span>Landing Centres</span>
              </div>
            </div>

            <span className="text-[10px] text-slate-400 font-medium">
              Click anywhere on map to inspect coordinates
            </span>
          </div>
        </div>

        {/* RIGHT: VOYAGE SAFETY STATUS CARD (5 or 4 Cols) */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col bg-white rounded-xl border border-slate-200 shadow-sm p-4 md:p-5 justify-between gap-4">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-50 text-[#1677FF]">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h2 className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider">
                  Voyage Safety Status
                </h2>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-[#0F172A]">
                DECISION ENGINE
              </span>
            </div>

            {/* Dominant Verdict Display Box */}
            <div className={`my-4 p-4 rounded-xl border ${safetyDecision.theme.border} ${safetyDecision.theme.bg} transition-all`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`px-2.5 py-1 rounded-md text-xs font-black tracking-wide ${safetyDecision.theme.badgeBg}`}>
                  {safetyDecision.badgeTitle}
                </span>
                <span className="text-xs font-bold text-[#64748B]">
                  {safetyDecision.consensusScore}% Consensus
                </span>
              </div>

              <div className="text-sm font-extrabold text-[#0F172A] mt-1">
                {safetyDecision.headline}
              </div>

              <p className="text-xs text-[#64748B] mt-1 font-medium leading-relaxed">
                {safetyDecision.summary}
              </p>

              {/* Key Reason Strip */}
              <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-start gap-1.5 text-xs">
                <span className="font-bold text-[#0F172A] shrink-0">Key Reason:</span>
                <span className="text-[#64748B] font-medium">{safetyDecision.keyReason}</span>
              </div>
            </div>

            {/* Expandable Reasoning Factors */}
            <div className="space-y-2">
              <button
                onClick={() => setIsSafetyDetailsOpen(!isSafetyDetailsOpen)}
                className="w-full flex items-center justify-between py-1.5 px-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#0F172A] transition-colors cursor-pointer"
              >
                <span>Safety Factor Breakdown ({safetyDecision.factors.length})</span>
                {isSafetyDetailsOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {isSafetyDetailsOpen && (
                <div className="space-y-1.5 pt-1 animate-in fade-in duration-150">
                  {safetyDecision.factors.map((f, idx) => (
                    <div key={idx} className="p-2 rounded-lg bg-slate-50 border border-slate-200/60 text-xs flex items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-[#0F172A]">{f.label}</div>
                        <div className="text-[11px] text-[#64748B]">{f.details}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] shrink-0 ${
                        f.status === 'optimal' ? 'bg-emerald-100 text-emerald-800' :
                        f.status === 'acceptable' ? 'bg-blue-100 text-blue-800' :
                        f.status === 'warning' ? 'bg-amber-100 text-amber-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {f.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Primary Action Button */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <button
              id="dashboard-plan-new-voyage-btn"
              onClick={() => handleOpenRoutePlannerWithZone(bestZone)}
              className="w-full py-2.5 px-4 rounded-lg bg-[#1677FF] hover:bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
            >
              <Navigation className="w-4 h-4" />
              <span>PLAN NEW VOYAGE</span>
            </button>

            <button
              onClick={() => onAskOrca ? onAskOrca(`What is the complete safety analysis for departure from ${selectedLocation.name}?`) : onNavigateToTab('chat_orca')}
              className="w-full py-1.5 px-3 rounded-lg bg-slate-50 hover:bg-purple-50 text-[#0F172A] hover:text-[#8B5CF6] border border-slate-200 hover:border-purple-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#8B5CF6]" />
              <span>Ask AI Safety Agent</span>
            </button>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* LEVEL 3: MARINE CONDITION METRICS (Compact Metric Row) */}
      {/* ========================================================================= */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs px-0.5">
          <div className="flex items-center gap-2 font-extrabold text-[#0F172A] uppercase tracking-wider">
            <Compass className="w-4 h-4 text-[#1677FF]" />
            <span>Current Marine Conditions</span>
          </div>
          <span className="text-[11px] font-semibold text-[#64748B]">
            Sector: {selectedLocation.name.split(',')[0]} • Telemetry: {selectedLocation.inDemoCoverage ? 'Demonstration Dataset' : 'Model Estimate'}
          </span>
        </div>

        <MarineMetricBar
          marineObs={marineObs}
          weatherObs={weatherObs}
          location={selectedLocation}
          onMetricClick={(metricKey) => {
            if (metricKey === 'sst') onToggleLayer('sst');
            if (metricKey === 'chlorophyll') onToggleLayer('chlorophyll');
            if (metricKey === 'wind') onToggleLayer('wind');
            if (metricKey === 'waves') onToggleLayer('waves');
            if (metricKey === 'fishingSuitability') onToggleLayer('fishingZones');
          }}
        />
      </div>

      {/* ========================================================================= */}
      {/* LEVEL 4: TRI-CARD OPERATIONAL ROW (PFZ OPPORTUNITY + ALERTS + MISSION) */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* CARD 1: BEST FISHING OPPORTUNITY */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-teal-50 text-[#00A6A6]">
                  <Fish className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider">
                  Best Fishing Opportunity
                </h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
                TOP PFZ
              </span>
            </div>

            {/* PFZ Summary */}
            <div className="mt-3">
              <div className="flex items-baseline justify-between">
                <span className="text-base font-extrabold text-[#0F172A]">
                  {bestZone.code || 'PFZ TN0833'}
                </span>
                <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {bestZone.suitabilityScore}% Confidence
                </span>
              </div>
              <div className="text-xs text-[#64748B] font-medium mt-0.5">
                {bestZone.distanceFromChennaiKm || 73} km from {selectedLocation.name.split(',')[0]} • {bestZone.tier}
              </div>

              {/* Supporting Metrics Grid */}
              <div className="grid grid-cols-4 gap-1.5 my-3 p-2.5 rounded-lg bg-[#F5F8FC] border border-slate-200/60 text-center">
                <div>
                  <div className="text-[10px] text-slate-400 font-semibold">SST</div>
                  <div className="text-xs font-bold text-[#0F172A]">{bestZone.sst || 28.8}°C</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-semibold">Chl-a</div>
                  <div className="text-xs font-bold text-[#0F172A]">{bestZone.chlorophyll || 2.4} mg/m³</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-semibold">Front Dist</div>
                  <div className="text-xs font-bold text-[#0F172A]">4.2 km</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-semibold">Depth</div>
                  <div className="text-xs font-bold text-[#0F172A]">{bestZone.depthMeters || 45} m</div>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Actions */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            <button
              onClick={() => {
                onSelectZone(bestZone);
                onNavigateToTab('fishing_zones');
              }}
              className="py-1.5 px-2 rounded-md bg-slate-50 hover:bg-slate-100 text-[#0F172A] text-xs font-semibold border border-slate-200 transition-colors text-center cursor-pointer"
            >
              VIEW DETAILS
            </button>
            <button
              onClick={() => handleOpenRoutePlannerWithZone(bestZone)}
              className="py-1.5 px-2 rounded-md bg-[#1677FF] hover:bg-blue-600 text-white text-xs font-bold transition-colors text-center cursor-pointer shadow-2xs"
            >
              PLAN ROUTE
            </button>
            <button
              onClick={() => {
                onSelectZone(bestZone);
              }}
              className="py-1.5 px-2 rounded-md bg-slate-50 hover:bg-blue-50 text-[#0F172A] hover:text-[#1677FF] text-xs font-semibold border border-slate-200 transition-colors text-center cursor-pointer"
            >
              VIEW ON MAP
            </button>
            <button
              onClick={() => onNavigateToTab('fishing_zones')}
              className="py-1.5 px-2 rounded-md bg-slate-50 hover:bg-slate-100 text-[#0F172A] text-xs font-semibold border border-slate-200 transition-colors text-center cursor-pointer"
            >
              MORE PFZS →
            </button>
          </div>
        </div>

        {/* CARD 2: RECENT ALERTS */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider">
                  Recent Alerts
                </h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                {alerts.length} ACTIVE
              </span>
            </div>

            {/* Alerts List */}
            <div className="mt-3 space-y-2">
              {topAlerts.length > 0 ? (
                topAlerts.map((alt) => (
                  <div 
                    key={alt.id}
                    onClick={() => onNavigateToTab('alerts')}
                    className="p-2.5 rounded-lg bg-slate-50 hover:bg-amber-50/50 border border-slate-200/70 hover:border-amber-200 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${
                          alt.severity === 'high' || alt.severity === 'severe' ? 'bg-[#EF4444]' : 'bg-[#F59E0B]'
                        }`} />
                        <span className="text-xs font-bold text-[#0F172A] group-hover:text-amber-800 truncate">
                          {alt.title}
                        </span>
                      </div>
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase shrink-0 ${
                        alt.severity === 'high' || alt.severity === 'severe' 
                          ? 'bg-red-100 text-red-800' 
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {alt.severity}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#64748B] mt-1 line-clamp-1">
                      {alt.area || 'Coastal Maritime Sector'} • {alt.description}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-xs text-[#64748B] font-medium">
                  No active marine warnings in this sector.
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => onNavigateToTab('alerts')}
            className="w-full py-2 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-[#0F172A] hover:text-[#1677FF] border border-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>VIEW ALL ALERTS</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* CARD 3: MISSION SUMMARY */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                  <Activity className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider">
                  Mission Summary
                </h3>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                activeMission?.status === 'IN_TRANSIT' 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}>
                {activeMission?.status === 'IN_TRANSIT' ? 'LIVE TRACKING' : 'READY'}
              </span>
            </div>

            {/* Dynamic Content based on active mission */}
            {activeMission && (activeMission.status === 'IN_TRANSIT' || activeMission.status === 'PAUSED') ? (
              <div className="mt-3 space-y-3">
                <div>
                  <div className="text-xs font-extrabold text-[#0F172A]">
                    {activeMission.vesselType} ({activeMission.cruiseSpeedKnots} knots)
                  </div>
                  <div className="text-[11px] text-[#64748B]">
                    Route: {activeMission.departurePortName} ➔ {activeMission.destinationZoneName}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-[#64748B]">Progress</span>
                    <span className="text-emerald-600">{activeMission.progressPct.toFixed(0)}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div 
                      className="h-full bg-[#16A34A] rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.max(0, activeMission.progressPct))}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded bg-[#F5F8FC] border border-slate-200/60">
                    <span className="text-[10px] text-slate-400 font-semibold block">Fuel Burned</span>
                    <span className="font-bold text-[#0F172A]">{activeMission.fuelUsedLiters.toFixed(1)} L</span>
                  </div>
                  <div className="p-2 rounded bg-[#F5F8FC] border border-slate-200/60">
                    <span className="text-[10px] text-slate-400 font-semibold block">Distance Left</span>
                    <span className="font-bold text-[#0F172A]">{activeMission.distanceRemainingNm.toFixed(1)} NM</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <div className="text-xs font-bold text-[#0F172A]">No Active Mission</div>
                <p className="text-xs text-[#64748B] font-medium leading-snug">
                  Plan a voyage or start Mission Mode to monitor real-time vessel telemetry and weather encounters.
                </p>

                {/* Metric Placeholders */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded bg-[#F5F8FC] border border-slate-200/60">
                    <span className="text-[10px] text-slate-400 font-semibold block">Next PFZ Distance</span>
                    <span className="font-bold text-[#0F172A]">48 NM</span>
                  </div>
                  <div className="p-2 rounded bg-[#F5F8FC] border border-slate-200/60">
                    <span className="text-[10px] text-slate-400 font-semibold block">Est. Travel Time</span>
                    <span className="font-bold text-[#0F172A]">2h 45m</span>
                  </div>
                  <div className="p-2 rounded bg-[#F5F8FC] border border-slate-200/60">
                    <span className="text-[10px] text-slate-400 font-semibold block">Fuel Estimate</span>
                    <span className="font-bold text-[#0F172A]">42 Liters</span>
                  </div>
                  <div className="p-2 rounded bg-[#F5F8FC] border border-slate-200/60">
                    <span className="text-[10px] text-slate-400 font-semibold block">Safety Events</span>
                    <span className="font-bold text-[#0F172A]">0 Logged</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => handleOpenRoutePlannerWithZone(bestZone)}
            className="w-full py-2 px-3 rounded-lg bg-[#16A34A] hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
          >
            <span>{activeMission?.status === 'IN_TRANSIT' ? 'VIEW MISSION MODE' : 'START NEW MISSION'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* LEVEL 5: QUICK ACCESS (6 HORIZONTAL ACTION MODULES) */}
      {/* ========================================================================= */}
      <div className="space-y-2">
        <div className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider px-0.5">
          Quick Access
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            {
              id: 'map',
              title: 'Explore Map',
              sub: 'Layers & Data',
              icon: <MapIcon className="w-4 h-4 text-[#1677FF]" />,
              onClick: () => onNavigateToTab('explore_map')
            },
            {
              id: 'planner',
              title: 'Plan Voyage',
              sub: 'Route & Safety',
              icon: <Navigation className="w-4 h-4 text-[#00A6A6]" />,
              onClick: () => handleOpenRoutePlannerWithZone(bestZone)
            },
            {
              id: 'mission',
              title: 'Mission Mode',
              sub: 'Live Tracking',
              icon: <Activity className="w-4 h-4 text-[#16A34A]" />,
              onClick: () => handleOpenRoutePlannerWithZone(bestZone)
            },
            {
              id: 'whatif',
              title: 'What-If Simulator',
              sub: 'Test Scenarios',
              icon: <Sliders className="w-4 h-4 text-[#8B5CF6]" />,
              onClick: () => onNavigateToTab('what_if')
            },
            {
              id: 'chat',
              title: 'Ask ORCA',
              sub: 'AI Assistant',
              icon: <MessageSquare className="w-4 h-4 text-[#8B5CF6]" />,
              onClick: () => onNavigateToTab('chat_orca')
            },
            {
              id: 'alerts',
              title: 'View Alerts',
              sub: 'All Active Alerts',
              icon: <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />,
              onClick: () => onNavigateToTab('alerts')
            }
          ].map((act) => (
            <button
              key={act.id}
              onClick={act.onClick}
              className="p-3 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:shadow-xs text-left transition-all cursor-pointer group flex flex-col justify-between gap-1.5"
            >
              <div className="flex items-center justify-between">
                <div className="p-1 rounded bg-[#F5F8FC] group-hover:bg-blue-50 transition-colors">
                  {act.icon}
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-600 transition-colors" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#0F172A] group-hover:text-[#1677FF] transition-colors truncate">
                  {act.title}
                </div>
                <div className="text-[10px] text-[#64748B] font-medium truncate">
                  {act.sub}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* VESSEL ROUTE PLANNER MODAL (Revealed on-demand) */}
      {/* ========================================================================= */}
      {isRoutePlannerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-5xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-4 bg-[#F5F8FC] border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#1677FF] text-white flex items-center justify-center">
                  <Navigation className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-[#0F172A]">Vessel Route & Safety Planner</h3>
                  <p className="text-xs text-[#64748B]">Configure vessel specifications, target PFZ convergence, and initiate voyage</p>
                </div>
              </div>

              <button
                onClick={() => setIsRoutePlannerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar bg-[#F8FAFC]">
              <VesselRoutePlanner
                selectedLocation={selectedLocation}
                currentZone={selectedZone || bestZone}
                onSelectZone={(zone) => onSelectZone(zone)}
                alerts={alerts}
                weatherObs={weatherObs}
                marineObs={marineObs}
                onPlotRouteOnMap={(route) => {
                  setPlottedRoute(route);
                }}
                activePlottedRoute={plottedRoute}
                onNavigateToTab={(tab) => {
                  setIsRoutePlannerOpen(false);
                  onNavigateToTab(tab);
                }}
                onStartVoyage={(route, safetyVerdict, safetyBadgeTitle, safetyConsensusScore) => {
                  setIsRoutePlannerOpen(false);
                  if (onStartVoyage) {
                    onStartVoyage(route, safetyVerdict, safetyBadgeTitle, safetyConsensusScore);
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Location Intelligence Modal (Clicking on map) */}
      {clickedCoords && (
        <LocationIntelligenceModal
          isOpen={isLocationModalOpen}
          onClose={() => setIsLocationModalOpen(false)}
          lat={clickedCoords.lat}
          lng={clickedCoords.lng}
          zone={clickedCoords.zone}
          onAskOrca={(query) => {
            if (onAskOrca) onAskOrca(query);
            else onNavigateToTab('chat_orca');
          }}
          onCompareZone={() => {
            onNavigateToTab('compare_zones');
          }}
          onViewDetails={(zone) => {
            onSelectZone(zone);
            onNavigateToTab('fishing_zones');
          }}
        />
      )}
    </div>
  );
};
