import React, { useState } from 'react';
import { VoyageMissionState } from '../../types/marine';
import { 
  Ship, 
  MapPin, 
  Navigation, 
  Compass, 
  Gauge, 
  Fuel, 
  Clock, 
  Waves, 
  Wind, 
  ShieldCheck, 
  ShieldAlert, 
  AlertOctagon, 
  Pause, 
  Play, 
  Square, 
  Bot, 
  Radio, 
  Sparkles, 
  ChevronRight, 
  AlertTriangle,
  Layers,
  CloudRain,
  Flame,
  CheckCircle2,
  Sliders
} from 'lucide-react';

interface MissionModePanelProps {
  mission: VoyageMissionState;
  onPause: () => void;
  onResume: () => void;
  onAbort: () => void;
  onAskOrca: () => void;
  onSpeedMultiplierChange: (multiplier: number) => void;
  onToggleSimulatedWeatherEvent: () => void;
  className?: string;
}

export const MissionModePanel: React.FC<MissionModePanelProps> = ({
  mission,
  onPause,
  onResume,
  onAbort,
  onAskOrca,
  onSpeedMultiplierChange,
  onToggleSimulatedWeatherEvent,
  className = ''
}) => {
  const [showLogDetails, setShowLogDetails] = useState<boolean>(false);

  const isPaused = mission.status === 'PAUSED';
  const isCompleted = mission.status === 'COMPLETED';
  const isAborted = mission.status === 'ABORTED';

  // Safety Status Theme
  const safetyStatusConfig = {
    'GO': {
      label: 'GO — SAFE TRANSIT',
      border: 'border-emerald-500/60',
      bg: 'bg-emerald-950/30',
      text: 'text-emerald-300',
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50',
      icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />
    },
    'CAUTION': {
      label: 'CAUTION — ADVISORY THRESHOLD',
      border: 'border-amber-500/60',
      bg: 'bg-amber-950/30',
      text: 'text-amber-300',
      badge: 'bg-amber-500/20 text-amber-300 border-amber-500/50',
      icon: <ShieldAlert className="w-5 h-5 text-amber-400" />
    },
    'RETURN / ABORT': {
      label: 'RETURN / ABORT — HAZARDOUS SEA',
      border: 'border-rose-500/70',
      bg: 'bg-rose-950/40',
      text: 'text-rose-300',
      badge: 'bg-rose-500/20 text-rose-300 border-rose-500/50',
      icon: <AlertOctagon className="w-5 h-5 text-rose-400 animate-pulse" />
    }
  }[mission.safetyStatus] || {
    label: 'GO',
    border: 'border-emerald-500/60',
    bg: 'bg-emerald-950/30',
    text: 'text-emerald-300',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50',
    icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />
  };

  return (
    <div 
      id="orca-active-mission-mode-panel"
      className={`rounded-2xl bg-[#111A2B] border-2 ${safetyStatusConfig.border} shadow-2xl overflow-hidden transition-all duration-300 ${className}`}
    >
      {/* Top Mission Header & Primary Status */}
      <div className="px-4 py-3.5 bg-[#142036] border-b border-[#243350] flex flex-col md:flex-row md:items-center justify-between gap-3 select-none">
        
        {/* Left: Active Voyage Title & Simulation Mode Tag */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative p-2.5 rounded-xl bg-[#1A2438] border border-[#243350] text-[#14B8A6] shrink-0">
            <Ship className="w-6 h-6 animate-pulse" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isPaused ? 'bg-amber-400' : 'bg-emerald-400'
              }`}></span>
              <span className={`relative inline-flex rounded-full h-3 w-3 ${
                isPaused ? 'bg-amber-500' : 'bg-emerald-500'
              }`}></span>
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-black text-[#F8FAFC] tracking-wider uppercase flex items-center gap-2">
                <span>ACTIVE VOYAGE</span>
                <span className="text-[#14B8A6]">#{mission.id.slice(-4).toUpperCase()}</span>
              </h2>
              
              {/* Prominent Required Label: SIMULATION MODE */}
              <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-cyan-950/90 text-cyan-300 border border-cyan-400/60 tracking-wider shadow-sm">
                SIMULATION MODE
              </span>

              {/* Status pill */}
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border font-mono ${
                isPaused 
                  ? 'bg-amber-950 text-amber-300 border-amber-500/50' 
                  : 'bg-emerald-950 text-emerald-300 border-emerald-500/50'
              }`}>
                {isPaused ? '⏸️ PAUSED' : '🟢 IN TRANSIT'}
              </span>
            </div>

            <p className="text-xs text-[#94A3B8] truncate mt-0.5">
              <span className="text-[#F8FAFC] font-semibold">{mission.departurePortName}</span> ➔ <span className="text-[#5EEAD4] font-semibold">{mission.destinationZoneName}</span> ({mission.vesselType})
            </p>
          </div>
        </div>

        {/* Right: Simulation Speed & Quick Action Controls */}
        <div className="flex items-center gap-2 flex-wrap self-start md:self-center">
          {/* Speed multiplier selector */}
          <div className="flex items-center gap-1 bg-[#0B1220] p-1 rounded-xl border border-[#243350] text-[11px] font-mono">
            <span className="text-[10px] text-[#64748B] px-1 font-sans uppercase font-bold">Warp:</span>
            {[1, 2, 5, 10].map((mult) => (
              <button
                key={mult}
                type="button"
                onClick={() => onSpeedMultiplierChange(mult)}
                className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  mission.simulationSpeedMultiplier === mult
                    ? 'bg-[#14B8A6] text-[#0B1220]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1A2438]'
                }`}
                title={`${mult}x simulation speed`}
              >
                {mult}x
              </button>
            ))}
          </div>

          {/* Simulate Weather/Swell Event Toggle (Demonstrating GO -> CAUTION -> RETURN / ABORT) */}
          <button
            type="button"
            onClick={onToggleSimulatedWeatherEvent}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              mission.isWeatherEventSimulated
                ? 'bg-rose-950/80 border-rose-500/80 text-rose-300 shadow-md shadow-rose-950/50'
                : 'bg-[#1A2438] hover:bg-[#243350] border-[#243350] text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
            title="Simulate rough wave/wind swell event to test dynamic safety decision response"
          >
            <Waves className={`w-3.5 h-3.5 ${mission.isWeatherEventSimulated ? 'text-rose-400' : 'text-cyan-400'}`} />
            <span>{mission.isWeatherEventSimulated ? 'Storm Event Active' : 'Simulate Swell Event'}</span>
          </button>
        </div>
      </div>

      {/* Progress Bar with Moving Vessel Indicator */}
      <div className="px-4 md:px-6 pt-4 pb-2 bg-[#0B1220]/50 border-b border-[#243350]">
        <div className="flex items-center justify-between text-xs font-mono font-bold mb-1.5">
          <span className="text-[#94A3B8] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>{mission.departurePortName.split('/')[0].trim()}</span>
          </span>
          
          <span className="text-[#5EEAD4] flex items-center gap-1">
            <span>{mission.progressPct.toFixed(1)}% Completed</span>
            <span className="text-[#94A3B8] font-normal">({mission.distanceTraveledNm.toFixed(1)} / {mission.distanceTotalNm} NM)</span>
          </span>

          <span className="text-[#14B8A6] flex items-center gap-1.5">
            <span>{mission.destinationZoneName}</span>
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
          </span>
        </div>

        {/* Bar */}
        <div className="relative w-full h-3 rounded-full bg-[#1A2438] border border-[#243350] overflow-visible">
          <div 
            className="h-full rounded-full bg-gradient-to-r from-teal-500 via-cyan-400 to-[#5EEAD4] transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, mission.progressPct))}%` }}
          />

          {/* Floating Vessel Icon Indicator at Progress Marker */}
          <div 
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex items-center justify-center w-7 h-7 rounded-full bg-[#0B1220] border-2 border-cyan-400 text-cyan-300 shadow-xl transition-all duration-300 z-10"
            style={{ left: `${Math.min(99, Math.max(1, mission.progressPct))}%` }}
            title={`Vessel position: ${mission.progressPct.toFixed(0)}% along route`}
          >
            <Ship className="w-4 h-4" />
          </div>
        </div>

        <div className="flex items-center justify-between text-[10px] text-[#64748B] font-mono mt-1.5">
          <span>0.0 NM (Origin)</span>
          <span>Waypoints: 25% • 50% • 75% Active</span>
          <span>{mission.distanceTotalNm} NM (Target Core)</span>
        </div>
      </div>

      {/* Main Grid: Telemetry Fields Required by Step 2 */}
      <div className="p-4 md:p-5 flex flex-col gap-4">
        
        {/* Row 1: 4 Key Navigation Parameters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          
          {/* 1. Current simulated position */}
          <div className="p-3 rounded-xl bg-[#0B1220]/80 border border-[#243350] flex flex-col justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#14B8A6]" />
              <span>SIMULATED POSITION</span>
            </span>
            <div className="my-1">
              <div className="text-xs sm:text-sm font-mono font-bold text-[#F8FAFC]">
                {mission.currentPosition.lat.toFixed(4)}°N
              </div>
              <div className="text-xs sm:text-sm font-mono font-bold text-[#F8FAFC]">
                {mission.currentPosition.lng.toFixed(4)}°E
              </div>
            </div>
            <div className="text-[10px] text-cyan-400 font-mono">
              {mission.currentPosition.offshoreDistanceNm.toFixed(1)} NM Offshore
            </div>
          </div>

          {/* 2. Destination PFZ & 3. Route */}
          <div className="p-3 rounded-xl bg-[#0B1220]/80 border border-[#243350] flex flex-col justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1">
              <Navigation className="w-3.5 h-3.5 text-cyan-400" />
              <span>DESTINATION & ROUTE</span>
            </span>
            <div className="my-1">
              <div className="text-xs font-bold text-[#5EEAD4] truncate" title={mission.destinationZoneName}>
                {mission.destinationZoneName}
              </div>
              <div className="text-[10px] text-[#94A3B8] truncate mt-0.5">
                Transect: {mission.headingDeg}° {mission.compassHeading}
              </div>
            </div>
            <div className="text-[10px] text-emerald-400 font-bold">
              {mission.destinationZoneCode}
            </div>
          </div>

          {/* 4. Distance Remaining */}
          <div className="p-3 rounded-xl bg-[#0B1220]/80 border border-[#243350] flex flex-col justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>DISTANCE REMAINING</span>
            </span>
            <div className="my-1">
              <div className="text-lg font-black font-mono text-[#F8FAFC]">
                {mission.distanceRemainingNm.toFixed(1)} <span className="text-xs font-normal text-[#14B8A6]">NM</span>
              </div>
              <div className="text-[10px] font-mono text-[#94A3B8]">
                {(mission.distanceRemainingNm * 1.852).toFixed(1)} km to PFZ
              </div>
            </div>
            <div className="text-[10px] text-[#94A3B8]">
              Traveled: {mission.distanceTraveledNm.toFixed(1)} NM
            </div>
          </div>

          {/* 5. ETA */}
          <div className="p-3 rounded-xl bg-[#0B1220]/80 border border-[#243350] flex flex-col justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>ARRIVAL ETA</span>
            </span>
            <div className="my-1">
              <div className="text-lg font-black font-mono text-[#5EEAD4]">
                {mission.currentEta}
              </div>
              <div className="text-[10px] font-mono text-[#94A3B8]">
                Elapsed: {Math.floor(mission.elapsedSeconds / 60)} min
              </div>
            </div>
            <div className="text-[10px] text-emerald-400">
              Started: {mission.startTimeFormatted}
            </div>
          </div>

        </div>

        {/* Row 2: Vessel & Environment Parameters (Fuel, Speed, Heading, Waves, Wind, Marine Risk) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          
          {/* 6. Fuel Remaining & Burned */}
          <div className="p-3 rounded-xl bg-[#0B1220]/80 border border-[#243350] flex flex-col justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1">
              <Fuel className="w-3.5 h-3.5 text-amber-400" />
              <span>FUEL REMAINING</span>
            </span>
            <div className="my-1">
              <div className="text-base font-black font-mono text-amber-300">
                {mission.fuelRemainingLiters.toFixed(1)} <span className="text-[10px] font-normal text-[#94A3B8]">L</span>
              </div>
              <div className="text-[10px] font-mono text-[#94A3B8]">
                Burned: {mission.fuelUsedLiters.toFixed(1)} L
              </div>
            </div>
            <div className="text-[9px] text-[#94A3B8]">
              Reserve: {mission.fuelSafetyReserveLiters} L
            </div>
          </div>

          {/* 7. Vessel Speed */}
          <div className="p-3 rounded-xl bg-[#0B1220]/80 border border-[#243350] flex flex-col justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1">
              <Gauge className="w-3.5 h-3.5 text-[#14B8A6]" />
              <span>VESSEL SPEED</span>
            </span>
            <div className="my-1">
              <div className="text-base font-black font-mono text-[#F8FAFC]">
                {mission.currentSpeedKnots.toFixed(1)} <span className="text-[10px] font-normal text-[#14B8A6]">kn</span>
              </div>
              <div className="text-[10px] text-[#94A3B8]">
                {mission.vesselType}
              </div>
            </div>
            <div className="text-[9px] text-[#14B8A6]">
              Cruise Nominal
            </div>
          </div>

          {/* 8. Heading */}
          <div className="p-3 rounded-xl bg-[#0B1220]/80 border border-[#243350] flex flex-col justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-purple-400" />
              <span>HEADING</span>
            </span>
            <div className="my-1">
              <div className="text-base font-black font-mono text-[#F8FAFC]">
                {mission.headingDeg}° <span className="text-xs text-purple-300 font-bold">{mission.compassHeading}</span>
              </div>
              <div className="text-[10px] text-[#94A3B8]">
                Nautical Course
              </div>
            </div>
            <div className="text-[9px] text-purple-300">
              Direct Geodetic
            </div>
          </div>

          {/* 9. Wave Height */}
          <div className="p-3 rounded-xl bg-[#0B1220]/80 border border-[#243350] flex flex-col justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1">
              <Waves className="w-3.5 h-3.5 text-cyan-400" />
              <span>WAVE HEIGHT</span>
            </span>
            <div className="my-1">
              <div className={`text-base font-black font-mono ${
                mission.currentWaveHeight > 1.8 ? 'text-rose-400' :
                mission.currentWaveHeight > 1.2 ? 'text-amber-400' : 'text-cyan-300'
              }`}>
                {mission.currentWaveHeight.toFixed(1)} <span className="text-[10px] font-normal text-[#94A3B8]">m</span>
              </div>
              <div className="text-[10px] text-[#94A3B8]">
                {mission.currentWaveHeight < 1.0 ? 'Calm Swell' : mission.currentWaveHeight < 1.8 ? 'Moderate Sea' : 'Rough Sea'}
              </div>
            </div>
            <div className="text-[9px] text-[#94A3B8]">
              Live In-Situ Swell
            </div>
          </div>

          {/* 10. Wind Speed */}
          <div className="p-3 rounded-xl bg-[#0B1220]/80 border border-[#243350] flex flex-col justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1">
              <Wind className="w-3.5 h-3.5 text-teal-400" />
              <span>WIND SPEED</span>
            </span>
            <div className="my-1">
              <div className={`text-base font-black font-mono ${
                mission.currentWindSpeed > 35 ? 'text-rose-400' :
                mission.currentWindSpeed > 24 ? 'text-amber-400' : 'text-[#F8FAFC]'
              }`}>
                {mission.currentWindSpeed.toFixed(0)} <span className="text-[10px] font-normal text-[#94A3B8]">km/h</span>
              </div>
              <div className="text-[10px] text-[#94A3B8]">
                {mission.currentWindSpeed < 18 ? 'Light Breeze' : mission.currentWindSpeed < 32 ? 'Moderate' : 'Squally'}
              </div>
            </div>
            <div className="text-[9px] text-[#94A3B8]">
              Surface Vector
            </div>
          </div>

          {/* 11. Marine Risk */}
          <div className={`p-3 rounded-xl border flex flex-col justify-between ${
            mission.weatherRiskLevel === 'HIGH' ? 'bg-rose-950/30 border-rose-500/50' :
            mission.weatherRiskLevel === 'CAUTION' ? 'bg-amber-950/30 border-amber-500/50' :
            'bg-emerald-950/30 border-emerald-500/50'
          }`}>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1">
              <AlertTriangle className={`w-3.5 h-3.5 ${
                mission.weatherRiskLevel === 'HIGH' ? 'text-rose-400' :
                mission.weatherRiskLevel === 'CAUTION' ? 'text-amber-400' : 'text-emerald-400'
              }`} />
              <span>MARINE RISK</span>
            </span>
            <div className="my-1">
              <div className={`text-base font-black tracking-wide ${
                mission.weatherRiskLevel === 'HIGH' ? 'text-rose-400' :
                mission.weatherRiskLevel === 'CAUTION' ? 'text-amber-400' : 'text-emerald-400'
              }`}>
                {mission.weatherRiskLevel}
              </div>
              <div className="text-[10px] text-[#94A3B8] truncate">
                {mission.weatherRiskSummary}
              </div>
            </div>
            <div className="text-[9px] text-[#94A3B8]">
              Continuous Telemetry
            </div>
          </div>

        </div>

        {/* 12. Safety Status Banner (Reusing the Safety-Aware Voyage Decision System) */}
        <div className={`p-3.5 sm:p-4 rounded-xl border ${safetyStatusConfig.border} ${safetyStatusConfig.bg} flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#0B1220]/80 border border-[#243350] shrink-0">
              {safetyStatusConfig.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#94A3B8]">
                  VOYAGE DECISION SYSTEM STATUS
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.2 rounded-full border ${safetyStatusConfig.badge}`}>
                  {mission.safetyStatus}
                </span>
              </div>
              <div className={`text-sm font-bold ${safetyStatusConfig.text} mt-0.5`}>
                {safetyStatusConfig.label}
              </div>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                {mission.safetyStatusReason}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-mono text-[#94A3B8] bg-[#0B1220]/80 px-2.5 py-1 rounded-lg border border-[#243350]">
              Confidence: {mission.consensusScore}%
            </span>
          </div>
        </div>

        {/* Mission Controls Row: [PAUSE] / [RESUME] / [ABORT MISSION] / [ASK ORCA] */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#243350]">
          
          {/* Left: Log expander toggle */}
          <button
            type="button"
            onClick={() => setShowLogDetails(!showLogDetails)}
            className="text-xs font-semibold text-[#94A3B8] hover:text-[#5EEAD4] flex items-center gap-1.5 transition-colors cursor-pointer select-none"
          >
            <Radio className="w-3.5 h-3.5 text-[#14B8A6]" />
            <span>{showLogDetails ? 'Hide Mission Telemetry Log' : `View Mission Telemetry Log (${mission.safetyEvents.length} Events)`}</span>
          </button>

          {/* Right: The 4 Action Buttons */}
          <div className="flex items-center gap-2.5 flex-wrap">
            
            {/* [ASK ORCA] Button */}
            <button
              id="mission-ask-orca-btn"
              type="button"
              onClick={onAskOrca}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-[#1A2438] hover:bg-[#243350] text-[#14B8A6] border border-[#14B8A6]/40 shadow-sm transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
            >
              <Bot className="w-4 h-4 text-[#14B8A6]" />
              <span>ASK ORCA</span>
            </button>

            {/* [PAUSE] / [RESUME] Button */}
            {isPaused ? (
              <button
                id="mission-resume-btn"
                type="button"
                onClick={onResume}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-[#F8FAFC] border border-emerald-400 shadow-md transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>RESUME</span>
              </button>
            ) : (
              <button
                id="mission-pause-btn"
                type="button"
                onClick={onPause}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-amber-600 hover:bg-amber-500 text-[#F8FAFC] border border-amber-400 shadow-md transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
              >
                <Pause className="w-4 h-4 fill-current" />
                <span>PAUSE</span>
              </button>
            )}

            {/* [ABORT MISSION] Button */}
            <button
              id="mission-abort-btn"
              type="button"
              onClick={onAbort}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-500/70 shadow-md transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
            >
              <Square className="w-4 h-4 fill-current" />
              <span>ABORT MISSION</span>
            </button>

          </div>
        </div>

        {/* Expandable Mission Events Log */}
        {showLogDetails && (
          <div className="mt-2 p-3.5 rounded-xl bg-[#0B1220]/90 border border-[#243350] space-y-2 max-h-48 overflow-y-auto">
            <div className="text-[11px] font-bold text-[#F8FAFC] flex items-center justify-between border-b border-[#243350] pb-1.5">
              <span>Real-Time Voyage Mission Telemetry Log</span>
              <span className="text-[10px] text-[#64748B] font-mono">ISRO SIH26176</span>
            </div>

            {mission.safetyEvents.map((evt) => (
              <div key={evt.id} className="flex items-start gap-2 text-xs">
                <span className="font-mono text-[10px] text-[#64748B] shrink-0 mt-0.5">[{evt.timeFormatted}]</span>
                <div className="min-w-0 flex-1">
                  <span className={`font-bold ${
                    evt.type === 'caution' ? 'text-amber-300' :
                    evt.type === 'warning' || evt.type === 'abort' ? 'text-rose-300' :
                    evt.type === 'success' ? 'text-emerald-300' : 'text-[#14B8A6]'
                  }`}>
                    {evt.title}:{' '}
                  </span>
                  <span className="text-[#94A3B8]">{evt.description}</span>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
