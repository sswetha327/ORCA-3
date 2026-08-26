import React, { useState } from 'react';
import { 
  FishingZone, 
  MapLayerSettings, 
  LocationPoint,
  VoyageMissionState 
} from '../types/marine';
import { MarineMapCanvas } from '../components/map/MarineMapCanvas';
import { LocationIntelligenceModal } from '../components/map/LocationIntelligenceModal';
import { Play, Pause, AlertOctagon, Bot, Radio, Compass, Ship, Sparkles } from 'lucide-react';

interface ExploreMapPageProps {
  selectedLocation: LocationPoint;
  onSelectLocation: (loc: LocationPoint) => void;
  layers: MapLayerSettings;
  onToggleLayer: (layerKey: keyof MapLayerSettings) => void;
  selectedZone: FishingZone | null;
  onSelectZone: (zone: FishingZone | null) => void;
  onAskOrca: (query: string) => void;
  onNavigateToTab: (tabId: any) => void;
  plottedRoute?: any;
  onClearPlottedRoute?: () => void;
  activeMission?: VoyageMissionState | null;
  onPauseMission?: () => void;
  onResumeMission?: () => void;
  onAbortMission?: (reason?: string) => void;
}

export const ExploreMapPage: React.FC<ExploreMapPageProps> = ({
  selectedLocation,
  onSelectLocation,
  layers,
  onToggleLayer,
  selectedZone,
  onSelectZone,
  onAskOrca,
  onNavigateToTab,
  plottedRoute,
  onClearPlottedRoute,
  activeMission,
  onPauseMission,
  onResumeMission,
  onAbortMission
}) => {
  const [clickedCoords, setClickedCoords] = useState<{ lat: number; lng: number; zone?: FishingZone } | null>(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState<boolean>(false);
  const [flyToCoords, setFlyToCoords] = useState<[number, number] | undefined>(undefined);

  const handleMapClick = (lat: number, lng: number, zone?: FishingZone) => {
    setClickedCoords({ lat, lng, zone });
    setIsLocationModalOpen(true);
  };

  const handleFocusLocation = (lat: number, lng: number) => {
    setFlyToCoords([lat, lng]);
  };

  return (
    <div id="orca-explore-map-page" className="flex-1 flex flex-col h-[calc(100vh-4rem)] min-h-[550px] relative bg-[#F8FAFC]">
      {/* Fullscreen Map Canvas with Clean White-Themed Floating Controls */}
      <div className="flex-1 w-full h-full">
        <MarineMapCanvas
          selectedLocation={selectedLocation}
          onSelectLocation={onSelectLocation}
          layers={layers}
          onToggleLayer={onToggleLayer}
          selectedZone={selectedZone}
          onSelectZone={onSelectZone}
          onMapClickCoordinates={handleMapClick}
          plottedRoute={plottedRoute}
          onClearPlottedRoute={onClearPlottedRoute}
          activeMission={activeMission}
          flyToCoords={flyToCoords}
          flyToZoom={10}
        />
      </div>

      {/* Floating Mission Control Pill on Explore Map Page when mission is active */}
      {activeMission && (activeMission.status === 'IN_TRANSIT' || activeMission.status === 'PAUSED') && (
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-30 pointer-events-auto max-w-[95%]">
          <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-white/95 border border-[#E5EAF2] shadow-xl backdrop-blur-md flex-wrap justify-center text-[#0F172A]">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <span className="text-[#1677FF] font-extrabold flex items-center gap-1">
                <Ship className="w-3.5 h-3.5" />
                {activeMission.vesselType}
              </span>
              <span className="text-slate-400">➔</span>
              <span className="text-[#0F172A] font-bold truncate max-w-[120px]">{activeMission.destinationZoneName}</span>
              <span className="font-mono text-[11px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-bold">
                {activeMission.progressPct.toFixed(0)}%
              </span>
            </div>

            {/* Play/Pause control */}
            {activeMission.status === 'IN_TRANSIT' && onPauseMission && (
              <button
                type="button"
                onClick={onPauseMission}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>PAUSE</span>
              </button>
            )}

            {activeMission.status === 'PAUSED' && onResumeMission && (
              <button
                type="button"
                onClick={onResumeMission}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#16A34A] hover:bg-emerald-700 text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>RESUME</span>
              </button>
            )}

            {/* Abort button */}
            {onAbortMission && (
              <button
                type="button"
                onClick={() => onAbortMission('User triggered mission abort from map controls.')}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold transition-all cursor-pointer"
              >
                <AlertOctagon className="w-3.5 h-3.5" />
                <span>ABORT</span>
              </button>
            )}

            {/* Ask Orca from Map */}
            <button
              type="button"
              onClick={() => {
                const missionPrompt = `MISSION ADVISORY REQUEST: Currently simulated in active transit aboard ${activeMission.vesselType} at [${activeMission.currentPosition.lat.toFixed(4)}°N, ${activeMission.currentPosition.lng.toFixed(4)}°E] en route to destination PFZ ${activeMission.destinationZoneName}. Distance remaining is ${activeMission.distanceRemainingNm.toFixed(1)} NM, current speed is ${activeMission.currentSpeedKnots.toFixed(1)} kn, wave height is ${activeMission.currentWaveHeight.toFixed(1)}m, wind is ${activeMission.currentWindSpeed.toFixed(0)} km/h, and safety status is ${activeMission.safetyStatus}. What is your tactical navigational recommendation?`;
                onAskOrca(missionPrompt);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#8B5CF6] hover:bg-purple-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>ASK ORCA</span>
            </button>
          </div>
        </div>
      )}

      {/* Location Intelligence Modal */}
      {clickedCoords && (
        <LocationIntelligenceModal
          isOpen={isLocationModalOpen}
          onClose={() => setIsLocationModalOpen(false)}
          lat={clickedCoords.lat}
          lng={clickedCoords.lng}
          zone={clickedCoords.zone}
          onAskOrca={(q) => {
            onAskOrca(q);
            onNavigateToTab('chat_orca');
          }}
          onCompareZone={(zone) => {
            onNavigateToTab('compare_zones');
          }}
          onViewDetails={(zone) => {
            onSelectZone(zone);
            onNavigateToTab('fishing_zones');
          }}
          onFocusLocation={handleFocusLocation}
        />
      )}
    </div>
  );
};
