import React, { useState } from 'react';
import { LocationPoint } from '../types/marine';
import { useGlobalLocation } from '../context/GlobalLocationContext';
import { SENSOR_SOURCES, OCEAN_FLOATS_DATA } from '../data/marineData';
import { PageHeader } from '../components/common/PageHeader';
import { 
  BarChart3, 
  Cpu, 
  Layers, 
  BrainCircuit, 
  ShieldCheck, 
  Satellite, 
  CheckCircle2, 
  Activity, 
  Sparkles,
  AlertTriangle,
  MapPin,
  Clock,
  Radio,
  Compass,
  ArrowUpRight,
  Waves
} from 'lucide-react';

interface AnalyticsPageProps {
  selectedLocation?: LocationPoint;
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({ selectedLocation: propLocation }) => {
  const { locationPoint, currentLocation } = useGlobalLocation();
  const selectedLocation = propLocation || locationPoint;
  const locName = selectedLocation?.name || currentLocation?.locationName || 'Chennai, India';
  const oceanRegion = ('oceanRegion' in (selectedLocation || {}) ? (selectedLocation as any).oceanRegion : currentLocation?.oceanRegion) || 'Bay of Bengal';
  const inDemo = selectedLocation?.inDemoCoverage ?? true;

  const [selectedFloatFilter, setSelectedFloatFilter] = useState<'ALL' | 'ARGO' | 'WAVERIDER' | 'OMNI' | 'DRIFTER'>('ALL');

  const filteredFloats = OCEAN_FLOATS_DATA.filter((float) => {
    if (selectedFloatFilter === 'ALL') return true;
    if (selectedFloatFilter === 'ARGO') return float.type === 'Argo Subsurface Float';
    if (selectedFloatFilter === 'WAVERIDER') return float.type === 'INCOIS Waverider Buoy';
    if (selectedFloatFilter === 'OMNI') return float.type === 'NIOT OMNI Deep-Sea Buoy';
    if (selectedFloatFilter === 'DRIFTER') return float.type === 'Surface Drifter Float';
    return true;
  });

  const AGENT_PERFORMANCE = [
    { name: 'Ocean Agent', role: 'Thermal & Chlorophyll Front Extraction', accuracy: '94.2%', latency: '340 ms', status: 'Optimal' },
    { name: 'Weather Agent', role: 'IMD Coastal Vector Analysis', accuracy: '91.8%', latency: '310 ms', status: 'Optimal' },
    { name: 'Marine Agent', role: 'Hydrodynamic Wave & Current Shear', accuracy: '88.5%', latency: '390 ms', status: 'Optimal' },
    { name: 'Geospatial Agent', role: 'EEZ Boundary & Distance Optimization', accuracy: '96.4%', latency: '290 ms', status: 'Optimal' },
    { name: 'Fishing Agent', role: 'Species Habitat & PFZ Matching', accuracy: '90.1%', latency: '420 ms', status: 'Optimal' },
    { name: 'Safety Agent', role: 'IMO/Coast Guard Risk Filtering', accuracy: '89.6%', latency: '360 ms', status: 'Optimal' },
    { name: 'Reasoning Agent', role: 'Cross-Domain Consensus Synthesis', accuracy: '87.4%', latency: '450 ms', status: 'Optimal' },
  ];

  return (
    <div id="orca-analytics-page" className="flex-1 p-4 sm:p-6 space-y-5 max-w-7xl mx-auto w-full bg-[#F8FAFC]">
      {/* Header Banner */}
      <PageHeader
        title="Agent Analytics & Telemetry"
        description={`Sector: ${locName} (${oceanRegion}) • Spacecraft swaths, Argo profiling floats & in-situ wave buoys`}
        icon={<BarChart3 className="w-5 h-5 text-[#1677FF]" />}
        badge="Multi-Sensor Audit"
        badgeColor="bg-blue-50 text-[#1677FF] border-blue-200"
      />

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white border border-[#E5EAF2] space-y-1.5 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">Collaborative Consensus Rate</div>
          <div className="text-2xl font-extrabold text-emerald-600 font-mono">92.4%</div>
          <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            All 7 Agents active & synchronized
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#E5EAF2] space-y-1.5 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">Active In-Situ Floats & Buoys</div>
          <div className="text-2xl font-extrabold text-cyan-600 font-mono">{OCEAN_FLOATS_DATA.length} Telemetry Nodes</div>
          <div className="text-[11px] text-cyan-700 font-semibold flex items-center gap-1">
            <Radio className="w-3.5 h-3.5" />
            Argo CTD (0–2000m) & Waveriders
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#E5EAF2] space-y-1.5 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">Active Satellite Swaths</div>
          <div className="text-2xl font-extrabold text-[#1677FF] font-mono">5 Sensors</div>
          <div className="text-[11px] text-slate-500 font-medium">OCM-3, SSTM, INSAT-3DR, DWR, Argos</div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#E5EAF2] space-y-1.5 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">PFZ Validation Score</div>
          <div className="text-2xl font-extrabold text-teal-600 font-mono">89.1%</div>
          <div className="text-[11px] text-teal-700 font-semibold">Calibrated with in-situ buoy ground truth</div>
        </div>
      </div>

      {/* Multi-Agent Performance Matrix Table */}
      <div className="p-5 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-[#0F172A] font-bold text-xs uppercase tracking-wider">
            <Cpu className="w-4 h-4 text-[#1677FF]" />
            <span>Agent Performance & Model Reliability</span>
          </div>
          <span className="text-xs text-emerald-700 font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
            All 7 Agents Operational
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500 text-[11px] uppercase bg-slate-50/50">
                <th className="py-2.5 px-3 font-bold rounded-l-lg">Agent Name</th>
                <th className="py-2.5 px-3 font-bold">Domain Task</th>
                <th className="py-2.5 px-3 font-bold">Confidence Weight</th>
                <th className="py-2.5 px-3 font-bold">Execution Latency</th>
                <th className="py-2.5 px-3 font-bold rounded-r-lg">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[#0F172A]">
              {AGENT_PERFORMANCE.map((agent, i) => (
                <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3 font-bold text-[#0F172A]">{agent.name}</td>
                  <td className="py-3 px-3 text-slate-600 font-medium">{agent.role}</td>
                  <td className="py-3 px-3 font-mono font-extrabold text-[#1677FF]">{agent.accuracy}</td>
                  <td className="py-3 px-3 font-mono text-slate-500 font-medium">{agent.latency}</td>
                  <td className="py-3 px-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {agent.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* In-Situ Ocean Floats & Waverider Buoys Registry */}
      <div className="p-5 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-[#0F172A] font-bold text-xs uppercase tracking-wider">
            <Radio className="w-4 h-4 text-cyan-600" />
            <span>In-Situ Ocean Floats & Moored Buoys Network</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-50 text-cyan-700 font-bold border border-cyan-200">
              {OCEAN_FLOATS_DATA.length} Tracked
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {(['ALL', 'ARGO', 'WAVERIDER', 'OMNI', 'DRIFTER'] as const).map((filterKey) => (
              <button
                key={filterKey}
                onClick={() => setSelectedFloatFilter(filterKey)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  selectedFloatFilter === filterKey
                    ? 'bg-cyan-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {filterKey === 'ALL' ? 'All Types' : filterKey === 'ARGO' ? '🤿 Argo Floats' : filterKey === 'WAVERIDER' ? '📡 Waveriders' : filterKey === 'OMNI' ? '🛰️ NIOT OMNI' : '🧭 Drifters'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredFloats.map((float) => {
            const isArgo = float.type === 'Argo Subsurface Float';
            const isWaverider = float.type === 'INCOIS Waverider Buoy';
            const isOmni = float.type === 'NIOT OMNI Deep-Sea Buoy';

            return (
              <div 
                key={float.id}
                className="p-4 rounded-xl bg-slate-50/80 hover:bg-white border border-slate-200 hover:border-cyan-300 hover:shadow-md transition-all space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-sm text-[#0F172A]">
                      <span>{isArgo ? '🤿' : isWaverider ? '📡' : isOmni ? '🛰️' : '🧭'}</span>
                      <span className="truncate max-w-[170px]">{float.name}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                      {float.wmoId} • {float.seaRegion}
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                    {float.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 p-2 rounded-lg bg-white border border-slate-100 text-xs font-mono">
                  <div>
                    <span className="text-slate-400 text-[10px] block">Surface SST</span>
                    <span className="font-extrabold text-amber-600">{float.measurements.surfaceTempC}°C</span>
                  </div>
                  {float.measurements.subsurfaceTempC_100m && (
                    <div>
                      <span className="text-slate-400 text-[10px] block">100m Subsurface</span>
                      <span className="font-extrabold text-cyan-600">{float.measurements.subsurfaceTempC_100m}°C</span>
                    </div>
                  )}
                  <div>
                    <span className="text-slate-400 text-[10px] block">Salinity</span>
                    <span className="font-bold text-slate-700">{float.measurements.salinityPsu} PSU</span>
                  </div>
                  {float.measurements.significantWaveHeightM ? (
                    <div>
                      <span className="text-slate-400 text-[10px] block">Wave Height</span>
                      <span className="font-extrabold text-blue-600">{float.measurements.significantWaveHeightM}m</span>
                    </div>
                  ) : (
                    <div>
                      <span className="text-slate-400 text-[10px] block">Max Depth</span>
                      <span className="font-extrabold text-teal-600">{float.depthProfileMeters}m</span>
                    </div>
                  )}
                </div>

                <div className="text-[11px] text-slate-600 leading-snug line-clamp-2">
                  {float.description}
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-200">
                  <span className="font-medium truncate max-w-[150px]">🛰️ {float.transmissionLink}</span>
                  <span className="font-bold text-cyan-700">{float.agency}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Satellite Swath & Sensor Telemetry Sources */}
      <div className="p-5 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs space-y-4">
        <div className="flex items-center gap-2 text-[#0F172A] font-bold text-xs uppercase tracking-wider pb-3 border-b border-slate-100">
          <Satellite className="w-4 h-4 text-[#1677FF]" />
          <span>Spacecraft & Integrated Telemetry Sensor Registry</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SENSOR_SOURCES.map((s, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-sm text-[#0F172A]">{s.name}</h4>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#1677FF] border border-blue-200">
                  {s.status}
                </span>
              </div>
              <div className="text-xs text-slate-600 font-medium"><strong>Payload:</strong> {s.payload}</div>
              <div className="text-xs text-slate-600 font-medium"><strong>Parameters:</strong> {s.parameters}</div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-200">
                <span className="font-mono">{s.resolution}</span>
                <span className="text-[#1677FF] font-bold">{s.agency}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
