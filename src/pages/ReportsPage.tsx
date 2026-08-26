import React, { useState } from 'react';
import { LocationPoint } from '../types/marine';
import { useGlobalLocation } from '../context/GlobalLocationContext';
import { 
  POTENTIAL_FISHING_ZONES, 
  getFishingZonesForLocation, 
  getRegionalAlerts 
} from '../data/marineData';
import { PageHeader } from '../components/common/PageHeader';
import { 
  FileText, 
  Download, 
  Printer, 
  Share2, 
  CheckCircle2, 
  Sparkles, 
  Anchor, 
  ShieldCheck, 
  Fish, 
  Clock,
  AlertTriangle,
  Bot,
  Leaf
} from 'lucide-react';

interface ReportsPageProps {
  selectedLocation: LocationPoint;
  onAskOrca?: (query: string) => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({ selectedLocation, onAskOrca }) => {
  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);
  const { 
    marineObservation: baseMarine, 
    weatherObservation: baseWeather,
    oceanColorPayload,
    oceanColorStatus,
    pfzPayload,
    pfzStatus
  } = useGlobalLocation();

  const locName = selectedLocation?.name || 'Chennai Offshore, India';
  const oceanRegion = ('oceanRegion' in (selectedLocation || {}) ? (selectedLocation as any).oceanRegion : 'Marine Basin') || 'Regional Waters';
  const inDemo = selectedLocation?.inDemoCoverage ?? true;

  const relevantZones = getFishingZonesForLocation(selectedLocation?.id || selectedLocation?.name);
  const activeZones = relevantZones.length > 0 ? relevantZones : POTENTIAL_FISHING_ZONES;
  const regionalAlerts = getRegionalAlerts(selectedLocation?.id || selectedLocation?.name);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadReport = () => {
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div id="orca-reports-page" className="flex-1 p-4 sm:p-6 space-y-5 max-w-7xl mx-auto w-full bg-[#F8FAFC]">
      {/* Header Banner */}
      <PageHeader
        title="Marine Intelligence Reports"
        description={`Sector: ${locName} • Formatted Captain's Logbook dispatch for coastal fisheries authorities`}
        icon={<FileText className="w-5 h-5 text-[#1677FF]" />}
        badge="Official Dispatch"
        badgeColor="bg-blue-50 text-[#1677FF] border-blue-200"
        onAskOrca={onAskOrca ? () => onAskOrca(`Generate an official marine briefing summary for ${locName.split(',')[0]}`) : undefined}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            >
              <Printer className="w-3.5 h-3.5 text-slate-500" />
              <span>Print Sheet</span>
            </button>

            <button
              onClick={handleDownloadReport}
              className="px-3.5 py-1.5 rounded-lg bg-[#1677FF] hover:bg-[#1677FF]/90 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
            >
              {downloadSuccess ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              <span>{downloadSuccess ? 'Downloaded!' : 'Export PDF'}</span>
            </button>
          </div>
        }
      />

      {/* Formatted Document Preview Container */}
      <div className="max-w-3xl mx-auto p-8 rounded-2xl bg-white border border-[#E5EAF2] shadow-sm space-y-6 text-[#0F172A] font-sans">
        {/* Document Header */}
        <div className="flex items-start justify-between pb-6 border-b border-slate-100">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#1677FF] font-mono text-xs font-bold">
              <Anchor className="w-4 h-4" />
              <span>ISRO SIH26176 • ORCA MARINE INTELLIGENCE DISPATCH</span>
            </div>
            <h2 className="text-2xl font-black text-[#0F172A] tracking-tight">DAILY OCEAN OPERATIONAL BRIEFING</h2>
            <div className="text-xs text-slate-500 font-medium">
              Operational Base: <strong className="text-[#0F172A]">{locName}</strong> • {oceanRegion} • Date of Issue: 24-Aug-2026 09:30 UTC
            </div>
          </div>

          <div className="text-right text-xs font-mono text-slate-500 space-y-1">
            <div>Ref: <strong className="text-[#0F172A]">ORCA-DOC-2026-0884</strong></div>
            <div className="text-[#1677FF] font-semibold">
              {inDemo ? 'Coverage: INCOIS / ISRO Telemetry' : 'Coverage: Global Simulation'}
            </div>
          </div>
        </div>

        {/* Section 1: Executive Ocean Safety Verdict */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">1. Safety Clearance & Temporal Window</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              {baseWeather.fishingSuitability.level === 'High Potential' ? 'Cleared & Optimal' : 'Moderately Safe (Morning Only)'}
            </span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed font-medium">
            {locName.split(',')[0]} offshore waters are cleared for artisanal FRP craft and mechanized trawlers between <strong>05:00 AM – 11:30 AM</strong>. Afternoon thermal breeze convergence may generate {baseWeather.waveHeight.value + 0.3}m – {baseWeather.waveHeight.value + 0.5}m chop after 13:00 hrs.
          </p>
        </div>

        {/* Section 2: Validated Potential Fishing Zones */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">2. Validated Potential Fishing Zones (PFZ)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {activeZones.slice(0, 4).map((z) => {
              const distKm = Math.round(Math.sqrt(Math.pow(z.lat - (selectedLocation?.lat || 13.0827), 2) + Math.pow(z.lng - (selectedLocation?.lng || 80.2707), 2)) * 111) || z.distanceFromChennaiKm;
              return (
                <div key={z.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0F172A]">{z.name}</span>
                    <span className="text-[#1677FF] font-bold font-mono">{z.suitabilityScore}% Match</span>
                  </div>
                  <div className="text-[11px] text-slate-600 font-medium">
                    Target: <strong className="text-[#0F172A]">{z.targetSpecies.join(', ')}</strong>
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium">
                    Distance: {distKm} km from Base • SST: {z.sst}°C • Chl: {z.chlorophyll} mg/m³
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 3: Weather Vectors */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
          <h3 className="font-bold text-slate-700 uppercase tracking-wider">3. Marine Weather Vectors</h3>
          <div className="grid grid-cols-3 gap-3 text-center pt-1">
            <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
              <div className="text-[10px] text-slate-500 font-bold uppercase">Wind</div>
              <div className="font-extrabold text-[#0F172A] text-sm mt-0.5">{baseWeather.windSpeed.value} km/h {baseWeather.windSpeed.direction}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
              <div className="text-[10px] text-slate-500 font-bold uppercase">Significant Wave</div>
              <div className="font-extrabold text-[#0F172A] text-sm mt-0.5">{baseWeather.waveHeight.value} m</div>
            </div>
            <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
              <div className="text-[10px] text-slate-500 font-bold uppercase">Doppler Rain Risk</div>
              <div className="font-extrabold text-[#1677FF] text-sm mt-0.5">{baseWeather.weatherRisk.level === 'LOW' ? '10% (Nil)' : '35% (Isolated)'}</div>
            </div>
          </div>
        </div>

        {/* Section 4: Official INCOIS Ocean-Colour Telemetry */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Leaf className="w-3.5 h-3.5 text-teal-600" />
              <span>4. INCOIS Ocean-Colour & Chlorophyll-a Telemetry</span>
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
              {oceanColorStatus}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
              <div className="text-[10px] text-slate-500 font-medium">Chlorophyll Concentration</div>
              <div className="font-bold text-teal-700 text-sm mt-0.5">
                {oceanColorPayload ? `${oceanColorPayload.chlorophyll.toFixed(2)} ${oceanColorPayload.unit}` : `${baseMarine.chlorophyll.value} mg/m³`}
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
              <div className="text-[10px] text-slate-500 font-medium">Observation Time / Cycle</div>
              <div className="font-semibold text-[#0F172A] text-xs mt-0.5 truncate">
                {oceanColorPayload?.observationTime ? new Date(oceanColorPayload.observationTime).toLocaleString() : 'Operational Near-Real-Time'}
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
              <div className="text-[10px] text-slate-500 font-medium">Dataset Source</div>
              <div className="font-mono text-slate-600 text-xs mt-0.5 truncate font-semibold">
                {oceanColorPayload?.dataset || 'incois_oceansat2_datasets'}
              </div>
            </div>
          </div>
          <p className="text-[11px] text-slate-600 pt-1 font-medium leading-relaxed">
            Chlorophyll-a serves as a primary productivity indicator marking phytoplankton biomass. Cross-referenced with thermal gradient fronts for pelagic zone validation.
          </p>
        </div>

        {/* Footnote */}
        <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-400 font-medium flex items-center justify-between">
          <span>Telemetry Generated by ORCA Multi-Agent Synthesis Engine</span>
          <span>Data Status: {oceanColorStatus === 'LIVE INCOIS OCEAN COLOR' ? 'Live INCOIS Telemetry' : inDemo ? 'Demonstration Dataset' : 'Prototype Simulation'}</span>
        </div>
      </div>
    </div>
  );
};
