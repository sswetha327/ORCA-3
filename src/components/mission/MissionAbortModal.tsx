import React from 'react';
import { VoyageMissionState } from '../../types/marine';
import { 
  AlertOctagon, 
  FileText, 
  RotateCcw, 
  Compass, 
  Clock, 
  Fuel, 
  ShieldAlert, 
  Anchor,
  X,
  ArrowLeft
} from 'lucide-react';

interface MissionAbortModalProps {
  isOpen: boolean;
  onClose: () => void;
  mission: VoyageMissionState;
  onViewReport: () => void;
  onReturnToRoutePlanner: () => void;
}

export const MissionAbortModal: React.FC<MissionAbortModalProps> = ({
  isOpen,
  onClose,
  mission,
  onViewReport,
  onReturnToRoutePlanner
}) => {
  if (!isOpen) return null;

  const totalMinutes = Math.floor(mission.elapsedSeconds / 60);
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const elapsedFormatted = hrs > 0 ? `${hrs} hr ${mins} min` : `${mins} min`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in select-none">
      <div 
        className="relative w-full max-w-lg bg-white border border-rose-200 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Banner */}
        <div className="px-5 py-5 bg-rose-50/70 border-b border-rose-100 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-rose-100 text-rose-700 border border-rose-200">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-[#0B1F3A] tracking-wider uppercase">
                  MISSION ABORTED
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300">
                  SAFE RETURN INITIATED
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5 font-medium">
                Voyage safely terminated by command. Vessel turning to departure harbor.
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

        {/* Content: Summary and metrics at abort */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          
          {/* Abort Reason / Status */}
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1">
            <div className="flex items-center gap-2 font-bold text-rose-800">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Operational Abort Protocol Executed</span>
            </div>
            <p className="text-[11px] text-slate-600 font-medium">
              {mission.abortReason || mission.safetyStatusReason || 'Mission discontinued by Captain. Position logged for safety audit.'}
            </p>
          </div>

          {/* Abort Coordinates & Progress */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500">ABORT POSITION</span>
              <div className="font-mono font-bold text-[#0B1F3A] mt-0.5">
                {mission.currentPosition.lat.toFixed(4)}°N, {mission.currentPosition.lng.toFixed(4)}°E
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-500">OFFSHORE DISTANCE</span>
              <div className="font-mono font-bold text-[#1677FF] mt-0.5">
                {mission.distanceTraveledNm.toFixed(1)} NM ({mission.progressPct.toFixed(0)}% to PFZ)
              </div>
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#1677FF]" />
                <span>ACTIVE TIME</span>
              </span>
              <div className="text-sm font-extrabold font-mono text-[#0B1F3A] mt-1">
                {elapsedFormatted}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Fuel className="w-3.5 h-3.5 text-amber-500" />
                <span>FUEL BURNED</span>
              </span>
              <div className="text-sm font-extrabold font-mono text-amber-700 mt-1">
                {(mission.fuelUsedLiters || 0).toFixed(1)} L
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Anchor className="w-3.5 h-3.5 text-slate-600" />
                <span>RETURN PORT</span>
              </span>
              <div className="text-xs font-bold text-[#0B1F3A] mt-1 truncate">
                {mission.departurePortName.split('/')[0].trim()}
              </div>
            </div>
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
            <span>Generate Incident Report</span>
          </button>

          <button
            onClick={() => {
              onClose();
              onReturnToRoutePlanner();
            }}
            className="w-full sm:w-auto px-5 py-2 rounded-xl bg-[#1677FF] hover:bg-[#1677FF]/90 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Route Planner</span>
          </button>
        </div>
      </div>
    </div>
  );
};
