import React from 'react';
import { PlottedVesselRoute } from '../../types/marine';
import { 
  Ship, 
  MapPin, 
  Navigation, 
  Compass, 
  Clock, 
  Fuel, 
  ShieldCheck, 
  ShieldAlert, 
  AlertOctagon, 
  CheckCircle2, 
  X, 
  Play, 
  AlertTriangle,
  Radio,
  Sparkles
} from 'lucide-react';

interface MissionConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmStart: () => void;
  route: PlottedVesselRoute;
  activeLocationName: string;
  safetyVerdict: 'GO' | 'GO_WITH_CAUTION' | 'DO_NOT_DEPART';
  safetyBadgeTitle: string;
  safetyConsensusScore: number;
}

export const MissionConfirmationModal: React.FC<MissionConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirmStart,
  route,
  activeLocationName,
  safetyVerdict,
  safetyBadgeTitle,
  safetyConsensusScore
}) => {
  if (!isOpen) return null;

  const depPort = route.departurePort.name.split('/')[0].trim();
  const dstZone = route.destinationZone.name;
  const dstCode = route.destinationZone.code;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in select-none">
      <div 
        className="relative w-full max-w-xl bg-white border border-[#E5EAF2] rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100 text-[#1677FF]">
              <Ship className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-[#0F172A] tracking-wide uppercase">
                  CONFIRM VOYAGE MISSION
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#1677FF] border border-blue-200">
                  SIMULATION MODE
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Review operational parameters before engaging vessel guidance telemetry
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Cancel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body: The 8 Mandated Fields */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          
          {/* Active Location & Departure Port */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* 1. ACTIVE LOCATION */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#1677FF]" />
                <span>ACTIVE LOCATION</span>
              </span>
              <div className="text-sm font-extrabold text-[#0F172A] mt-1.5 truncate" title={activeLocationName}>
                {activeLocationName}
              </div>
              <span className="text-[10px] font-mono text-[#1677FF] font-semibold mt-0.5">
                {route.departurePort.lat.toFixed(4)}°N, {route.departurePort.lng.toFixed(4)}°E
              </span>
            </div>

            {/* 2. DEPARTURE PORT */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Ship className="w-3.5 h-3.5 text-[#1677FF]" />
                <span>DEPARTURE PORT</span>
              </span>
              <div className="text-sm font-extrabold text-[#0F172A] mt-1.5 truncate" title={depPort}>
                {depPort}
              </div>
              <span className="text-[10px] text-slate-500 font-medium mt-0.5">
                Planned Dep: <strong className="text-[#0F172A] font-mono">{route.departureTime}</strong>
              </span>
            </div>
          </div>

          {/* 3. DESTINATION PFZ */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <span className="flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-[#1677FF]" />
                <span>DESTINATION PFZ</span>
              </span>
              <span className="text-emerald-700 font-mono font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Suitability: {route.destinationZone.suitabilityScore}% ({route.destinationZone.tier})
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 mt-0.5">
              <div className="text-sm font-extrabold text-[#0F172A]">
                {dstZone} <span className="text-xs text-slate-500 font-normal">({dstCode})</span>
              </div>
            </div>
            <div className="text-[11px] text-slate-600 font-medium">
              Target Species: <span className="text-[#0F172A] font-bold">{route.destinationZone.targetSpecies?.join(', ')}</span>
            </div>
          </div>

          {/* 4. VESSEL & 5. DISTANCE & 6. ETA & 7. FUEL (4-Grid) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* 4. VESSEL */}
            <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">VESSEL</span>
              <div className="text-xs font-extrabold text-[#0F172A] mt-1 truncate">
                {route.vesselType}
              </div>
              <div className="text-[10px] font-mono text-[#1677FF] font-bold mt-0.5">
                {route.cruiseSpeedKnots} kn Cruising
              </div>
            </div>

            {/* 5. DISTANCE */}
            <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">DISTANCE</span>
              <div className="text-sm font-extrabold font-mono text-[#0F172A] mt-1">
                {route.distanceNm} <span className="text-[10px] font-bold text-[#1677FF]">NM</span>
              </div>
              <div className="text-[10px] font-mono text-slate-500 font-medium mt-0.5">
                {route.distanceKm} km • {route.bearingDeg}°
              </div>
            </div>

            {/* 6. ETA */}
            <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">ETA</span>
              <div className="text-sm font-extrabold font-mono text-teal-700 mt-1">
                {route.arrivalEta}
              </div>
              <div className="text-[10px] font-mono text-slate-500 font-medium mt-0.5">
                ⏱️ {route.estimatedTransitTimeFormatted}
              </div>
            </div>

            {/* 7. FUEL */}
            <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">FUEL</span>
              <div className="text-sm font-extrabold font-mono text-amber-700 mt-1">
                {route.fuelConsumptionLiters} <span className="text-[10px] font-medium text-slate-500">L</span>
              </div>
              <div className="text-[10px] font-mono text-slate-500 font-medium mt-0.5">
                +{route.fuelSafetyReserveLiters}L Reserve
              </div>
            </div>
          </div>

          {/* 8. CURRENT SAFETY DECISION */}
          <div className={`p-4 rounded-xl border flex flex-col gap-2 ${
            safetyVerdict === 'GO' ? 'bg-emerald-50 border-emerald-200 text-emerald-900' :
            safetyVerdict === 'GO_WITH_CAUTION' ? 'bg-amber-50 border-amber-200 text-amber-900' :
            'bg-rose-50 border-rose-200 text-rose-900'
          }`}>
            <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider">
              <span className="flex items-center gap-1.5 text-slate-700">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>CURRENT SAFETY DECISION</span>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[#0F172A] font-mono font-bold">
                Consensus: {safetyConsensusScore}%
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {safetyVerdict === 'GO' && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
              {safetyVerdict === 'GO_WITH_CAUTION' && <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />}
              {safetyVerdict === 'DO_NOT_DEPART' && <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0 animate-pulse" />}
              
              <div>
                <div className={`text-sm font-black uppercase tracking-wide ${
                  safetyVerdict === 'GO' ? 'text-emerald-800' :
                  safetyVerdict === 'GO_WITH_CAUTION' ? 'text-amber-800' :
                  'text-rose-800'
                }`}>
                  {safetyBadgeTitle}
                </div>
                <div className="text-xs text-slate-600 font-medium mt-0.5">
                  {route.weatherRisk.summary}
                </div>
              </div>
            </div>

            {safetyVerdict === 'DO_NOT_DEPART' && (
              <div className="mt-1 p-2.5 rounded-lg bg-rose-100/70 border border-rose-300 text-[11px] text-rose-900 flex items-center gap-2 font-medium">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>Voyage decision engine flags elevated environmental risks for this vessel class. Proceeding in simulation mode.</span>
              </div>
            )}
          </div>

          {/* Simulation disclaimer */}
          <div className="text-[10px] text-slate-400 font-medium flex items-center justify-between pt-1">
            <span>Demonstration Dataset & Physics-Calibrated Simulation</span>
            <span className="font-mono font-semibold">SIH26176 Engine</span>
          </div>

        </div>

        {/* Modal Actions */}
        <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            id="cancel-voyage-modal-btn"
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold text-xs transition-colors cursor-pointer shadow-2xs"
          >
            Cancel
          </button>

          <button
            id="confirm-start-mission-btn"
            type="button"
            onClick={onConfirmStart}
            className="flex items-center justify-center gap-2 px-6 py-2 rounded-xl font-bold text-xs bg-[#1677FF] hover:bg-[#1677FF]/90 text-white shadow-xs hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>START MISSION</span>
          </button>
        </div>
      </div>
    </div>
  );
};
