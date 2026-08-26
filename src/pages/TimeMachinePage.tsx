import React, { useState } from 'react';
import { LocationPoint } from '../types/marine';
import { getMarineConditions, getWeatherObservation } from '../data/marineData';
import { PageHeader } from '../components/common/PageHeader';
import { 
  History, 
  Play, 
  Pause, 
  RotateCcw, 
  FastForward, 
  Clock, 
  Thermometer, 
  Leaf, 
  Wind, 
  Activity, 
  Sparkles,
  Calendar,
  AlertTriangle
} from 'lucide-react';

interface TimeMachinePageProps {
  selectedLocation: LocationPoint;
}

export const TimeMachinePage: React.FC<TimeMachinePageProps> = ({ selectedLocation }) => {
  const [timeOffsetHours, setTimeOffsetHours] = useState<number>(0); // -24 to +48
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const locName = selectedLocation?.name || 'Chennai, India';
  const inDemo = selectedLocation?.inDemoCoverage ?? true;

  const baseMarine = getMarineConditions(selectedLocation?.id || selectedLocation?.name);
  const baseWeather = getWeatherObservation(selectedLocation?.id || selectedLocation?.name);

  // Time steps: -24h (Yesterday), 0h (Current Satellite Swath), +24h (Tomorrow), +48h (Day After)
  const timeLabels = [
    { offset: -24, label: '-24h Yesterday' },
    { offset: -12, label: '-12h Night' },
    { offset: 0, label: 'Now (Live Swath)' },
    { offset: 12, label: '+12h Evening' },
    { offset: 24, label: '+24h Tomorrow' },
    { offset: 36, label: '+36h Night' },
    { offset: 48, label: '+48h Day 3' }
  ];

  // Synthetic calculations based on offset
  const computedSST = (baseMarine.sst.value + Math.sin(timeOffsetHours * 0.1) * 0.6).toFixed(1);
  const computedChl = (baseMarine.chlorophyll.value + Math.cos(timeOffsetHours * 0.08) * 0.4).toFixed(2);
  const computedWind = Math.max(5, Math.round(baseWeather.windSpeed.value + Math.sin(timeOffsetHours * 0.2) * 5));
  const computedWave = (baseWeather.waveHeight.value + Math.abs(timeOffsetHours) * 0.015).toFixed(1);
  const bloomMigration = timeOffsetHours > 0 
    ? `Drifting ${(4.2 + (timeOffsetHours * 0.1)).toFixed(1)} km ${baseWeather.currentSpeed.direction} along ${locName.split(',')[0]} shelf`
    : 'Stationary along coastal shelf bathymetry';

  return (
    <div id="orca-time-machine-page" className="flex-1 p-4 sm:p-6 space-y-5 max-w-7xl mx-auto w-full bg-[#F8FAFC]">
      {/* Header Banner */}
      <PageHeader
        title="Ocean Time Machine"
        description={`Sector: ${locName} • Historical playback & hydrodynamic 48h drift model`}
        icon={<History className="w-5 h-5 text-[#1677FF]" />}
        badge="Temporal Forecast"
        badgeColor="bg-blue-50 text-[#1677FF] border-blue-200"
      />

      {/* Time Scrubber Console */}
      <div className="p-6 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#1677FF]">Temporal Scrubber</span>
            <div className="text-xl font-black text-[#0F172A] flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#1677FF]" />
              <span>{timeOffsetHours === 0 ? 'Current Live Swath (09:30 UTC)' : `${timeOffsetHours > 0 ? `+${timeOffsetHours} Hours Forecast` : `${timeOffsetHours} Hours Historical`}`}</span>
            </div>
          </div>

          {/* Scrubber Playback Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTimeOffsetHours(-24)}
              className="p-2 rounded-xl bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 text-xs font-semibold cursor-pointer shadow-2xs"
              title="Jump to -24h"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="px-4 py-2 rounded-xl bg-[#1677FF] hover:bg-[#1677FF]/90 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isPlaying ? 'Pause Drift' : 'Play Timeline'}</span>
            </button>
            <button
              onClick={() => setTimeOffsetHours(0)}
              className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1677FF] border border-blue-200 text-xs font-bold cursor-pointer transition-colors"
            >
              Reset to Now
            </button>
          </div>
        </div>

        {/* Range Slider */}
        <div className="space-y-3">
          <input
            type="range"
            min="-24"
            max="48"
            step="6"
            value={timeOffsetHours}
            onChange={(e) => setTimeOffsetHours(Number(e.target.value))}
            className="w-full h-2.5 rounded-lg bg-slate-100 accent-[#1677FF] cursor-pointer"
          />

          {/* Stepper Labels */}
          <div className="flex justify-between text-[11px] text-slate-500 font-mono">
            {timeLabels.map((l) => (
              <span 
                key={l.offset} 
                onClick={() => setTimeOffsetHours(l.offset)}
                className={`cursor-pointer hover:text-[#1677FF] transition-colors ${timeOffsetHours === l.offset ? 'text-[#1677FF] font-bold' : 'font-medium'}`}
              >
                {l.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Dynamic Simulated Variables at this Timestamp */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-[#E5EAF2] space-y-2 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-bold uppercase">
            <span>SST at T{timeOffsetHours >= 0 ? `+${timeOffsetHours}` : timeOffsetHours}h</span>
            <Thermometer className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-[#0F172A] font-mono">{computedSST}°C</div>
          <div className="text-[11px] text-slate-500 font-medium">Thermal front boundary stability: High</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E5EAF2] space-y-2 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-bold uppercase">
            <span>Chlorophyll Concentration</span>
            <Leaf className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-extrabold text-teal-700 font-mono">{computedChl} mg/m³</div>
          <div className="text-[11px] text-teal-700 font-medium truncate">{bloomMigration}</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E5EAF2] space-y-2 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-bold uppercase">
            <span>Wind Forecast Vector</span>
            <Wind className="w-4 h-4 text-[#1677FF]" />
          </div>
          <div className="text-2xl font-extrabold text-[#0F172A] font-mono">{computedWind} km/h</div>
          <div className="text-[11px] text-slate-500 font-medium">Northeasterly flow</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E5EAF2] space-y-2 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-bold uppercase">
            <span>Wave Amplitude</span>
            <Activity className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-[#0F172A] font-mono">{computedWave} m</div>
          <div className="text-[11px] text-emerald-700 font-medium">Within safe artisanal limits</div>
        </div>
      </div>
    </div>
  );
};
