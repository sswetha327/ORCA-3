import React, { useState, useMemo } from 'react';
import { SmartAlert, SmartAlertSeverity, SmartAlertType } from '../../types/smartAlert';
import { SmartAlertCard } from './SmartAlertCard';
import { useGlobalLocation } from '../../context/GlobalLocationContext';
import { PageHeader } from '../common/PageHeader';
import { 
  getSmartAlertsForLocation, 
  generateTestSmartAlert 
} from '../../data/smartAlertsData';
import { 
  AlertTriangle, 
  ShieldAlert, 
  ShieldCheck, 
  Sliders, 
  Bot, 
  Filter, 
  Search, 
  RotateCcw, 
  Sparkles, 
  PlusCircle, 
  CheckCircle2, 
  Radio, 
  Volume2, 
  VolumeX,
  Waves,
  Wind,
  Layers,
  MapPin,
  RefreshCw,
  Compass,
  Zap
} from 'lucide-react';

interface SmartAlertCenterProps {
  onNavigateToTab?: (tab: string) => void;
  onAskOrca?: (query: string) => void;
  onSelectZone?: (zoneId: string) => void;
  onOpenCompare?: (zoneAId: string, zoneBId: string) => void;
  onPreloadWhatIfScenario?: (params: any) => void;
  onFocusMapCoordinates?: (coords: { lat: number; lng: number; title: string }) => void;
  onAlertTriggeredInMission?: (alert: SmartAlert) => void;
}

export const SmartAlertCenter: React.FC<SmartAlertCenterProps> = ({
  onNavigateToTab,
  onAskOrca,
  onSelectZone,
  onOpenCompare,
  onPreloadWhatIfScenario,
  onFocusMapCoordinates,
  onAlertTriggeredInMission
}) => {
  const { 
    currentLocation, 
    locationPoint, 
    locationName, 
    oceanRegion, 
    nearestPort,
    latitude, 
    longitude, 
    inDemoCoverage 
  } = useGlobalLocation();

  const locName = locationName || currentLocation?.locationName || locationPoint?.name || 'Chennai, India';
  const regionName = oceanRegion || currentLocation?.oceanRegion || 'Bay of Bengal';
  const portName = nearestPort || currentLocation?.nearestPort || 'Kasimedu Fishing Harbour';
  const lat = latitude ?? currentLocation?.latitude ?? 13.0827;
  const lng = longitude ?? currentLocation?.longitude ?? 80.2707;

  // Base regional alerts for active location
  const baseAlerts = useMemo(() => {
    return getSmartAlertsForLocation(locName, lat, lng);
  }, [locName, lat, lng]);

  // Dynamic user-triggered simulation alerts state (per location)
  const [injectedAlerts, setInjectedAlerts] = useState<SmartAlert[]>([]);
  
  // Acknowledged alert IDs state
  const [acknowledgedIds, setAcknowledgedIds] = useState<Set<string>>(new Set());

  // Filter & Search states
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAcknowledged, setShowAcknowledged] = useState<boolean>(true);
  const [isAudioSirenActive, setIsAudioSirenActive] = useState<boolean>(false);
  const [simulationTriggerSuccess, setSimulationTriggerSuccess] = useState<string | null>(null);

  // Clear injected alerts when master location changes
  React.useEffect(() => {
    setInjectedAlerts([]);
    setSimulationTriggerSuccess(null);
  }, [locName]);

  // Combine base and injected alerts
  const allCurrentAlerts = useMemo(() => {
    const combined = [...injectedAlerts, ...baseAlerts];
    return combined.map(alert => ({
      ...alert,
      isAcknowledged: acknowledgedIds.has(alert.id)
    }));
  }, [injectedAlerts, baseAlerts, acknowledgedIds]);

  const severityWeight: Record<SmartAlertSeverity, number> = {
    'CRITICAL': 0,
    'CAUTION': 1,
    'INFORMATION': 2
  };

  const filteredAndSortedAlerts = useMemo(() => {
    return allCurrentAlerts
      .filter(alert => {
        // Severity filter
        if (selectedSeverity !== 'ALL' && alert.severity !== selectedSeverity) {
          return false;
        }
        // Category filter
        if (selectedCategory !== 'ALL' && alert.category !== selectedCategory) {
          return false;
        }
        // Acknowledged filter
        if (!showAcknowledged && alert.isAcknowledged) {
          return false;
        }
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesTitle = alert.title.toLowerCase().includes(q);
          const matchesLoc = alert.location.toLowerCase().includes(q);
          const matchesType = alert.type.toLowerCase().includes(q);
          const matchesImpact = alert.impact.toLowerCase().includes(q);
          const matchesRec = alert.recommendedAction.toLowerCase().includes(q);
          if (!matchesTitle && !matchesLoc && !matchesType && !matchesImpact && !matchesRec) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        // Unacknowledged first
        if (a.isAcknowledged !== b.isAcknowledged) {
          return a.isAcknowledged ? 1 : -1;
        }
        // Severity weight
        const diff = severityWeight[a.severity] - severityWeight[b.severity];
        if (diff !== 0) return diff;
        return a.id.localeCompare(b.id);
      });
  }, [allCurrentAlerts, selectedSeverity, selectedCategory, searchQuery, showAcknowledged]);

  // Statistics counters
  const counts = useMemo(() => {
    const critical = allCurrentAlerts.filter(a => a.severity === 'CRITICAL' && !a.isAcknowledged).length;
    const caution = allCurrentAlerts.filter(a => a.severity === 'CAUTION' && !a.isAcknowledged).length;
    const info = allCurrentAlerts.filter(a => a.severity === 'INFORMATION' && !a.isAcknowledged).length;
    const acked = allCurrentAlerts.filter(a => a.isAcknowledged).length;
    const total = allCurrentAlerts.length;
    return { critical, caution, info, acked, total };
  }, [allCurrentAlerts]);

  // Action Handlers
  const handleToggleAcknowledge = (alertId: string) => {
    setAcknowledgedIds(prev => {
      const next = new Set(prev);
      if (next.has(alertId)) {
        next.delete(alertId);
      } else {
        next.add(alertId);
      }
      return next;
    });
  };

  const handleTestScenario = (alert: SmartAlert) => {
    if (onPreloadWhatIfScenario && alert.whatIfParameters) {
      onPreloadWhatIfScenario({
        ...alert.whatIfParameters,
        sourceAlertId: alert.id,
        sourceAlertTitle: alert.title
      });
    }
    if (onNavigateToTab) {
      onNavigateToTab('what_if');
    }
  };

  const handleRecalculateRoute = (alert: SmartAlert) => {
    if (onNavigateToTab) {
      onNavigateToTab('dashboard');
    }
  };

  const handleViewOnMap = (alert: SmartAlert) => {
    if (onFocusMapCoordinates && alert.coordinates) {
      onFocusMapCoordinates({
        lat: alert.coordinates.lat,
        lng: alert.coordinates.lng,
        title: alert.title
      });
    }
    if (onNavigateToTab) {
      onNavigateToTab('explore_map');
    }
  };

  const handleViewPfz = (zoneId?: string) => {
    if (zoneId && onSelectZone) {
      onSelectZone(zoneId);
    }
    if (onNavigateToTab) {
      onNavigateToTab('fishing_zones');
    }
  };

  const handleComparePfzs = (zoneId?: string) => {
    if (onOpenCompare) {
      onOpenCompare(zoneId || 'zone-a', 'zone-b');
    } else if (onNavigateToTab) {
      onNavigateToTab('compare_zones');
    }
  };

  const handleTriggerSimulatedAlert = (type: SmartAlertType) => {
    const newAlert = generateTestSmartAlert(type, locName, lat, lng);
    setInjectedAlerts(prev => [newAlert, ...prev]);
    setSimulationTriggerSuccess(`Injected simulated alert: "${newAlert.title}" for ${locName.split(',')[0]}`);
    
    if (onAlertTriggeredInMission) {
      onAlertTriggeredInMission(newAlert);
    }

    setTimeout(() => {
      setSimulationTriggerSuccess(null);
    }, 4000);
  };

  const handleResetSimulatedAlerts = () => {
    setInjectedAlerts([]);
    setSimulationTriggerSuccess('Reset all custom simulated alert injections.');
    setTimeout(() => {
      setSimulationTriggerSuccess(null);
    }, 2500);
  };

  return (
    <div id="orca-smart-alert-center" className="flex-1 p-4 sm:p-6 space-y-5 max-w-7xl mx-auto w-full bg-[#F8FAFC]">
      {/* 1. Header Banner & Location Context */}
      <PageHeader
        title="Smart Alert Center"
        description={`Active Sector: ${locName} (${regionName}) • Nearest Port: ${portName}`}
        icon={<ShieldAlert className="w-5 h-5 text-red-600" />}
        badge="ISRO / INCOIS"
        badgeColor="bg-red-50 text-red-700 border-red-200"
        onAskOrca={onAskOrca ? () => onAskOrca(`Provide a comprehensive maritime safety briefing on active alerts in ${locName.split(',')[0]} and recommend departure advice for artisanal and mechanized boats.`) : undefined}
        actions={
          <div className="flex items-center gap-2">
            <button
              id="btn-toggle-siren"
              onClick={() => setIsAudioSirenActive(!isAudioSirenActive)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 transition-all cursor-pointer ${
                isAudioSirenActive 
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-xs animate-pulse' 
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
              title="Toggle Coastal Warning Siren Simulation"
            >
              {isAudioSirenActive ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
              <span>{isAudioSirenActive ? 'Siren Active' : 'Test Siren'}</span>
            </button>
          </div>
        }
      />

      {/* 2. Key Alert Metrics & Statistics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {/* Total Active */}
        <div 
          onClick={() => { setSelectedSeverity('ALL'); }}
          className="p-3.5 rounded-xl bg-white border border-[#E5EAF2] hover:border-[#1677FF]/50 cursor-pointer transition-all space-y-1 shadow-2xs"
        >
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Bulletins</div>
          <div className="text-xl font-extrabold text-[#0B1F3A] font-mono">{counts.total}</div>
        </div>

        {/* Critical */}
        <div 
          onClick={() => { setSelectedSeverity('CRITICAL'); }}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all space-y-1 ${
            selectedSeverity === 'CRITICAL' 
              ? 'bg-red-50 border-red-300 text-red-800' 
              : 'bg-white border-[#E5EAF2] hover:border-red-200'
          }`}
        >
          <div className="text-[10px] font-bold uppercase tracking-wider text-red-700 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            Critical
          </div>
          <div className="text-xl font-extrabold text-red-700 font-mono">{counts.critical}</div>
        </div>

        {/* Caution */}
        <div 
          onClick={() => { setSelectedSeverity('CAUTION'); }}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all space-y-1 ${
            selectedSeverity === 'CAUTION' 
              ? 'bg-amber-50 border-amber-300 text-amber-900' 
              : 'bg-white border-[#E5EAF2] hover:border-amber-200'
          }`}
        >
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            Caution
          </div>
          <div className="text-xl font-extrabold text-amber-800 font-mono">{counts.caution}</div>
        </div>

        {/* Information */}
        <div 
          onClick={() => { setSelectedSeverity('INFORMATION'); }}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all space-y-1 ${
            selectedSeverity === 'INFORMATION' 
              ? 'bg-blue-50 border-blue-300 text-[#1677FF]' 
              : 'bg-white border-[#E5EAF2] hover:border-blue-200'
          }`}
        >
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#1677FF] flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#1677FF]"></span>
            Advisory
          </div>
          <div className="text-xl font-extrabold text-[#1677FF] font-mono">{counts.info}</div>
        </div>

        {/* Acknowledged */}
        <div className="p-3.5 rounded-xl bg-white border border-[#E5EAF2] space-y-1 col-span-2 sm:col-span-1 shadow-2xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Acknowledged
          </div>
          <div className="text-xl font-extrabold text-emerald-700 font-mono">{counts.acked}</div>
        </div>
      </div>

      {/* 3. Interactive Alert Injection / Simulation Sandbox */}
      <div className="p-4 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-600" />
            <span className="text-xs font-bold text-[#0B1F3A] tracking-wide">
              Real-Time Scenario Testing Sandbox
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            Inject dynamic hazard events to verify real-time mission adaptations
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            id="btn-inject-high-wave"
            onClick={() => handleTriggerSimulatedAlert('High Wave')}
            className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Waves className="w-3.5 h-3.5 text-red-600" />
            <span>+ High Wave (1.8m)</span>
          </button>

          <button
            id="btn-inject-squall"
            onClick={() => handleTriggerSimulatedAlert('Severe Gust')}
            className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Wind className="w-3.5 h-3.5 text-amber-600" />
            <span>+ Severe Squall (46 km/h)</span>
          </button>

          <button
            id="btn-inject-pfz-shift"
            onClick={() => handleTriggerSimulatedAlert('PFZ Deterioration')}
            className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1677FF] border border-blue-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#1677FF]" />
            <span>+ PFZ Thermal Shift (+1.4°C)</span>
          </button>

          {injectedAlerts.length > 0 && (
            <button
              id="btn-reset-injected"
              onClick={handleResetSimulatedAlerts}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ml-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Injected ({injectedAlerts.length})</span>
            </button>
          )}
        </div>

        {simulationTriggerSuccess && (
          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{simulationTriggerSuccess}</span>
          </div>
        )}
      </div>

      {/* 4. Filter, Search & Display Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 rounded-xl bg-white border border-[#E5EAF2] shadow-2xs">
        {/* Severity Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {['ALL', 'CRITICAL', 'CAUTION', 'INFORMATION'].map((sev) => {
            const isSel = selectedSeverity === sev;
            return (
              <button
                key={sev}
                id={`filter-sev-${sev.toLowerCase()}`}
                onClick={() => setSelectedSeverity(sev)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isSel
                    ? sev === 'CRITICAL'
                      ? 'bg-red-50 text-red-700 border border-red-200'
                      : sev === 'CAUTION'
                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                      : sev === 'INFORMATION'
                      ? 'bg-blue-50 text-[#1677FF] border border-blue-200'
                      : 'bg-[#1677FF] text-white'
                    : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
                }`}
              >
                {sev === 'ALL' ? 'All Severities' : sev}
              </button>
            );
          })}
        </div>

        {/* Search Bar & Acknowledged Toggle */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search alert type, impact, port..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#0B1F3A] placeholder-slate-400 focus:outline-none focus:border-[#1677FF]"
            />
          </div>

          <button
            onClick={() => setShowAcknowledged(!showAcknowledged)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer shrink-0 ${
              showAcknowledged 
                ? 'bg-slate-100 text-slate-600 border-slate-200' 
                : 'bg-blue-50 text-[#1677FF] border-blue-200'
            }`}
            title="Toggle showing acknowledged alerts"
          >
            {showAcknowledged ? 'Hide Dismissed' : 'Show Dismissed'}
          </button>
        </div>
      </div>

      {/* 5. Alert Cards List */}
      <div className="space-y-4">
        {filteredAndSortedAlerts.length > 0 ? (
          filteredAndSortedAlerts.map((alert) => (
            <SmartAlertCard
              key={alert.id}
              alert={alert}
              onViewOnMap={handleViewOnMap}
              onAskOrca={onAskOrca}
              onRecalculateRoute={handleRecalculateRoute}
              onViewPfz={handleViewPfz}
              onComparePfzs={handleComparePfzs}
              onTestScenario={handleTestScenario}
              onToggleAcknowledge={handleToggleAcknowledge}
            />
          ))
        ) : (
          <div className="p-12 text-center rounded-2xl bg-white border border-[#E5EAF2] space-y-3 shadow-2xs">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-extrabold text-[#0B1F3A]">No Matching Alerts for {locName.split(',')[0]}</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto font-medium">
              All hydrodynamic conditions and marine thresholds in this sector are within nominal baseline limits.
            </p>
            <button
              onClick={() => {
                setSelectedSeverity('ALL');
                setSelectedCategory('ALL');
                setSearchQuery('');
                setShowAcknowledged(true);
              }}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0B1F3A] border border-slate-200 text-xs font-bold transition-colors cursor-pointer"
            >
              Reset Filter View
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
