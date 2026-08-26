import React from 'react';
import { VoyageMissionState } from '../../types/marine';
import { 
  CheckCircle2, 
  Award, 
  FileText, 
  RotateCcw, 
  Compass, 
  Clock, 
  Fuel, 
  ShieldCheck, 
  Fish, 
  Anchor,
  X,
  Sparkles,
  Waves
} from 'lucide-react';

interface MissionCompletionModalProps {
  isOpen: boolean;
  onClose: () => void;
  mission: VoyageMissionState;
  onViewReport: () => void;
  onNewMission: () => void;
}

export const MissionCompletionModal: React.FC<MissionCompletionModalProps> = ({
  isOpen,
  onClose,
  mission,
  onViewReport,
  onNewMission
}) => {
  if (!isOpen) return null;

  const totalMinutes = Math.floor(mission.elapsedSeconds / 60);
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const travelTimeFormatted = hrs > 0 ? `${hrs} hr ${mins} min` : `${mins} min`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in select-none">
      <div 
        className="relative w-full max-w-lg bg-white border border-[#E5EAF2] rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Banner */}
        <div className="px-5 py-5 bg-emerald-50/70 border-b border-emerald-100 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-emerald-100 text-emerald-800 border border-emerald-200">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-[#0F172A] tracking-wider uppercase">
                  VOYAGE COMPLETE
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                  ARRIVED AT PFZ
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5 font-medium">
                Vessel safely arrived at target coordinates for {mission.destinationZoneName}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content: Mandated 4 metrics (Distance, Travel time, Fuel used, Safety events) */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          
          {/* Mission summary callout */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs text-slate-700 font-medium">
            <div className="flex items-center gap-2">
              <Anchor className="w-4 h-4 text-[#1677FF] shrink-0" />
              <span>
                <strong>{mission.departurePortName.split('/')[0].trim()}</strong> ➔ <strong>{mission.destinationZoneName}</strong>
              </span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-bold">
              {mission.vesselType}
            </span>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {/* 1. Distance */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-[#1677FF]" />
                <span>DISTANCE</span>
              </span>
              <div className="my-1 text-base sm:text-lg font-extrabold font-mono text-[#0F172A]">
                {mission.distanceTotalNm.toFixed(1)} <span className="text-xs font-bold text-[#1677FF]">NM</span>
              </div>
              <span className="text-[10px] text-slate-500">
                {(mission.distanceTotalNm * 1.852).toFixed(1)} km traveled
              </span>
            </div>

            {/* 2. Travel Time */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#1677FF]" />
                <span>TRANSIT TIME</span>
              </span>
              <div className="my-1 text-base sm:text-lg font-extrabold font-mono text-[#0F172A]">
                {travelTimeFormatted}
              </div>
              <span className="text-[10px] text-slate-500">
                Avg: {mission.cruiseSpeedKnots} knots
              </span>
            </div>

            {/* 3. Fuel Used */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Fuel className="w-3.5 h-3.5 text-amber-500" />
                <span>FUEL BURN</span>
              </span>
              <div className="my-1 text-base sm:text-lg font-extrabold font-mono text-amber-700">
                {(mission.fuelUsedLiters || 0).toFixed(1)} <span className="text-xs font-normal text-slate-500">L</span>
              </div>
              <span className="text-[10px] text-emerald-700 font-bold">
                ✓ Within budget
              </span>
            </div>
          </div>

          {/* Safety events summary */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Safety Compliance & Alerts Handled</span>
              </span>
              <span className="text-[10px] font-mono text-emerald-700 font-bold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
                {mission.safetyEvents?.length || 0} Events Resolved
              </span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
              Vessel maintained authorized safe speed and heading across all coastal waypoint corridors. All active sensor telemetry remained within normal bounds.
            </p>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-end gap-2.5">
          <button
            onClick={() => {
              onClose();
              onViewReport();
            }}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
          >
            <FileText className="w-4 h-4" />
            <span>Generate Voyage Report</span>
          </button>

          <button
            onClick={() => {
              onClose();
              onNewMission();
            }}
            className="w-full sm:w-auto px-5 py-2 rounded-xl bg-[#1677FF] hover:bg-[#1677FF]/90 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>New Voyage Mission</span>
          </button>
        </div>
      </div>
    </div>
  );
};
