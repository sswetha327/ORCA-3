import React, { useState } from 'react';
import { LocationPoint, MarineObservation, WeatherObservation } from '../types/marine';
import { useGlobalLocation } from '../context/GlobalLocationContext';
import { OCEAN_FLOATS_DATA } from '../data/marineData';
import { PageHeader } from '../components/common/PageHeader';
import { 
  CloudSun, 
  Wind, 
  Activity, 
  Thermometer, 
  Compass, 
  Droplets, 
  Sun, 
  Eye, 
  Clock, 
  Calendar, 
  AlertTriangle, 
  ArrowUpRight, 
  TrendingDown, 
  Navigation, 
  Bot, 
  RefreshCw, 
  Waves, 
  ShieldAlert, 
  Radio,
  Leaf,
  CheckCircle2
} from 'lucide-react';

interface WeatherOceanPageProps {
  selectedLocation: LocationPoint;
  marineObs: MarineObservation;
  weatherObs: WeatherObservation;
  onAskOrca?: (query: string) => void;
}

export const WeatherOceanPage: React.FC<WeatherOceanPageProps> = ({
  selectedLocation,
  marineObs,
  weatherObs,
  onAskOrca
}) => {
  const [selectedDay, setSelectedDay] = useState<number>(0);
  const { 
    normalizedTelemetry, 
    telemetryStatus, 
    isRefreshingTelemetry, 
    lastTelemetryRefreshedAt, 
    refreshLiveData,
    oceanColorPayload,
    oceanColorStatus
  } = useGlobalLocation();

  const SEVEN_DAY_FORECAST = [
    { day: 'Today (Mon)', date: '24 Aug', sst: '28.4°C', wind: '14 km/h NE', wave: '0.8m', condition: 'Clear / Calm', risk: 'LOW', suitability: '91%' },
    { day: 'Tue', date: '25 Aug', sst: '28.6°C', wind: '16 km/h ENE', wave: '0.9m', condition: 'Partly Cloudy', risk: 'LOW', suitability: '88%' },
    { day: 'Wed', date: '26 Aug', sst: '28.5°C', wind: '18 km/h E', wave: '1.1m', condition: 'Moderate Swell', risk: 'MODERATE', suitability: '82%' },
    { day: 'Thu', date: '27 Aug', sst: '28.2°C', wind: '22 km/h SE', wave: '1.3m', condition: 'Passing Showers', risk: 'MODERATE', suitability: '74%' },
    { day: 'Fri', date: '28 Aug', sst: '27.9°C', wind: '25 km/h SE', wave: '1.6m', condition: 'Choppy Sea', risk: 'CAUTION', suitability: '65%' },
    { day: 'Sat', date: '29 Aug', sst: '28.1°C', wind: '15 km/h ESE', wave: '1.0m', condition: 'Fair Weather', risk: 'LOW', suitability: '84%' },
    { day: 'Sun', date: '30 Aug', sst: '28.3°C', wind: '12 km/h NE', wave: '0.7m', condition: 'Optimal Calm', risk: 'LOW', suitability: '92%' },
  ];

  const TIDE_SCHEDULE = [
    { type: 'High Tide', time: '04:18 AM', height: '1.12 m', status: 'Rising' },
    { type: 'Low Tide', time: '10:45 AM', height: '0.24 m', status: 'Ebbing' },
    { type: 'High Tide', time: '04:52 PM', height: '1.08 m', status: 'Optimal' },
    { type: 'Low Tide', time: '11:15 PM', height: '0.31 m', status: 'Normal' },
  ];

  const locName = selectedLocation?.name || 'Chennai, India';
  const isLive = telemetryStatus === 'LIVE DATA';
  const isStale = telemetryStatus === 'STALE DATA';

  return (
    <div id="orca-weather-ocean-page" className="flex-1 p-4 md:p-6 space-y-5 bg-[#F8FAFC]">
      {/* Header Banner */}
      <PageHeader
        title="Marine Meteorology & Ocean Hydrodynamics"
        description={`Operational Sector: ${locName} • ${normalizedTelemetry?.source || 'Open-Meteo Live Marine Array'}`}
        icon={<CloudSun className="w-5 h-5 text-sky-600" />}
        badge="Live Telemetry"
        badgeColor="bg-sky-50 text-sky-700 border-sky-200"
        onRefresh={() => refreshLiveData()}
        isRefreshing={isRefreshingTelemetry}
        onAskOrca={onAskOrca ? () => onAskOrca(`What are the current marine weather and wave conditions for ${locName.split(',')[0]}?`) : undefined}
        actions={
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold ${
            isLive 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
              : isStale
              ? 'bg-amber-50 border-amber-200 text-amber-800'
              : 'bg-slate-100 border-slate-200 text-slate-700'
          }`}>
            <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : isStale ? 'bg-amber-500' : 'bg-slate-400'}`} />
            <span>{telemetryStatus}</span>
          </div>
        }
      />

      {/* Safety Warning Regarding Modeled Data */}
      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-3 shadow-2xs">
        <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <div className="font-bold text-amber-900 tracking-wide">MARITIME MODEL ADVISORY & SAFETY NOTICE</div>
          <p className="text-[11px] text-amber-800 leading-relaxed font-medium">
            Data sourced from <strong>Open-Meteo High-Resolution Marine & Weather Models</strong> ({normalizedTelemetry?.source || 'Open-Meteo'}). Modeled atmospheric and oceanographic predictions do not replace official coast guard or harbor authority navigation clearances. Always cross-verify with local NAVTEX broadcasts and port safety bulletins before departure.
          </p>
        </div>
      </div>

      {/* Primary Marine Conditions Overview (5 Grid Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Wind Vector Card */}
        <div className="p-4 rounded-xl bg-white border border-[#E5EAF2] shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
            <span>Surface Wind Vector</span>
            <Wind className="w-4 h-4 text-[#1677FF]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-[#0F172A]">{weatherObs.windSpeed.value}</span>
            <span className="text-xs font-bold text-slate-500">km/h</span>
            <span className="ml-auto text-xs font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#1677FF] border border-blue-100">
              {weatherObs.windSpeed.direction} {weatherObs.windSpeed.status}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 space-y-1 font-medium">
            <div>Gusts: <strong className="text-[#0F172A]">{normalizedTelemetry?.windGust ? `${Math.round(normalizedTelemetry.windGust)} km/h` : '18 km/h'}</strong> • Dir: <strong className="text-[#0F172A]">{normalizedTelemetry?.windDirection ? `${Math.round(normalizedTelemetry.windDirection)}°` : '045°'}</strong></div>
            <p>Surface airflow across active operational quadrant.</p>
          </div>
        </div>

        {/* Wave & Swell Card */}
        <div className="p-4 rounded-xl bg-white border border-[#E5EAF2] shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
            <span>Significant Wave (Hs)</span>
            <Activity className="w-4 h-4 text-[#1677FF]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-[#0F172A]">{weatherObs.waveHeight.value}</span>
            <span className="text-xs font-bold text-slate-500">meters</span>
            <span className="ml-auto text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {weatherObs.waveHeight.status}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 space-y-1 font-medium">
            <div>Swell Period: <strong className="text-[#0F172A]">{weatherObs.swellPeriod.value}s</strong> • Swell Ht: <strong className="text-[#0F172A]">{normalizedTelemetry?.swellHeight ? `${normalizedTelemetry.swellHeight.toFixed(1)}m` : `${weatherObs.waveHeight.value}m`}</strong></div>
            <p>Dominant wave direction {normalizedTelemetry?.waveDirectionCardinal || 'East-Southeast'}. Harbor bar is clear.</p>
          </div>
        </div>

        {/* Sea Surface Temp */}
        <div className="p-4 rounded-xl bg-white border border-[#E5EAF2] shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
            <span>Sea Surface Temp</span>
            <Thermometer className="w-4 h-4 text-amber-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-[#0F172A]">{marineObs.sst.value}</span>
            <span className="text-xs font-bold text-slate-500">°C</span>
            <span className="ml-auto text-xs font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              {marineObs.sst.label}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 space-y-1 font-medium">
            <div>Air Temp: <strong className="text-[#0F172A]">{normalizedTelemetry?.temperature ? `${normalizedTelemetry.temperature.toFixed(1)}°C` : '29.2°C'}</strong> • Precip: <strong className="text-[#0F172A]">{normalizedTelemetry?.precipitation ? `${normalizedTelemetry.precipitation.toFixed(1)} mm` : '0.0 mm'}</strong></div>
            <p>Thermal gradient within optimal band for pelagic biomass aggregation.</p>
          </div>
        </div>

        {/* Chlorophyll-a / Primary Productivity */}
        <div className="p-4 rounded-xl bg-white border border-[#E5EAF2] shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
            <span>Chlorophyll-a (Ocean Colour)</span>
            <Leaf className="w-4 h-4 text-[#00A6A6]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-teal-700">
              {oceanColorPayload ? oceanColorPayload.chlorophyll.toFixed(2) : marineObs.chlorophyll.value.toFixed(2)}
            </span>
            <span className="text-xs font-bold text-slate-500">mg/m³</span>
            <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
              {oceanColorStatus === 'LIVE INCOIS OCEAN COLOR' ? 'INCOIS ERDDAP' : 'Baseline'}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 space-y-1 font-medium">
            <div>Source: <strong className="text-[#0F172A]">{oceanColorPayload?.dataset || 'incois_oceansat2_datasets'}</strong></div>
            <p>Satellite ocean-colour primary-productivity telemetry.</p>
          </div>
        </div>

        {/* Tidal State / Current */}
        <div className="p-4 rounded-xl bg-white border border-[#E5EAF2] shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
            <span>Current Velocity</span>
            <Compass className="w-4 h-4 text-[#1677FF]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-[#0F172A]">{weatherObs.currentSpeed.value}</span>
            <span className="text-xs font-bold text-slate-500">m/s</span>
            <span className="ml-auto text-xs font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#1677FF] border border-blue-100">
              {weatherObs.currentSpeed.direction}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 space-y-1 font-medium">
            <div>Current Dir: <strong className="text-[#0F172A]">{normalizedTelemetry?.currentDirection ? `${Math.round(normalizedTelemetry.currentDirection)}°` : '028°'}</strong></div>
            <p>Shelf circulation along {(selectedLocation?.name || 'regional').split(',')[0]} maritime sector.</p>
          </div>
        </div>
      </div>

      {/* 7-Day Marine Forecast Table */}
      <div className="p-5 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#1677FF]" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
              7-Day Marine Weather Outlook
            </h3>
          </div>
          <span className="text-[11px] text-slate-500 font-mono font-medium">Last Synced: {lastTelemetryRefreshedAt}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-[11px] uppercase font-bold">
                <th className="pb-3">Day / Date</th>
                <th className="pb-3">Condition</th>
                <th className="pb-3">SST</th>
                <th className="pb-3">Wind Vector</th>
                <th className="pb-3">Wave Height</th>
                <th className="pb-3">Risk Level</th>
                <th className="pb-3">PFZ Suitability</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SEVEN_DAY_FORECAST.map((item, idx) => (
                <tr 
                  key={idx}
                  onClick={() => setSelectedDay(idx)}
                  className={`hover:bg-slate-50 cursor-pointer transition-colors ${
                    selectedDay === idx ? 'bg-blue-50/60 font-semibold' : ''
                  }`}
                >
                  <td className="py-3.5 font-bold text-[#0F172A]">{item.day} <span className="text-slate-500 font-normal">({item.date})</span></td>
                  <td className="py-3.5 text-slate-600 font-medium">{item.condition}</td>
                  <td className="py-3.5 font-mono text-[#0F172A] font-semibold">{item.sst}</td>
                  <td className="py-3.5 font-mono text-slate-600">{item.wind}</td>
                  <td className="py-3.5 font-mono text-[#1677FF] font-semibold">{item.wave}</td>
                  <td className="py-3.5">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      item.risk === 'LOW' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      item.risk === 'MODERATE' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                      'bg-red-50 text-red-700 border-red-200'
                    }`}>
                      {item.risk}
                    </span>
                  </td>
                  <td className="py-3.5 font-bold text-[#00A6A6]">{item.suitability}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tidal Forecast & Atmospheric Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Tidal Cycle */}
        <div className="p-5 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs space-y-4">
          <div className="flex items-center gap-2 text-[#0F172A]">
            <Clock className="w-4 h-4 text-[#1677FF]" />
            <h3 className="text-xs font-bold uppercase tracking-wider">Today's Tide Forecast ({(selectedLocation?.name || 'Chennai').split(',')[0]})</h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
            {TIDE_SCHEDULE.map((tide, i) => (
              <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-[10px] text-slate-500 font-semibold">{tide.type}</div>
                <div className="font-bold text-[#1677FF]">{tide.time}</div>
                <div className="font-mono text-[#0F172A] text-sm font-black">{tide.height}</div>
                <div className="text-[10px] text-emerald-700 font-bold">{tide.status}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Meteorological Radar & Cloud Cover Summary */}
        <div className="p-5 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs space-y-3">
          <div className="flex items-center gap-2 text-[#0F172A]">
            <Droplets className="w-4 h-4 text-[#1677FF]" />
            <h3 className="text-xs font-bold uppercase tracking-wider">Meteorological Atmospheric Scan ({(selectedLocation?.name || 'Regional').split(',')[0]})</h3>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            Atmospheric conditions in {(selectedLocation?.name || 'Coastal').split(',')[0]} reporting {normalizedTelemetry?.weatherCondition || 'Fair / Clear'}. Precipitation is {normalizedTelemetry?.precipitation ? `${normalizedTelemetry.precipitation} mm` : '0.0 mm'}. Sea-surface visibility is optimal (&gt;10 km).
          </p>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-center justify-between font-medium">
            <span>Air Temp: <strong className="text-[#0F172A]">{normalizedTelemetry?.temperature ? `${normalizedTelemetry.temperature.toFixed(1)}°C` : '29.2°C'}</strong></span>
            <span>Humidity: <strong className="text-[#0F172A]">76%</strong></span>
            <span>UV Index: <strong className="text-amber-700 font-bold">8 (High)</strong></span>
          </div>
        </div>
      </div>

      {/* In-Situ Ocean Floats Ground Truth Calibration Banner */}
      <div className="p-5 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-50 text-cyan-700 border border-cyan-200">
              <Radio className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                In-Situ Ocean Floats & Moored Buoy Ground Truth
              </h3>
              <p className="text-[11px] text-slate-500">
                Continuous physical sensor validation across Indian coastal & deep ocean waters
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {OCEAN_FLOATS_DATA.length} Active Floats Pinned on Map
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {OCEAN_FLOATS_DATA.slice(0, 4).map((f) => (
            <div key={f.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#0F172A] truncate max-w-[140px]">{f.name}</span>
                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-cyan-100 text-cyan-800 font-bold">{f.wmoId}</span>
              </div>
              <div className="text-[10px] text-slate-500 font-medium">{f.seaRegion}</div>
              <div className="grid grid-cols-2 gap-1 pt-1 font-mono text-[11px] border-t border-slate-200">
                <div><span className="text-slate-400">SST:</span> <strong className="text-amber-700">{f.measurements.surfaceTempC}°C</strong></div>
                <div><span className="text-slate-400">Salinity:</span> <strong>{f.measurements.salinityPsu} PSU</strong></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
