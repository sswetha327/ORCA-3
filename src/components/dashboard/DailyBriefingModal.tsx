import React, { useState } from 'react';
import { FishingZone, LocationPoint } from '../../types/marine';
import { 
  POTENTIAL_FISHING_ZONES, 
  COASTAL_LOCATIONS, 
  getFishingZonesForLocation, 
  getMarineConditions, 
  getWeatherObservation 
} from '../../data/marineData';
import { 
  X, 
  Sparkles, 
  Anchor, 
  Volume2, 
  VolumeX, 
  Clock, 
  ShieldCheck, 
  Fish, 
  Wind, 
  Thermometer, 
  FileText,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface DailyBriefingModalProps {
  isOpen: boolean;
  onClose: () => void;
  location?: LocationPoint;
  onSelectZone?: (zone: FishingZone) => void;
  onViewZone?: (zone: FishingZone) => void;
  onAskOrca?: () => void;
}

export const DailyBriefingModal: React.FC<DailyBriefingModalProps> = ({
  isOpen,
  onClose,
  location,
  onSelectZone,
  onViewZone,
  onAskOrca
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  if (!isOpen) return null;

  const activeLocation = location || COASTAL_LOCATIONS[0];
  const handleZoneSelect = (z: FishingZone) => {
    if (onSelectZone) onSelectZone(z);
    else if (onViewZone) onViewZone(z);
  };

  const locZones = getFishingZonesForLocation(activeLocation.id || activeLocation.name);
  const relevantZones = locZones.length > 0 ? locZones : POTENTIAL_FISHING_ZONES;
  const topZones = relevantZones.filter((z) => z.suitabilityScore >= 75);
  const zonesToDisplay = topZones.length > 0 ? topZones : relevantZones.slice(0, 3);

  const locMarine = getMarineConditions(activeLocation.id || activeLocation.name);
  const locWeather = getWeatherObservation(activeLocation.id || activeLocation.name);
  const locSector = activeLocation.name.split(',')[0].trim();

  const toggleVoiceSim = () => {
    setIsPlayingAudio(!isPlayingAudio);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        id="orca-daily-briefing-modal"
        className="relative w-full max-w-2xl rounded-2xl bg-white border border-[#E5EAF2] shadow-2xl overflow-hidden p-6 text-[#0F172A] max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-[#1677FF] border border-blue-100">
              <Anchor className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#1677FF] font-bold">
                ORCA Marine Operations Center • SIH 2026
              </span>
              <h2 className="text-xl font-black text-[#0F172A]">Daily ORCA Intelligence Briefing</h2>
              <p className="text-xs text-slate-500 font-medium">Station: <span className="text-[#1677FF] font-bold">{activeLocation?.name || 'Chennai Offshore'}</span> • 24 Aug 2026</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Audio Briefing Simulator Banner */}
        <div className="my-5 p-4 rounded-xl bg-blue-50/60 border border-blue-100 flex items-center justify-between">
          <div className="space-y-1">
            <div className="text-sm font-bold text-[#1677FF] flex items-center gap-2">
              <span>"Good morning, Captain."</span>
              <span className="text-xs font-normal text-slate-500">• Automated AI Voice Briefing</span>
            </div>
            <p className="text-xs text-slate-700 font-medium">
              {zonesToDisplay.length} promising fishing grounds detected today off {locSector} with wave height {locWeather.waveHeight.value} m and wind {locWeather.windSpeed.value} km/h.
            </p>
          </div>

          <button
            onClick={toggleVoiceSim}
            className={`p-3 rounded-xl border transition-all cursor-pointer ${
              isPlayingAudio 
                ? 'bg-[#1677FF] text-white border-blue-600 shadow-md shadow-blue-500/20 animate-pulse' 
                : 'bg-white text-slate-600 border-slate-200 hover:text-[#1677FF] hover:border-blue-200 shadow-2xs'
            }`}
            title={isPlayingAudio ? 'Mute AI Voice' : 'Listen to Audio Briefing'}
          >
            {isPlayingAudio ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>

        {/* Executive Summary Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Safety Clearance</span>
            </div>
            <div className="text-sm font-extrabold text-[#0F172A]">{locWeather.waveHeight.value < 1.3 ? 'Conditions Favorable' : 'Monitor Conditions'}</div>
            <div className="text-[10px] text-slate-500 font-medium">Valid until 11:30 AM</div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-[#1677FF] font-bold">
              <Fish className="w-4 h-4" />
              <span>High Potential PFZ</span>
            </div>
            <div className="text-sm font-extrabold text-[#0F172A]">{zonesToDisplay.length} Zones Active</div>
            <div className="text-[10px] text-slate-500 font-medium truncate">{zonesToDisplay.slice(0, 2).map((z) => `${z.name.split('—')[0].trim()} (${z.suitabilityScore}%)`).join(', ')}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-amber-700 font-bold">
              <Clock className="w-4 h-4" />
              <span>Curfew Window</span>
            </div>
            <div className="text-sm font-extrabold text-[#0F172A]">Return by 13:00 hrs</div>
            <div className="text-[10px] text-slate-500 font-medium">Afternoon thermal sea breeze</div>
          </div>
        </div>

        {/* Promising Zones List */}
        <div className="space-y-2.5 mb-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Today's Recommended Fishing Grounds</h3>
          
          {zonesToDisplay.map((z) => (
            <div
              key={z.id}
              onClick={() => {
                handleZoneSelect(z);
                onClose();
              }}
              className="p-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-300 transition-all cursor-pointer flex items-center justify-between shadow-2xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-xs text-[#0F172A]">{z.name}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {z.suitabilityScore}% Match
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 font-medium">
                  Target: <span className="text-[#1677FF] font-bold">{z.targetSpecies.join(', ')}</span> • Est. {z.distanceFromChennaiKm || 25} km offshore
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-bold text-[#1677FF] hover:underline">Select & Map →</span>
              </div>
            </div>
          ))}
        </div>

        {/* Data Status Disclaimer */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-center gap-2 mb-5 font-medium">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
          <span>Data Status: <strong>{activeLocation.inDemoCoverage ? 'Demonstration Dataset' : 'Prototype Simulation'}</strong> • ISRO SIH26176 Prototype Engine</span>
        </div>

        {/* Modal Actions */}
        <div className="flex justify-end gap-2.5">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[#1677FF] hover:bg-[#1677FF]/90 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
          >
            Acknowledge & Enter Command Center
          </button>
        </div>
      </div>
    </div>
  );
};
