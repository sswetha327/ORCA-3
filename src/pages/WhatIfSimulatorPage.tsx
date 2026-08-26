import React, { useState, useEffect, useMemo } from 'react';
import { 
  FishingZone, 
  VesselType, 
  MarineAlert,
  PlottedVesselRoute
} from '../types/marine';
import { useGlobalLocation } from '../context/GlobalLocationContext';
import { useAuth } from '../context/AuthContext';
import { getRegionalFishingZones, getRegionalAlerts } from '../data/marineData';
import { requestOrcaReasoning } from '../services/geminiReasoningService';
import { 
  evaluateWhatIfScenario, 
  createScenarioPlottedRoute,
  ScenarioInputParams, 
  BaselineConditions, 
  VESSEL_THRESHOLDS,
  AgentImpact,
  DecisionContributingFactor
} from '../utils/scenarioEngine';
import { PageHeader } from '../components/common/PageHeader';
import { 
  Sliders, 
  RotateCcw, 
  Sparkles, 
  Ship, 
  Waves, 
  Wind, 
  Thermometer, 
  Leaf, 
  Clock, 
  MapPin, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  Info,
  Fish,
  Compass,
  Zap,
  Flame,
  Activity,
  ArrowUp,
  ArrowDown,
  Minus,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Map as MapIcon,
  CheckCircle,
  HelpCircle,
  BrainCircuit,
  CloudSun
} from 'lucide-react';

interface WhatIfSimulatorPageProps {
  onNavigateToTab?: (tab: any) => void;
  onSelectZone?: (zone: FishingZone | null) => void;
  onPlotScenarioRoute?: (route: PlottedVesselRoute) => void;
  onAskOrcaScenario?: (query: string) => void;
  preloadedScenario?: Partial<ScenarioInputParams> & { sourceAlertId?: string; sourceAlertTitle?: string };
}

export const WhatIfSimulatorPage: React.FC<WhatIfSimulatorPageProps> = ({
  onNavigateToTab,
  onSelectZone,
  onPlotScenarioRoute,
  onAskOrcaScenario,
  preloadedScenario
}) => {
  // 1. Current Location Context
  const { 
    currentLocation, 
    locationPoint, 
    locationName,
    oceanRegion,
    nearestPort,
    latitude,
    longitude,
    inDemoCoverage,
    marineObservation, 
    weatherObservation
  } = useGlobalLocation();

  // Location display names
  const locName = locationName || currentLocation?.locationName || locationPoint?.name || 'Chennai, India';
  const regionName = oceanRegion || currentLocation?.oceanRegion || locationPoint?.state || 'Bay of Bengal';
  const portName = nearestPort || currentLocation?.nearestPort || 'Kasimedu Fishing Harbour';
  const lat = latitude ?? currentLocation?.latitude ?? locationPoint?.lat ?? 13.0827;
  const lng = longitude ?? currentLocation?.longitude ?? locationPoint?.lng ?? 80.2707;
  const isDemonstration = inDemoCoverage ?? (locationPoint?.inDemoCoverage ?? true);

  // Available Regional Fishing Zones for active location
  const regionalZones = useMemo(() => {
    return getRegionalFishingZones({ lat, lng });
  }, [lat, lng]);

  const activeRegionalAlerts = useMemo(() => {
    return getRegionalAlerts(locName);
  }, [locName]);

  // Baseline Extraction
  const baselineConditions: BaselineConditions = useMemo(() => {
    const sst = marineObservation?.sst?.value ?? 28.4;
    const wave = weatherObservation?.waveHeight?.value ?? 0.8;
    const wind = weatherObservation?.windSpeed?.value ?? 14;
    const gust = Math.round(wind * 1.35);
    const curr = weatherObservation?.currentSpeed?.value ?? 0.6;
    const chloro = marineObservation?.chlorophyll?.value ?? 1.82;
    const defaultZone = regionalZones[0] || {
      id: 'default-zone',
      name: `PFZ Alpha off ${locName.split(',')[0]}`,
      suitabilityScore: 91,
      recommendedWindow: '05:00 AM – 11:30 AM',
      targetSpecies: ['Yellowfin Tuna', 'Skipjack', 'Mackerel'],
      distanceKm: 28,
      lat: lat + 0.18,
      lng: lng + 0.15
    };

    return {
      sst,
      waveHeight: wave,
      windSpeed: wind,
      windGust: gust,
      currentSpeed: curr,
      chlorophyll: chloro,
      marineRisk: wave > 1.8 || wind > 30 ? 'HIGH' : wave > 1.2 || wind > 20 ? 'MODERATE' : 'LOW',
      fishingPotential: Math.round(defaultZone.suitabilityScore),
      vesselType: 'Artisanal FRP',
      selectedZone: defaultZone,
      departureTime: '05:30 AM'
    };
  }, [marineObservation, weatherObservation, regionalZones, locName, lat, lng]);

  // Simulated Scenario State (Defaulted to Baseline)
  const [waveHeight, setWaveHeight] = useState<number>(baselineConditions.waveHeight);
  const [windSpeed, setWindSpeed] = useState<number>(baselineConditions.windSpeed);
  const [windGust, setWindGust] = useState<number>(baselineConditions.windGust);
  const [sst, setSst] = useState<number>(baselineConditions.sst);
  const [chlorophyll, setChlorophyll] = useState<number>(baselineConditions.chlorophyll);
  const [vesselType, setVesselType] = useState<VesselType>(baselineConditions.vesselType);
  const [departureTime, setDepartureTime] = useState<string>(baselineConditions.departureTime);
  const [selectedZoneId, setSelectedZoneId] = useState<string>(baselineConditions.selectedZone?.id || 'zone-a');
  
  // UI Interactive States
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [isWhyDecisionOpen, setIsWhyDecisionOpen] = useState<boolean>(false);
  const [applyFeedbackMsg, setApplyFeedbackMsg] = useState<string | null>(null);

  const { user } = useAuth();
  const [isGeminiLoading, setIsGeminiLoading] = useState<boolean>(false);
  const [geminiReasoningResult, setGeminiReasoningResult] = useState<any | null>(null);

  const handleRunGeminiScenarioReasoning = async () => {
    setIsGeminiLoading(true);
    try {
      const res = await requestOrcaReasoning({
        query: `Analyze what-if scenario for ${vesselType} from ${portName} with simulated Wave: ${waveHeight.toFixed(1)}m, Wind: ${windSpeed.toFixed(0)} km/h, SST: ${sst.toFixed(1)}°C, Chlorophyll: ${chlorophyll.toFixed(2)} mg/m³, Departure: ${departureTime}.`,
        mode: 'what_if',
        location: {
          name: locName,
          basin: regionName,
          lat,
          lng,
          nearestPort: portName,
          inDemoCoverage: isDemonstration
        },
        marineObservation: {
          sst: { value: sst, label: sst > 29 ? 'Warm' : 'Optimal' },
          chlorophyll: { value: chlorophyll, status: chlorophyll > 2.0 ? 'High' : 'Moderate' },
          depth: { value: 45, unit: 'm' }
        },
        weatherObservation: {
          windSpeed: { value: windSpeed, direction: 'NE', gust: windGust },
          waveHeight: { value: waveHeight, status: waveHeight > 2.0 ? 'Rough' : 'Moderate' },
          currentSpeed: { value: baselineConditions.currentSpeed, direction: 'SW' }
        },
        selectedZone: activeZone ? {
          id: activeZone.id,
          name: activeZone.name,
          suitabilityScore: activeZone.suitabilityScore,
          targetSpecies: activeZone.targetSpecies,
          distanceKm: activeZone.distanceKm
        } : undefined,
        vessel: {
          name: vesselType,
          type: vesselType,
          waveLimit: VESSEL_THRESHOLDS[vesselType].maxWave,
          windLimit: VESSEL_THRESHOLDS[vesselType].maxWind
        },
        whatIfScenario: {
          waveHeight,
          windSpeed,
          windGust,
          sst,
          chlorophyll,
          vesselType,
          departureTime,
          activePreset
        }
      }, user?.uid);

      if (res) {
        setGeminiReasoningResult(res);
      }
    } catch (err) {
      console.warn('Failed to fetch Gemini scenario reasoning:', err);
    } finally {
      setIsGeminiLoading(false);
    }
  };

  // Sync to baseline when GlobalLocation changes
  useEffect(() => {
    setWaveHeight(baselineConditions.waveHeight);
    setWindSpeed(baselineConditions.windSpeed);
    setWindGust(baselineConditions.windGust);
    setSst(baselineConditions.sst);
    setChlorophyll(baselineConditions.chlorophyll);
    setVesselType(baselineConditions.vesselType);
    setDepartureTime(baselineConditions.departureTime);
    setSelectedZoneId(baselineConditions.selectedZone?.id || 'zone-a');
    setActivePreset(null);
  }, [baselineConditions]);

  // Sync preloaded scenario when arriving from Smart Alert Center [TEST SCENARIO]
  useEffect(() => {
    if (preloadedScenario) {
      if (preloadedScenario.waveHeight !== undefined) setWaveHeight(preloadedScenario.waveHeight);
      if (preloadedScenario.windSpeed !== undefined) setWindSpeed(preloadedScenario.windSpeed);
      if (preloadedScenario.windGust !== undefined) setWindGust(preloadedScenario.windGust);
      if (preloadedScenario.sst !== undefined) setSst(preloadedScenario.sst);
      if (preloadedScenario.chlorophyll !== undefined) setChlorophyll(preloadedScenario.chlorophyll);
      if (preloadedScenario.vesselType !== undefined) setVesselType(preloadedScenario.vesselType);
      if (preloadedScenario.departureTime !== undefined) setDepartureTime(preloadedScenario.departureTime);
      if (preloadedScenario.selectedZone?.id) setSelectedZoneId(preloadedScenario.selectedZone.id);
      if (preloadedScenario.sourceAlertTitle) {
        setApplyFeedbackMsg(`Preloaded scenario parameters from alert: "${preloadedScenario.sourceAlertTitle}"`);
        setTimeout(() => setApplyFeedbackMsg(null), 5000);
      }
    }
  }, [preloadedScenario]);

  const activeZone = useMemo(() => {
    return regionalZones.find(z => z.id === selectedZoneId) || regionalZones[0] || baselineConditions.selectedZone;
  }, [regionalZones, selectedZoneId, baselineConditions.selectedZone]);

  // Current Scenario Input
  const scenarioInput: ScenarioInputParams = useMemo(() => ({
    waveHeight,
    windSpeed,
    windGust,
    sst,
    chlorophyll,
    departureTime,
    vesselType,
    selectedZone: activeZone
  }), [waveHeight, windSpeed, windGust, sst, chlorophyll, departureTime, vesselType, activeZone]);

  // Deterministic Multi-Agent & Safety Evaluation
  const evaluation = useMemo(() => {
    return evaluateWhatIfScenario(scenarioInput, baselineConditions, activeRegionalAlerts);
  }, [scenarioInput, baselineConditions, activeRegionalAlerts]);

  // Reset to active location baseline
  const handleResetToBaseline = () => {
    setWaveHeight(baselineConditions.waveHeight);
    setWindSpeed(baselineConditions.windSpeed);
    setWindGust(baselineConditions.windGust);
    setSst(baselineConditions.sst);
    setChlorophyll(baselineConditions.chlorophyll);
    setVesselType(baselineConditions.vesselType);
    setDepartureTime(baselineConditions.departureTime);
    setSelectedZoneId(baselineConditions.selectedZone?.id || regionalZones[0]?.id || 'zone-a');
    setActivePreset(null);
    setApplyFeedbackMsg('Simulator reset to location baseline.');
    setTimeout(() => setApplyFeedbackMsg(null), 3000);
  };

  // Preset Handlers
  const handleApplyPreset = (presetName: string) => {
    setActivePreset(presetName);

    switch (presetName) {
      case 'CALM CONDITIONS':
        setWaveHeight(0.5);
        setWindSpeed(9);
        setWindGust(13);
        setSst(28.3);
        setChlorophyll(2.20);
        setDepartureTime('05:30 AM');
        break;

      case 'ROUGH SEA':
        setWaveHeight(2.4);
        setWindSpeed(34);
        setWindGust(46);
        setSst(27.4);
        setChlorophyll(1.80);
        setDepartureTime('06:00 AM');
        break;

      case 'STRONG WIND':
        setWaveHeight(1.6);
        setWindSpeed(45);
        setWindGust(60);
        setSst(28.0);
        setChlorophyll(1.65);
        setDepartureTime('07:00 AM');
        break;

      case 'STORM APPROACH':
        setWaveHeight(3.4);
        setWindSpeed(56);
        setWindGust(76);
        setSst(26.8);
        setChlorophyll(1.20);
        setDepartureTime('08:30 AM');
        break;

      case 'HIGH PRODUCTIVITY':
        setWaveHeight(0.7);
        setWindSpeed(12);
        setWindGust(16);
        setSst(28.1);
        setChlorophyll(3.40);
        setDepartureTime('05:00 AM');
        break;

      default:
        break;
    }
  };

  // Helper for generating PlottedVesselRoute
  const getScenarioRoute = (): PlottedVesselRoute => {
    const depPoint = {
      id: 'dep-point',
      name: portName,
      state: regionName,
      description: `Primary fishing harbor in ${regionName}`,
      lat,
      lng,
      inDemoCoverage: isDemonstration
    };
    return createScenarioPlottedRoute(scenarioInput, depPoint, evaluation);
  };

  // 1. Action: Apply to Voyage Planner
  const handleApplyToVoyagePlanner = () => {
    const route = getScenarioRoute();
    if (onPlotScenarioRoute) {
      onPlotScenarioRoute(route);
    }
    if (onSelectZone && activeZone) {
      onSelectZone(activeZone);
    }
    setApplyFeedbackMsg('Scenario conditions successfully applied to Voyage Planner!');
    setTimeout(() => {
      setApplyFeedbackMsg(null);
      if (onNavigateToTab) {
        onNavigateToTab('dashboard');
      }
    }, 1200);
  };

  // 2. Action: View Scenario on Map
  const handleViewScenarioOnMap = () => {
    const route = getScenarioRoute();
    if (onPlotScenarioRoute) {
      onPlotScenarioRoute(route);
    }
    if (onSelectZone && activeZone) {
      onSelectZone(activeZone);
    }
    if (onNavigateToTab) {
      onNavigateToTab('explore_map');
    }
  };

  // 3. Action: Ask ORCA About Scenario
  const handleAskOrcaAboutScenario = () => {
    const query = `Evaluate how changing wave height to ${waveHeight.toFixed(1)}m, wind speed to ${windSpeed.toFixed(0)} km/h, and SST to ${sst.toFixed(1)}°C affects my ${vesselType} voyage from ${portName} to ${activeZone?.name || 'PFZ'}.`;
    if (onAskOrcaScenario) {
      onAskOrcaScenario(query);
    } else if (onNavigateToTab) {
      onNavigateToTab('chat_orca');
    }
  };

  // Helper for delta icon
  const renderDeltaIcon = (delta: 'up' | 'down' | 'same', status: 'optimal' | 'acceptable' | 'warning' | 'critical') => {
    if (delta === 'same') {
      return <Minus className="w-3.5 h-3.5 text-slate-400" />;
    }
    const isAdverse = status === 'critical' || status === 'warning';
    if (delta === 'up') {
      return (
        <ArrowUp className={`w-3.5 h-3.5 ${isAdverse ? 'text-red-500' : 'text-emerald-600'}`} />
      );
    }
    return (
      <ArrowDown className={`w-3.5 h-3.5 ${isAdverse ? 'text-red-500' : 'text-emerald-600'}`} />
    );
  };

  // Helper for agent icon
  const renderAgentIcon = (iconName: string, status: 'favorable' | 'caution' | 'critical') => {
    const colorClass = status === 'critical' 
      ? 'text-red-600' 
      : status === 'caution' 
        ? 'text-amber-600' 
        : 'text-emerald-600';

    switch (iconName) {
      case 'ShieldCheck': return <ShieldCheck className={`w-4 h-4 ${colorClass}`} />;
      case 'Wind': return <Wind className={`w-4 h-4 ${colorClass}`} />;
      case 'Waves': return <Waves className={`w-4 h-4 ${colorClass}`} />;
      case 'Fish': return <Fish className={`w-4 h-4 ${colorClass}`} />;
      case 'Thermometer': return <Thermometer className={`w-4 h-4 ${colorClass}`} />;
      case 'Compass': return <Compass className={`w-4 h-4 ${colorClass}`} />;
      case 'BrainCircuit': return <BrainCircuit className={`w-4 h-4 ${colorClass}`} />;
      default: return <Sparkles className={`w-4 h-4 ${colorClass}`} />;
    }
  };

  // Verdict Theme styling
  const verdictTheme = useMemo(() => {
    switch (evaluation.voyageDecision.verdict) {
      case 'GO':
        return {
          cardBg: 'bg-emerald-50/70 border-emerald-200',
          badgeBg: 'bg-emerald-100 border-emerald-300 text-emerald-800',
          textTitle: 'text-emerald-900',
          icon: <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
        };
      case 'GO_WITH_CAUTION':
        return {
          cardBg: 'bg-amber-50/70 border-amber-200',
          badgeBg: 'bg-amber-100 border-amber-300 text-amber-900',
          textTitle: 'text-amber-950',
          icon: <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
        };
      case 'DO_NOT_DEPART':
      default:
        return {
          cardBg: 'bg-red-50/70 border-red-200',
          badgeBg: 'bg-red-100 border-red-300 text-red-900',
          textTitle: 'text-red-950',
          icon: <XCircle className="w-6 h-6 text-red-600 shrink-0" />
        };
    }
  }, [evaluation.voyageDecision.verdict]);

  return (
    <div id="what-if-simulator-page" className="flex-1 p-4 sm:p-6 flex flex-col gap-5 max-w-7xl mx-auto w-full bg-[#F8FAFC]">
      
      {/* 1. Header Banner */}
      <PageHeader
        title="What-If Scenario Simulator"
        description="Simulate hypothetical oceanographic shifts and test multi-agent decision boundaries in real time."
        icon={<Sliders className="w-5 h-5 text-[#1677FF]" />}
        badge="Multi-Agent Simulation"
        badgeColor="bg-blue-50 text-[#1677FF] border-blue-200"
        onAskOrca={handleAskOrcaAboutScenario}
        actions={
          <button
            id="reset-scenario-top-btn"
            onClick={handleResetToBaseline}
            className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-[#0F172A] border border-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#1677FF]" />
            <span>Reset Baseline</span>
          </button>
        }
      />

      {/* Feedback Toast Notice */}
      {applyFeedbackMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{applyFeedbackMsg}</span>
        </div>
      )}

      {/* 2. Operational Area Context Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl bg-white border border-[#E5EAF2] flex items-center gap-3 shadow-2xs">
          <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1677FF]">
            <MapPin className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Operational Area</span>
            <span className="text-xs font-bold text-[#0F172A] truncate block">{locName}</span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-white border border-[#E5EAF2] flex items-center gap-3 shadow-2xs">
          <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-100 flex items-center justify-center text-[#00A6A6]">
            <Waves className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Marine Basin</span>
            <span className="text-xs font-bold text-[#0F172A] truncate block">{regionName}</span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-white border border-[#E5EAF2] flex items-center gap-3 shadow-2xs">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
            <Ship className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Departure Port</span>
            <span className="text-xs font-bold text-[#0F172A] truncate block">{portName}</span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-white border border-[#E5EAF2] flex items-center gap-3 shadow-2xs">
          <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
            <Compass className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Coordinates</span>
            <span className="text-xs font-bold text-[#0F172A] truncate block">{lat.toFixed(4)}°N, {lng.toFixed(4)}°E</span>
          </div>
        </div>
      </div>

      {/* 3. Preset Scenarios Quick Bar */}
      <div className="p-4 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>Preset Ocean Scenarios</span>
            <span className="text-[10px] text-slate-500 font-normal">(Instant test conditions)</span>
          </div>
          {activePreset && (
            <span className="text-[10px] px-2 py-0.5 rounded bg-blue-50 text-[#1677FF] border border-blue-200 font-bold">
              Active: {activePreset}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {[
            { name: 'CALM CONDITIONS', icon: '🌊', color: 'hover:border-teal-300 hover:bg-teal-50' },
            { name: 'ROUGH SEA', icon: '⚠️', color: 'hover:border-amber-300 hover:bg-amber-50' },
            { name: 'STRONG WIND', icon: '💨', color: 'hover:border-blue-300 hover:bg-blue-50' },
            { name: 'STORM APPROACH', icon: '⛈️', color: 'hover:border-red-300 hover:bg-red-50' },
            { name: 'HIGH PRODUCTIVITY', icon: '🐟', color: 'hover:border-emerald-300 hover:bg-emerald-50' }
          ].map((preset) => (
            <button
              key={preset.name}
              onClick={() => handleApplyPreset(preset.name)}
              className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activePreset === preset.name
                  ? 'bg-[#1677FF] text-white border-[#1677FF] shadow-xs'
                  : `bg-slate-50 text-slate-700 hover:text-[#0F172A] border-slate-200 ${preset.color}`
              }`}
            >
              <span>{preset.icon}</span>
              <span className="truncate">{preset.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 4. Scenario Evaluation Timeline */}
      <div className="p-3.5 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs overflow-x-auto">
        <div className="flex items-center justify-between min-w-[620px] gap-2 text-[11px]">
          
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center text-[10px] font-bold">1</span>
            <span className="font-bold text-slate-500">BASELINE DATA</span>
          </div>
          
          <ArrowRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />

          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-blue-50 border border-blue-200 text-[#1677FF] flex items-center justify-center text-[10px] font-bold">2</span>
            <span className="font-bold text-[#1677FF]">SCENARIO SHIFT</span>
          </div>

          <ArrowRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />

          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center text-[10px] font-bold">3</span>
            <span className="font-bold text-teal-800">7-AGENT RE-EVALUATION</span>
          </div>

          <ArrowRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />

          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-purple-50 border border-purple-200 text-purple-700 flex items-center justify-center text-[10px] font-bold">4</span>
            <span className="font-bold text-purple-800">CONSENSUS ARBITRATION</span>
          </div>

          <ArrowRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />

          <div className="flex items-center gap-2">
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border ${verdictTheme.badgeBg}`}>5</span>
            <span className={`font-bold ${verdictTheme.textTitle}`}>SAFETY DECISION</span>
          </div>

        </div>
      </div>

      {/* Main Grid: Left Controls (5 cols) + Right Re-Evaluation & Decision (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* LEFT COLUMN: SCENARIO CONTROLS (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#1677FF]" />
                <h2 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider">Scenario Controls</h2>
              </div>
              <span className="text-[10px] text-slate-500 font-medium">Adjust simulated variables</span>
            </div>

            {/* Slider 1: Wave Height */}
            <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-[#0F172A] flex items-center gap-1.5">
                  <Waves className="w-3.5 h-3.5 text-[#00A6A6]" />
                  Wave Height (Significant Swell)
                </span>
                <span className={`font-mono font-bold px-2 py-0.5 rounded text-xs ${
                  waveHeight > VESSEL_THRESHOLDS[vesselType].maxSafeWaveHeight
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : waveHeight > VESSEL_THRESHOLDS[vesselType].maxSafeWaveHeight * 0.8
                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                }`}>
                  {waveHeight.toFixed(1)} m
                </span>
              </div>
              <input
                id="scenario-wave-height-slider"
                type="range"
                min="0.2"
                max="4.5"
                step="0.1"
                value={waveHeight}
                onChange={(e) => {
                  setWaveHeight(parseFloat(e.target.value));
                  setActivePreset(null);
                }}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#1677FF]"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>0.2m (Calm)</span>
                <span className="font-medium text-slate-700">{vesselType} limit: {VESSEL_THRESHOLDS[vesselType].maxSafeWaveHeight}m</span>
                <span>4.5m (Severe)</span>
              </div>
            </div>

            {/* Slider 2: Wind Speed */}
            <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-[#0F172A] flex items-center gap-1.5">
                  <Wind className="w-3.5 h-3.5 text-blue-600" />
                  Wind Speed
                </span>
                <span className={`font-mono font-bold px-2 py-0.5 rounded text-xs ${
                  windSpeed > VESSEL_THRESHOLDS[vesselType].maxSafeWindSpeed
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-blue-50 text-[#1677FF] border border-blue-200'
                }`}>
                  {windSpeed.toFixed(0)} km/h
                </span>
              </div>
              <input
                id="scenario-wind-speed-slider"
                type="range"
                min="2"
                max="65"
                step="1"
                value={windSpeed}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setWindSpeed(val);
                  if (windGust < val * 1.2) {
                    setWindGust(Math.round(val * 1.35));
                  }
                  setActivePreset(null);
                }}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#1677FF]"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>2 km/h</span>
                <span className="font-medium text-slate-700">Limit: {VESSEL_THRESHOLDS[vesselType].maxSafeWindSpeed} km/h</span>
                <span>65 km/h</span>
              </div>
            </div>

            {/* Slider 3: Wind Gust */}
            <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-[#0F172A] flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-600" />
                  Wind Gust (Peak Squall)
                </span>
                <span className="font-mono font-bold px-2 py-0.5 rounded text-xs bg-white text-slate-800 border border-slate-200">
                  {windGust.toFixed(0)} km/h
                </span>
              </div>
              <input
                id="scenario-wind-gust-slider"
                type="range"
                min="5"
                max="85"
                step="1"
                value={windGust}
                onChange={(e) => {
                  setWindGust(parseFloat(e.target.value));
                  setActivePreset(null);
                }}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#1677FF]"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>5 km/h</span>
                <span>Peak Gust Hazard: &gt; {VESSEL_THRESHOLDS[vesselType].maxSafeWindGust} km/h</span>
                <span>85 km/h</span>
              </div>
            </div>

            {/* Slider 4: Sea Surface Temperature (SST) */}
            <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-[#0F172A] flex items-center gap-1.5">
                  <Thermometer className="w-3.5 h-3.5 text-red-600" />
                  Sea Surface Temp (SST)
                </span>
                <span className="font-mono font-bold px-2 py-0.5 rounded text-xs bg-white text-red-700 border border-slate-200">
                  {sst.toFixed(1)} °C
                </span>
              </div>
              <input
                id="scenario-sst-slider"
                type="range"
                min="22.0"
                max="34.0"
                step="0.1"
                value={sst}
                onChange={(e) => {
                  setSst(parseFloat(e.target.value));
                  setActivePreset(null);
                }}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#1677FF]"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>22.0°C</span>
                <span>Optimal Habitat: 27.2°C – 29.2°C</span>
                <span>34.0°C</span>
              </div>
            </div>

            {/* Slider 5: Chlorophyll-a */}
            <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-[#0F172A] flex items-center gap-1.5">
                  <Leaf className="w-3.5 h-3.5 text-emerald-600" />
                  Chlorophyll-a
                </span>
                <span className="font-mono font-bold px-2 py-0.5 rounded text-xs bg-white text-emerald-700 border border-slate-200">
                  {chlorophyll.toFixed(2)} mg/m³
                </span>
              </div>
              <input
                id="scenario-chlorophyll-slider"
                type="range"
                min="0.10"
                max="5.00"
                step="0.05"
                value={chlorophyll}
                onChange={(e) => {
                  setChlorophyll(parseFloat(e.target.value));
                  setActivePreset(null);
                }}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#1677FF]"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>0.10 mg/m³</span>
                <span>Plankton Bloom: &gt; 2.0 mg/m³</span>
                <span>5.00 mg/m³</span>
              </div>
            </div>

            {/* Selectors: Vessel Type, Departure Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                  <Ship className="w-3 h-3 text-[#1677FF]" />
                  Vessel Class
                </label>
                <select
                  id="scenario-vessel-type-select"
                  value={vesselType}
                  onChange={(e) => setVesselType(e.target.value as VesselType)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[#0F172A] text-xs font-semibold focus:border-[#1677FF] focus:outline-none cursor-pointer"
                >
                  <option value="Artisanal FRP">Artisanal FRP (Max wave: 1.2m)</option>
                  <option value="Mechanized Trawler">Mechanized Trawler (Max wave: 2.2m)</option>
                  <option value="Longliner">Longliner (Max wave: 2.8m)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-teal-600" />
                  Departure Time
                </label>
                <select
                  id="scenario-departure-time-select"
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[#0F172A] text-xs font-semibold focus:border-[#1677FF] focus:outline-none cursor-pointer"
                >
                  <option value="04:30 AM">04:30 AM (Dawn Low Swell)</option>
                  <option value="05:30 AM">05:30 AM (Standard Departure)</option>
                  <option value="07:00 AM">07:00 AM (Morning Transit)</option>
                  <option value="09:30 AM">09:30 AM (Mid-Morning)</option>
                  <option value="01:30 PM">01:30 PM (Thermal Sea Breeze)</option>
                  <option value="05:00 PM">05:00 PM (Dusk Run)</option>
                  <option value="09:00 PM">09:00 PM (Night Voyage)</option>
                </select>
              </div>
            </div>

            {/* Target PFZ Selector */}
            <div className="space-y-1 pt-1">
              <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                <Fish className="w-3 h-3 text-emerald-600" />
                Target Fishing Zone (PFZ)
              </label>
              <select
                id="scenario-target-zone-select"
                value={selectedZoneId}
                onChange={(e) => {
                  setSelectedZoneId(e.target.value);
                  const z = regionalZones.find(item => item.id === e.target.value);
                  if (z && onSelectZone) onSelectZone(z);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[#0F172A] text-xs font-semibold focus:border-[#1677FF] focus:outline-none cursor-pointer truncate"
              >
                {regionalZones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name} ({z.suitabilityScore}% Score, {z.targetSpecies.slice(0, 2).join(', ')})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Action Navigation Bar */}
          <div className="p-4 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs space-y-2.5">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">
              Scenario Integrations
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                id="apply-to-voyage-planner-btn"
                onClick={handleApplyToVoyagePlanner}
                className="w-full px-3 py-2.5 rounded-xl bg-[#1677FF] hover:bg-[#1677FF]/90 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
              >
                <Ship className="w-3.5 h-3.5" />
                <span>Apply to Planner</span>
              </button>

              <button
                id="view-scenario-on-map-btn"
                onClick={handleViewScenarioOnMap}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[#0F172A] text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <MapIcon className="w-3.5 h-3.5 text-[#1677FF]" />
                <span>View on Map</span>
              </button>
            </div>

            <button
              id="live-gemini-scenario-reasoning-btn"
              onClick={handleRunGeminiScenarioReasoning}
              disabled={isGeminiLoading}
              className="w-full px-3 py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-800 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs disabled:opacity-50"
            >
              {isGeminiLoading ? (
                <>
                  <Zap className="w-3.5 h-3.5 text-purple-600 animate-spin" />
                  <span>Synthesizing Scenario with Gemini 3.7 Flash...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-purple-600 animate-pulse" />
                  <span>Deep Gemini AI Scenario Reasoning</span>
                </>
              )}
            </button>

            <button
              id="ask-orca-scenario-btn"
              onClick={handleAskOrcaAboutScenario}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#1677FF]" />
              <span>Ask ORCA in Assistant Chat</span>
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: RE-EVALUATION & DECISION (7 cols) */}
        <div className="lg:col-span-7 space-y-4">

          {/* LIVE GEMINI AI SCENARIO SYNTHESIS CARD */}
          {geminiReasoningResult && (
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3.5 animate-fadeIn">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-purple-50 text-purple-700">
                    <Sparkles className="w-4 h-4 text-purple-600 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">
                      LIVE AI SCENARIO SYNTHESIS
                    </span>
                    <h3 className="text-sm font-extrabold text-[#0F172A]">
                      Gemini 3.7 Flash Marine Analysis
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-black border ${
                    geminiReasoningResult.decision === 'GO'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : geminiReasoningResult.decision === 'CAUTION'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-red-50 text-red-800 border-red-200'
                  }`}>
                    {geminiReasoningResult.decision || 'CAUTION'}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-mono font-bold">
                    {geminiReasoningResult.confidence || 93}% Confidence
                  </span>
                </div>
              </div>

              {/* Conversational Explanation */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed font-medium">
                <p>{geminiReasoningResult.summary || geminiReasoningResult.conversationalAnswer}</p>
              </div>

              {/* Key Factors & Recommendations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {geminiReasoningResult.keyFactors && geminiReasoningResult.keyFactors.length > 0 && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Key Nautical Factors</span>
                    <ul className="space-y-1 text-slate-700 list-disc list-inside">
                      {geminiReasoningResult.keyFactors.map((f: string, i: number) => (
                        <li key={i} className="truncate">{f}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {geminiReasoningResult.recommendations && geminiReasoningResult.recommendations.length > 0 && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">AI Recommendations</span>
                    <ul className="space-y-1 text-slate-700 list-disc list-inside">
                      {geminiReasoningResult.recommendations.map((r: string, i: number) => (
                        <li key={i} className="truncate">{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Safe vs Avoid Windows */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div className="flex items-center gap-1.5 text-emerald-800 font-medium">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  <span><strong>Optimal Window:</strong> {geminiReasoningResult.recommendedWindow || '05:00 AM – 11:30 AM'}</span>
                </div>
                {geminiReasoningResult.avoidWindow && (
                  <div className="flex items-center gap-1.5 text-amber-800 font-medium">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    <span><strong>Avoid:</strong> {geminiReasoningResult.avoidWindow}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VOYAGE DECISION RE-EVALUATION HERO CARD */}
          <div className={`p-5 rounded-2xl border ${verdictTheme.cardBg} transition-all space-y-4 shadow-2xs`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/60">
              <div className="flex items-center gap-3">
                {verdictTheme.icon}
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">
                    ORCA SAFETY-AWARE VOYAGE DECISION
                  </span>
                  <h3 className={`text-base font-extrabold tracking-wide ${verdictTheme.textTitle}`}>
                    {evaluation.voyageDecision.verdictTitle}
                  </h3>
                </div>
              </div>

              <span className={`px-3 py-1 rounded-full text-xs font-extrabold border self-start sm:self-center ${verdictTheme.badgeBg}`}>
                {evaluation.voyageDecision.verdictBadge}
              </span>
            </div>

            {/* Primary Dynamic Reason */}
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                <Info className="w-3.5 h-3.5 text-[#1677FF]" />
                <span>Primary Deterministic Factor</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed font-medium">
                {evaluation.voyageDecision.primaryReason}
              </p>
            </div>

            {/* Actionable Advice & Recommended Window */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1 shadow-2xs">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">
                  Action Advice
                </span>
                <p className="text-xs text-[#0F172A] font-medium leading-snug">
                  {evaluation.voyageDecision.actionAdvice}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1 shadow-2xs">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">
                  Recommended Window
                </span>
                <p className="text-xs text-[#0F172A] font-medium leading-snug">
                  {evaluation.recommendedFishingWindow}
                </p>
              </div>
            </div>

            {/* Expandable "Why this decision?" Accordion */}
            <div className="pt-1 border-t border-slate-200/60">
              <button
                id="toggle-why-decision-btn"
                onClick={() => setIsWhyDecisionOpen(!isWhyDecisionOpen)}
                className="w-full flex items-center justify-between py-2 px-1 text-xs font-bold text-slate-600 hover:text-[#0F172A] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-[#1677FF]" />
                  <span>WHY THIS DECISION? (Key Contributing Factors)</span>
                </span>
                {isWhyDecisionOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {isWhyDecisionOpen && (
                <div className="mt-2 p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5 animate-in fade-in shadow-2xs">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">
                    Contributing Factors Breakdown
                  </span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {evaluation.contributingFactors.map((factor, idx) => (
                      <div 
                        key={idx}
                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                          factor.status === 'danger'
                            ? 'bg-red-50 border-red-200 text-red-800'
                            : factor.status === 'caution'
                              ? 'bg-amber-50 border-amber-200 text-amber-800'
                              : 'bg-slate-50 border-slate-200 text-[#0F172A]'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="text-[10px] text-slate-500 block font-medium">{factor.parameter}</span>
                          <span className="font-mono font-bold truncate block">{factor.metric}</span>
                        </div>
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded shrink-0 ${
                          factor.status === 'danger'
                            ? 'bg-red-100 text-red-700'
                            : factor.status === 'caution'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {factor.statusText}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 7-AGENT IMPACT ANALYSIS ("ORCA RE-EVALUATION" SECTION) */}
          <div className="p-4 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-4 h-4 text-[#1677FF]" />
                <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                  ORCA RE-EVALUATION: 7-AGENT IMPACT ANALYSIS
                </h3>
              </div>
              <span className="text-[10px] text-slate-500 font-medium">Cross-domain agent consensus</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {evaluation.agentImpacts.map((agent) => (
                <div 
                  key={agent.id}
                  className={`p-3 rounded-xl border flex flex-col justify-between gap-2 transition-all ${
                    agent.status === 'critical'
                      ? 'bg-red-50/70 border-red-200'
                      : agent.status === 'caution'
                        ? 'bg-amber-50/70 border-amber-200'
                        : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
                        {renderAgentIcon(agent.iconName, agent.status)}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#0F172A] uppercase tracking-wide">
                          {agent.name}
                        </h4>
                        <span className="text-[10px] text-slate-500 block">{agent.role}</span>
                      </div>
                    </div>

                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-white text-[#1677FF] border border-slate-200 shrink-0">
                      {agent.confidence}% Conf.
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[11px] font-bold ${
                        agent.status === 'critical'
                          ? 'text-red-700'
                          : agent.status === 'caution'
                            ? 'text-amber-800'
                            : 'text-emerald-700'
                      }`}>
                        {agent.statusBadge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-700 leading-relaxed font-medium">
                      {agent.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SIDE-BY-SIDE COMPARISON TABLE: BASELINE VS SCENARIO */}
          <div className="p-4 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                <Activity className="w-4 h-4 text-[#1677FF]" />
                <span>Baseline vs. Scenario Comparison</span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium">Demonstration vs. Simulated</span>
            </div>

            {/* Table Header */}
            <div className="grid grid-cols-12 text-[11px] font-bold text-slate-500 px-3 py-1.5 bg-slate-50 rounded-xl border border-slate-200">
              <div className="col-span-4">Parameter</div>
              <div className="col-span-3 text-center">Baseline</div>
              <div className="col-span-2 text-center">Delta</div>
              <div className="col-span-3 text-right">Scenario</div>
            </div>

            {/* Comparison Rows */}
            <div className="space-y-1.5">
              {evaluation.factors.map((factor, idx) => (
                <div 
                  key={idx}
                  className={`grid grid-cols-12 items-center text-xs px-3 py-2 rounded-xl border transition-colors ${
                    factor.isChanged
                      ? 'bg-blue-50/30 border-slate-200'
                      : 'bg-white hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="col-span-4 flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-[#0F172A]">{factor.label}</span>
                      {factor.isChanged && (
                        <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-blue-50 text-[#1677FF] border border-slate-200">
                          MODIFIED
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 truncate">{factor.explanation}</span>
                  </div>

                  <div className="col-span-3 text-center font-mono text-slate-600 font-medium">
                    {factor.baselineValue}
                  </div>

                  <div className="col-span-2 flex items-center justify-center gap-1">
                    {renderDeltaIcon(factor.delta, factor.status)}
                  </div>

                  <div className="col-span-3 text-right font-mono font-bold">
                    <span className={`px-2 py-0.5 rounded text-xs inline-block ${
                      factor.status === 'critical'
                        ? 'bg-red-50 text-red-700 border border-red-200'
                        : factor.status === 'warning'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    }`}>
                      {factor.scenarioValue}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SIMULATED VESSEL SAFETY ENVELOPE SUMMARY */}
          <div className="p-4 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Ship className="w-4 h-4 text-[#1677FF]" />
                <span className="text-xs font-bold text-[#0F172A]">
                  {vesselType} Capacity: {(evaluation.vesselSafety.waveRatio * 100).toFixed(0)}% Wave Load
                </span>
              </div>
              <p className="text-xs text-slate-600 max-w-md leading-snug font-medium">
                {evaluation.vesselSafety.summary}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleResetToBaseline}
                className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-[#0F172A] border border-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#1677FF]" />
                <span>Reset</span>
              </button>

              <button
                onClick={handleApplyToVoyagePlanner}
                className="px-3 py-1.5 rounded-xl bg-[#1677FF] hover:bg-[#1677FF]/90 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                <span>Apply to Planner</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* 5. Data Honesty Footer */}
      <div className="p-3.5 rounded-xl bg-white border border-[#E5EAF2] text-xs text-slate-500 flex items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-[#1677FF] shrink-0" />
          <span>
            <strong className="text-[#0F172A]">WHAT-IF SIMULATION NOTICE:</strong> Scenario values are simulated and are not live observations. Re-evaluations are computed deterministically using standard vessel stability criteria and demonstration baseline data.
          </span>
        </div>
        <span className="text-[10px] text-slate-400 font-semibold shrink-0 hidden sm:inline">
          ISRO Demonstration Protocol
        </span>
      </div>

    </div>
  );
};
