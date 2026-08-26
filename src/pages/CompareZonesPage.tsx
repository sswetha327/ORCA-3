import React, { useState, useEffect } from 'react';
import { FishingZone, LocationPoint } from '../types/marine';
import { POTENTIAL_FISHING_ZONES, getFishingZonesForLocation } from '../data/marineData';
import { useGlobalLocation } from '../context/GlobalLocationContext';
import { PageHeader } from '../components/common/PageHeader';
import { 
  Scale, 
  Fish, 
  Fuel, 
  Weight, 
  MapPin, 
  Thermometer, 
  Leaf, 
  Wind, 
  Activity, 
  ShieldCheck, 
  AlertTriangle,
  Sparkles,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

interface CompareZonesPageProps {
  selectedLocation?: LocationPoint;
  initialZoneAId?: string;
  initialZoneBId?: string;
  onAskOrca: (query: string) => void;
  onSelectZone: (zone: FishingZone) => void;
  onNavigateToTab: (tabId: any) => void;
}

export const CompareZonesPage: React.FC<CompareZonesPageProps> = ({
  selectedLocation: propLocation,
  initialZoneAId,
  initialZoneBId,
  onAskOrca,
  onSelectZone,
  onNavigateToTab
}) => {
  const { locationPoint, currentLocation } = useGlobalLocation();
  const selectedLocation = propLocation || locationPoint;
  const locName = selectedLocation?.name || currentLocation?.locationName || 'Chennai, India';
  const inDemo = selectedLocation?.inDemoCoverage ?? true;

  const availableZones = getFishingZonesForLocation(selectedLocation?.id || selectedLocation?.name);
  const zonesToUse = availableZones.length > 0 ? availableZones : POTENTIAL_FISHING_ZONES;

  const [zoneAId, setZoneAId] = useState<string>(initialZoneAId || zonesToUse[0]?.id || 'zone-a');
  const [zoneBId, setZoneBId] = useState<string>(initialZoneBId || zonesToUse[1]?.id || zonesToUse[0]?.id || 'zone-b');

  // When location changes, update zone selections if current are not in this region
  useEffect(() => {
    if (zonesToUse.length > 0) {
      if (!zonesToUse.some((z) => z.id === zoneAId)) {
        setZoneAId(zonesToUse[0].id);
      }
      if (!zonesToUse.some((z) => z.id === zoneBId)) {
        setZoneBId(zonesToUse[1]?.id || zonesToUse[0].id);
      }
    }
  }, [selectedLocation, zonesToUse]);

  const zoneA = zonesToUse.find((z) => z.id === zoneAId) || zonesToUse[0];
  const zoneB = zonesToUse.find((z) => z.id === zoneBId) || zonesToUse[1] || zonesToUse[0];

  const distAKm = Math.round(Math.sqrt(Math.pow(zoneA.lat - (selectedLocation?.lat || 13.0827), 2) + Math.pow(zoneA.lng - (selectedLocation?.lng || 80.2707), 2)) * 111) || zoneA.distanceFromChennaiKm;
  const distBKm = Math.round(Math.sqrt(Math.pow(zoneB.lat - (selectedLocation?.lat || 13.0827), 2) + Math.pow(zoneB.lng - (selectedLocation?.lng || 80.2707), 2)) * 111) || zoneB.distanceFromChennaiKm;

  return (
    <div id="orca-compare-zones-page" className="flex-1 p-4 sm:p-6 space-y-5 max-w-7xl mx-auto w-full bg-[#F8FAFC]">
      {/* Header Banner */}
      <PageHeader
        title="Fishing Ground Comparison"
        description={`Sector: ${locName} • Evaluate multi-zone suitability, fuel burn vs. catch ROI side-by-side`}
        icon={<Scale className="w-5 h-5 text-[#1677FF]" />}
        badge="Multi-Zone ROI"
        badgeColor="bg-blue-50 text-[#1677FF] border-blue-200"
        onAskOrca={() => onAskOrca(`Compare ${zoneA.name} vs ${zoneB.name} for tomorrow's fishing voyage from ${locName}`)}
      />

      {/* Selectors Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs">
        {/* Zone A Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[#1677FF] uppercase tracking-wider">Select Primary Zone (A)</label>
          <select
            value={zoneAId}
            onChange={(e) => setZoneAId(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#0F172A] font-semibold focus:outline-none focus:border-[#1677FF]"
          >
            {zonesToUse.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name} ({z.suitabilityScore}% Match)
              </option>
            ))}
          </select>
        </div>

        {/* Zone B Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Select Comparison Zone (B)</label>
          <select
            value={zoneBId}
            onChange={(e) => setZoneBId(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#0F172A] font-semibold focus:outline-none focus:border-[#1677FF]"
          >
            {zonesToUse.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name} ({z.suitabilityScore}% Match)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Side-by-Side Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Zone A Card */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-start justify-between pb-3 border-b border-slate-100">
            <div>
              <span className="text-[10px] font-bold text-[#1677FF] uppercase tracking-wider">Zone A Profile</span>
              <h2 className="text-base font-extrabold text-[#0F172A]">{zoneA.name}</h2>
              <div className="text-xs text-slate-500 font-medium">{distAKm} km from Base ({locName.split(',')[0]})</div>
            </div>
            <span className="text-sm font-extrabold px-3 py-1 rounded-full bg-blue-50 text-[#1677FF] border border-slate-200">
              {zoneA.suitabilityScore}%
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-slate-500 text-[10px] font-bold uppercase">SST Gradient</div>
                <div className="font-extrabold text-[#0F172A] text-sm mt-0.5">{zoneA.sst}°C</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-slate-500 text-[10px] font-bold uppercase">Chlorophyll Bloom</div>
                <div className="font-extrabold text-teal-700 text-sm mt-0.5">{zoneA.chlorophyll} mg/m³</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-slate-500 text-[10px] font-bold uppercase">Wind Velocity</div>
                <div className="font-extrabold text-[#0F172A] text-sm mt-0.5">{zoneA.windSpeed} km/h</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-slate-500 text-[10px] font-bold uppercase">Significant Wave</div>
                <div className="font-extrabold text-[#0F172A] text-sm mt-0.5">{zoneA.waveHeight} m</div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="font-bold text-[#0F172A]">Target Pelagic Species</div>
              <p className="text-slate-600 font-medium">{zoneA.targetSpecies.join(', ')}</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-slate-500 font-bold uppercase">Est. Fuel Consumption</div>
                <div className="font-extrabold text-[#0F172A]">{zoneA.fuelEstLiters} Liters</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-slate-500 font-bold uppercase">Projected Yield</div>
                <div className="font-extrabold text-emerald-700">{zoneA.projectedCatchKg}</div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="text-[11px] font-bold text-[#1677FF]">Recommended Departure Window</div>
              <div className="text-[#0F172A] font-semibold">{zoneA.recommendedWindow}</div>
            </div>
          </div>

          <button
            onClick={() => {
              onSelectZone(zoneA);
              onNavigateToTab('dashboard');
            }}
            className="w-full py-2.5 rounded-xl bg-[#1677FF] hover:bg-[#1677FF]/90 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
          >
            <MapPin className="w-4 h-4" />
            <span>Select Zone A on Main Map</span>
          </button>
        </div>

        {/* Zone B Card */}
        <div className="p-5 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs space-y-4">
          <div className="flex items-start justify-between pb-3 border-b border-slate-100">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Zone B Profile</span>
              <h2 className="text-base font-extrabold text-[#0F172A]">{zoneB.name}</h2>
              <div className="text-xs text-slate-500 font-medium">{distBKm} km from Base ({locName.split(',')[0]})</div>
            </div>
            <span className="text-sm font-extrabold px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              {zoneB.suitabilityScore}%
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-slate-500 text-[10px] font-bold uppercase">SST Gradient</div>
                <div className="font-extrabold text-[#0F172A] text-sm mt-0.5">{zoneB.sst}°C</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-slate-500 text-[10px] font-bold uppercase">Chlorophyll Bloom</div>
                <div className="font-extrabold text-teal-700 text-sm mt-0.5">{zoneB.chlorophyll} mg/m³</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-slate-500 text-[10px] font-bold uppercase">Wind Velocity</div>
                <div className="font-extrabold text-[#0F172A] text-sm mt-0.5">{zoneB.windSpeed} km/h</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-slate-500 text-[10px] font-bold uppercase">Significant Wave</div>
                <div className="font-extrabold text-[#0F172A] text-sm mt-0.5">{zoneB.waveHeight} m</div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="font-bold text-[#0F172A]">Target Pelagic Species</div>
              <p className="text-slate-600 font-medium">{zoneB.targetSpecies.join(', ')}</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-slate-500 font-bold uppercase">Est. Fuel Consumption</div>
                <div className="font-extrabold text-[#0F172A]">{zoneB.fuelEstLiters} Liters</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-slate-500 font-bold uppercase">Projected Yield</div>
                <div className="font-extrabold text-emerald-700">{zoneB.projectedCatchKg}</div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="text-[11px] font-bold text-slate-700">Recommended Departure Window</div>
              <div className="text-[#0F172A] font-semibold">{zoneB.recommendedWindow}</div>
            </div>
          </div>

          <button
            onClick={() => {
              onSelectZone(zoneB);
              onNavigateToTab('dashboard');
            }}
            className="w-full py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-[#0F172A] border border-slate-200 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-[#1677FF]" />
            <span>Select Zone B on Main Map</span>
          </button>
        </div>
      </div>
    </div>
  );
};
