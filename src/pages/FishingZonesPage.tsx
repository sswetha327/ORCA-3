import React, { useState, useEffect } from 'react';
import { FishingZone, LocationPoint } from '../types/marine';
import { useGlobalLocation } from '../context/GlobalLocationContext';
import { IncoisPfzAdvisory } from '../types/pfz';
import { PageHeader } from '../components/common/PageHeader';
import { 
  Fish, 
  Sparkles, 
  Scale, 
  MapPin, 
  Thermometer, 
  Leaf, 
  Activity, 
  AlertTriangle, 
  RefreshCw,
  Search,
  CheckCircle2,
  Navigation,
  Compass,
  Anchor,
  Layers,
  Database
} from 'lucide-react';

interface FishingZonesPageProps {
  selectedLocation: LocationPoint;
  selectedZone: FishingZone | null;
  onSelectZone: (zone: FishingZone | null) => void;
  onNavigateToTab: (tabId: any) => void;
  onAskOrca: (query: string) => void;
  onCompareZone: (zoneAId: string, zoneBId: string) => void;
}

export const FishingZonesPage: React.FC<FishingZonesPageProps> = ({
  selectedLocation,
  selectedZone,
  onSelectZone,
  onNavigateToTab,
  onAskOrca,
  onCompareZone
}) => {
  const {
    pfzPayload,
    pfzStatus,
    pfzZones,
    isRefreshingPfz,
    refreshPfzData,
    lastPfzRefreshedAt,
    oceanColorPayload,
    oceanColorStatus,
    isRefreshingOceanColor,
    refreshOceanColorData
  } = useGlobalLocation();

  const [activeTierFilter, setActiveTierFilter] = useState<string>('all');
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [viewMode, setViewMode] = useState<'zones' | 'advisories'>('zones');
  
  const activeLocationZones = pfzZones && pfzZones.length > 0 ? pfzZones : [];

  const [activeDetailZone, setActiveDetailZone] = useState<FishingZone>(
    selectedZone || activeLocationZones[0] || ({} as FishingZone)
  );

  useEffect(() => {
    if (selectedZone) {
      setActiveDetailZone(selectedZone);
    } else if (activeLocationZones.length > 0) {
      setActiveDetailZone(activeLocationZones[0]);
    }
  }, [selectedZone, activeLocationZones]);

  const filteredZones = activeLocationZones.filter((z) => {
    if (!z) return false;
    const matchesTier = activeTierFilter === 'all' || 
      (activeTierFilter === 'high' && z.suitabilityScore >= 80) ||
      (activeTierFilter === 'medium' && z.suitabilityScore >= 65 && z.suitabilityScore < 80) ||
      (activeTierFilter === 'caution' && z.suitabilityScore < 65);

    const matchesSearch = (z.name || '').toLowerCase().includes(searchFilter.toLowerCase()) ||
      (z.targetSpecies || []).some((s) => s.toLowerCase().includes(searchFilter.toLowerCase())) ||
      (z.code || '').toLowerCase().includes(searchFilter.toLowerCase()) ||
      (z.summary || '').toLowerCase().includes(searchFilter.toLowerCase());

    return matchesTier && matchesSearch;
  });

  const rawAdvisories: IncoisPfzAdvisory[] = pfzPayload?.advisories || [];
  const filteredAdvisories = rawAdvisories.filter((adv) => {
    if (!searchFilter) return true;
    const q = searchFilter.toLowerCase();
    return (
      adv.landingCenter.toLowerCase().includes(q) ||
      adv.district.toLowerCase().includes(q) ||
      adv.sector.toLowerCase().includes(q) ||
      adv.direction.toLowerCase().includes(q)
    );
  });

  const locName = selectedLocation?.name || 'Chennai, India';
  const sectorName = pfzPayload?.sector || 'COASTAL SECTOR';
  const forecastFormatted = pfzPayload?.forecastDate ? new Date(pfzPayload.forecastDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Operational Daily Cycle';
  const validityFormatted = pfzPayload?.validityDate ? new Date(pfzPayload.validityDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Next 24–48 Hours';

  return (
    <div id="orca-fishing-zones-page" className="flex-1 p-4 md:p-6 space-y-5 bg-[#F8FAFC]">
      {/* Top Header Banner */}
      <PageHeader
        title="Potential Fishing Zones (PFZ)"
        description={`INCOIS GeoServer WFS & Oceansat-3 chlorophyll bloom analysis for ${sectorName}`}
        icon={<Fish className="w-5 h-5 text-[#00A896]" />}
        badge="INCOIS WFS"
        badgeColor="bg-teal-50 text-teal-700 border-teal-200"
        onRefresh={() => {
          refreshPfzData();
          refreshOceanColorData();
        }}
        isRefreshing={isRefreshingPfz || isRefreshingOceanColor}
        onAskOrca={() => {
          onAskOrca(`Analyze active potential fishing zones off ${locName.split(',')[0]} and suggest optimal target locations.`);
          onNavigateToTab('chat_orca');
        }}
        actions={
          <div className="flex items-center gap-2">
            <div className="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
              <span>{pfzStatus}</span>
            </div>
          </div>
        }
      />

      {/* Official INCOIS Advisory Metadata Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-xl bg-white border border-[#E5EAF2] shadow-2xs">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">PFZ Advisory Forecast</div>
          <div className="text-xs font-extrabold text-[#0F172A] mt-0.5">{forecastFormatted}</div>
        </div>
        <div className="p-3.5 rounded-xl bg-white border border-[#E5EAF2] shadow-2xs">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">PFZ Valid Until</div>
          <div className="text-xs font-extrabold text-[#1677FF] mt-0.5">{validityFormatted}</div>
        </div>
        <div className="p-3.5 rounded-xl bg-white border border-[#E5EAF2] shadow-2xs">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Chlorophyll-a (ERDDAP)</div>
          <div className="text-xs font-extrabold text-teal-700 mt-0.5">
            {oceanColorPayload ? `${oceanColorPayload.chlorophyll.toFixed(2)} ${oceanColorPayload.unit}` : '--'}
          </div>
          <div className="text-[9px] text-slate-500 truncate font-medium">
            {oceanColorPayload?.dataset || 'incois_oceansat2_datasets'}
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-white border border-[#E5EAF2] shadow-2xs">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Monitored Landing Centers</div>
          <div className="text-xs font-extrabold text-[#0F172A] mt-0.5">{pfzPayload?.totalLandingCenters || rawAdvisories.length} Coastal Ports</div>
        </div>
        <div className="p-3.5 rounded-xl bg-white border border-[#E5EAF2] shadow-2xs">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Active PFZ Vectors</div>
          <div className="text-xs font-extrabold text-emerald-700 mt-0.5">{pfzPayload?.activeAdvisoriesCount || 0} Declared Zones</div>
        </div>
      </div>

      {/* Notice Banner */}
      {pfzPayload?.notice && (
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium">
          <Database className="w-4 h-4 text-[#1677FF] shrink-0" />
          <span>{pfzPayload.notice}</span>
        </div>
      )}

      {/* Filter, View Toggle, and Search Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Left: View Mode Toggle & Tier Filter */}
        <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-auto">
          {/* View Switcher */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-slate-200 shadow-2xs">
            <button
              onClick={() => setViewMode('zones')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'zones'
                  ? 'bg-[#1677FF] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-50'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Target PFZ Zones ({filteredZones.length})</span>
            </button>
            <button
              onClick={() => setViewMode('advisories')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'advisories'
                  ? 'bg-[#1677FF] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-50'
              }`}
            >
              <Anchor className="w-3.5 h-3.5" />
              <span>Landing Centers ({filteredAdvisories.length})</span>
            </button>
          </div>

          {/* Tier Filter Tabs (shown in zones view) */}
          {viewMode === 'zones' && (
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-slate-200 shadow-2xs">
              <button
                onClick={() => setActiveTierFilter('all')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTierFilter === 'all' ? 'bg-slate-100 text-[#0F172A]' : 'text-slate-500 hover:text-[#0F172A]'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setActiveTierFilter('high')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTierFilter === 'high' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'text-slate-500 hover:text-emerald-700'
                }`}
              >
                High (≥80%)
              </button>
              <button
                onClick={() => setActiveTierFilter('medium')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTierFilter === 'medium' ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'text-slate-500 hover:text-amber-700'
                }`}
              >
                Medium
              </button>
            </div>
          )}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder={viewMode === 'zones' ? "Filter zones, species..." : "Search landing center, district..."}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-xs text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#1677FF] transition-all shadow-2xs"
          />
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'zones' ? (
        /* Standard Zones Grid + Detailed Inspector */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Zones List (7 Cols) */}
          <div className="lg:col-span-7 space-y-3">
            {filteredZones.map((zone) => {
              const isSelected = activeDetailZone.id === zone.id;

              return (
                <div
                  key={zone.id}
                  id={`pfz-card-${zone.id}`}
                  onClick={() => {
                    setActiveDetailZone(zone);
                    onSelectZone(zone);
                  }}
                  className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                    isSelected 
                      ? 'bg-blue-50/40 border-[#1677FF] shadow-xs' 
                      : 'bg-white hover:bg-slate-50/80 border-[#E5EAF2] shadow-2xs'
                  }`}
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-[#0F172A]">{zone.name}</span>
                        <span className="text-[10px] font-mono text-[#1677FF] bg-blue-50 px-2 py-0.5 rounded border border-blue-100 font-bold">
                          {zone.code}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 font-medium flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#1677FF]" />
                        <span>{zone.distanceFromChennaiKm} km from Base ({locName.split(',')[0]})</span>
                        <span>•</span>
                        <span>Depth: {zone.depthMeters}m</span>
                      </div>
                    </div>

                    {/* Suitability Badge */}
                    <div className={`px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1.5 border ${
                      zone.tier === 'High Potential' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      zone.tier === 'Medium Potential' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                      'bg-red-50 text-red-700 border-red-200'
                    }`}>
                      <span>{zone.suitabilityScore}%</span>
                      <span className="text-[10px] font-normal hidden sm:inline">• {zone.tier}</span>
                    </div>
                  </div>

                  {/* Summary / Advisory */}
                  <p className="text-xs text-slate-600 mb-2.5 line-clamp-2 leading-relaxed">
                    {zone.summary}
                  </p>

                  {/* Target Species Chips */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-3">
                    <span className="text-[11px] text-slate-500 font-medium">Target Species:</span>
                    {zone.targetSpecies.map((sp) => (
                      <span key={sp} className="text-[11px] px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-slate-700 font-medium">
                        {sp}
                      </span>
                    ))}
                  </div>

                  {/* Quick Marine Stats Row */}
                  <div className="grid grid-cols-4 gap-2 text-center text-xs py-2 px-3 rounded-xl bg-slate-50 border border-slate-200 mb-3">
                    <div>
                      <div className="text-[10px] text-slate-500 font-semibold">SST</div>
                      <div className="font-extrabold text-[#0F172A]">{zone.sst}°C</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-semibold">Chlorophyll</div>
                      <div className="font-extrabold text-teal-700">{zone.chlorophyll}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-semibold">Wind</div>
                      <div className="font-extrabold text-slate-700">{zone.windSpeed} km/h</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-semibold">Wave</div>
                      <div className="font-extrabold text-[#1677FF]">{zone.waveHeight}m</div>
                    </div>
                  </div>

                  {/* Card Action Buttons */}
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="text-slate-500 text-[11px]">
                      Window: <strong className="text-[#0F172A]">{zone.recommendedWindow}</strong>
                    </span>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onAskOrca(`Analyze official INCOIS PFZ advisory and fishing prospects for ${zone.name}`);
                          onNavigateToTab('chat_orca');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                        <span>Ask ORCA</span>
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectZone(zone);
                          onNavigateToTab('dashboard');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 text-[#0F172A] font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer border border-slate-200"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#1677FF]" />
                        <span>View on Map</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Detailed Zone Inspector (5 Cols) */}
          <div className="lg:col-span-5">
            <div className="sticky top-6 p-5 rounded-2xl bg-white border border-[#E5EAF2] shadow-sm space-y-5">
              {/* Header */}
              <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1677FF]">Selected Fishing Ground</span>
                  <h2 className="text-lg font-black text-[#0F172A]">{activeDetailZone.name || 'Select a PFZ'}</h2>
                  <p className="text-xs text-slate-500 font-mono">
                    Target Fix: {activeDetailZone.lat ? activeDetailZone.lat.toFixed(4) : '--'}°N, {activeDetailZone.lng ? activeDetailZone.lng.toFixed(4) : '--'}°E
                  </p>
                </div>

                <span className={`text-xs font-black px-3 py-1 rounded-full border ${
                  activeDetailZone.tier === 'High Potential' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                  'bg-slate-100 text-slate-700 border-slate-200'
                }`}>
                  {activeDetailZone.suitabilityScore || 85}% Potential
                </span>
              </div>

              {/* Scientific Evidence Breakdown */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">Multi-Sensor Ocean Evidence</h4>
                <div className="space-y-2 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="font-bold text-amber-700 flex items-center gap-1.5">
                      <Thermometer className="w-3.5 h-3.5 text-amber-600" />
                      <span>Thermal Front Signature</span>
                    </div>
                    <p className="text-slate-600 text-[11px] font-medium">{activeDetailZone.evidence?.thermalFront || 'INCOIS Satellite SST Gradient'}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="font-bold text-teal-700 flex items-center gap-1.5">
                      <Leaf className="w-3.5 h-3.5 text-teal-600" />
                      <span>Chlorophyll Bloom Intensity</span>
                    </div>
                    <p className="text-slate-600 text-[11px] font-medium">{activeDetailZone.evidence?.bloomIntensity || 'Oceansat-3 OCM Chlorophyll Convergence'}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="font-bold text-[#1677FF] flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-[#1677FF]" />
                      <span>Ocean Vortex & Current Eddy</span>
                    </div>
                    <p className="text-slate-600 text-[11px] font-medium">{activeDetailZone.evidence?.oceanEddy || 'Bathymetric Shelf Contour Convergence'}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <button
                  onClick={() => {
                    onSelectZone(activeDetailZone);
                    onNavigateToTab('dashboard');
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#1677FF] hover:bg-blue-600 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Lock on Map & Plot Route</span>
                </button>

                <button
                  onClick={() => {
                    const comparisonTarget = activeLocationZones.find((z) => z.id !== activeDetailZone.id) || activeLocationZones[0];
                    onCompareZone(comparisonTarget ? comparisonTarget.id : 'zone-a', activeDetailZone.id);
                    onNavigateToTab('compare_zones');
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 text-[#0F172A] font-bold text-xs border border-slate-200 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Scale className="w-4 h-4 text-[#1677FF]" />
                  <span>Compare against Regional Benchmark</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Official INCOIS Landing Center Advisories Table */
        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                <Anchor className="w-4 h-4 text-[#1677FF]" />
                <span>INCOIS Landing Center Advisory Vectors — {sectorName}</span>
              </h3>
              <span className="text-xs text-slate-500 font-medium">
                Showing {filteredAdvisories.length} Landing Centers
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                    <th className="py-2.5 px-3">Landing Center</th>
                    <th className="py-2.5 px-3">District</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Direction & Bearing</th>
                    <th className="py-2.5 px-3">Distance Range</th>
                    <th className="py-2.5 px-3">Depth Range</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAdvisories.slice(0, 30).map((adv) => {
                    const isActive = adv.status === 'YES';
                    return (
                      <tr key={adv.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-2.5 px-3 font-bold text-[#0F172A]">
                          {adv.landingCenter}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 font-medium">{adv.district}</td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}>
                            {isActive ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : null}
                            <span>{isActive ? 'PFZ ACTIVE' : 'NO ADVISORY'}</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[#0F172A] font-semibold">
                          {adv.bearing > 0 ? `${adv.direction} (${adv.bearing}°)` : 'Offshore'}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 font-medium">
                          {adv.distanceToKm > 0 ? `${adv.distanceFromKm} – ${adv.distanceToKm} km` : 'Coastal'}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 font-medium">
                          {adv.depthToM > 0 ? `${adv.depthFromM} – ${adv.depthToM} m` : 'Nearshore'}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => {
                              onAskOrca(`Explain INCOIS PFZ advisory for ${adv.landingCenter} in ${adv.sector}: direction ${adv.direction}, bearing ${adv.bearing}°, distance ${adv.distanceFromKm}–${adv.distanceToKm} km`);
                              onNavigateToTab('chat_orca');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-bold text-[11px] transition-colors cursor-pointer"
                          >
                            Ask ORCA
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
