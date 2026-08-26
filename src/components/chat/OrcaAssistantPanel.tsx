import React, { useState, useRef, useEffect } from 'react';
import { 
  AIRecommendation, 
  AgentType, 
  AgentStage, 
  LocationPoint,
  FishingZone
} from '../../types/marine';
import { COASTAL_LOCATIONS } from '../../data/marineData';
import { 
  runCollaborativeAgentPipeline, 
  AGENT_DEFINITIONS,
  detectIntent 
} from '../../agents/collaborativeEngine';
import { useGlobalLocation } from '../../context/GlobalLocationContext';
import { useAuth } from '../../context/AuthContext';
import { checkGeminiStatus } from '../../services/geminiReasoningService';
import { ExplainableAIPanel } from '../agents/ExplainableAIPanel';
import { 
  Send, 
  Sparkles, 
  ShieldCheck, 
  AlertTriangle, 
  Clock, 
  MapPin, 
  Scale, 
  Layers, 
  Info, 
  FileText, 
  ChevronRight, 
  ChevronDown,
  Radio, 
  RefreshCw,
  CheckCircle2,
  Fish,
  Waves,
  CloudSun,
  Compass,
  BrainCircuit,
  Navigation2,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Droplets,
  Wind,
  Thermometer,
  Gauge,
  ArrowUpRight,
  User,
  Bot,
  Zap,
  HelpCircle,
  MessageSquare
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'orca';
  text: string;
  recommendation?: AIRecommendation;
  timestamp: string;
  locationName: string;
}

interface OrcaAssistantPanelProps {
  currentLocation?: LocationPoint;
  onApplyMapFilters: (intentResult: any) => void;
  onSelectZone?: (zone: FishingZone | null) => void;
  onSelectZoneId?: (zoneId: string) => void;
  onOpenCompare?: (zoneAId: string, zoneBId: string) => void;
  onNavigateToTab?: (tabId: string) => void;
  initialQuery?: string;
  className?: string;
}

export const OrcaAssistantPanel: React.FC<OrcaAssistantPanelProps> = ({
  currentLocation: propLocation,
  onApplyMapFilters,
  onSelectZone,
  onSelectZoneId,
  onOpenCompare,
  onNavigateToTab,
  initialQuery,
  className = ''
}) => {
  // Always use GlobalLocationContext as single source of truth
  const { 
    currentLocation: globalLocation, 
    marineObservation, 
    weatherObservation,
    dataStatus: globalDataStatus,
    inDemoCoverage,
    pfzPayload,
    oceanColorPayload
  } = useGlobalLocation();
  const { user } = useAuth();

  const [aiEngineStatus, setAiEngineStatus] = useState<{ isLiveAI: boolean; source: string }>({
    isLiveAI: false,
    source: 'DEMONSTRATION AI'
  });

  useEffect(() => {
    checkGeminiStatus().then((status) => {
      setAiEngineStatus(status);
    });
  }, []);

  const activeLocationName = globalLocation.locationName;
  const activeLocationLat = globalLocation.latitude;
  const activeLocationLng = globalLocation.longitude;
  const activeOceanRegion = globalLocation.oceanRegion;
  const activeNearestPort = globalLocation.nearestPort;
  const dataStatusLabel = inDemoCoverage ? 'Demonstration Dataset' : 'Prototype Simulation';

  const [inputQuery, setInputQuery] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [activeAgentId, setActiveAgentId] = useState<AgentType | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedExplainRec, setSelectedExplainRec] = useState<AIRecommendation | null>(null);
  const [showExplainModal, setShowExplainModal] = useState<boolean>(false);

  // Pipeline visual state during execution
  const [stages, setStages] = useState<Record<AgentType, AgentStage>>(() => {
    const initStages: any = {};
    (Object.keys(AGENT_DEFINITIONS) as AgentType[]).forEach((key) => {
      initStages[key] = {
        id: key,
        name: AGENT_DEFINITIONS[key].name,
        iconName: AGENT_DEFINITIONS[key].iconName,
        shortDesc: AGENT_DEFINITIONS[key].shortDesc,
        focus: AGENT_DEFINITIONS[key].focus,
        status: 'idle'
      };
    });
    return initStages;
  });

  const chatScrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTo({
        top: chatScrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isProcessing]);

  const locShort = activeLocationName.split(',')[0].trim();
  const basin = activeOceanRegion;
  const port = activeNearestPort;

  // Suggested prompt pills dynamically tailored to the active location
  const SUGGESTED_PROMPTS = [
    `Which fishing zone is best?`,
    `Is it safe to go fishing tomorrow?`,
    `What is the weather in ${locShort}?`,
    `Plan a route from ${port.split(' ')[0]}`,
    `What alerts are active in ${basin.split(' ')[0]}?`,
    `How far is the best zone?`,
    `Compare top zones off ${locShort}`,
    `Give me today's briefing`
  ];

  const prevLocationNameRef = useRef<string>(activeLocationName);

  useEffect(() => {
    if (prevLocationNameRef.current !== activeLocationName) {
      prevLocationNameRef.current = activeLocationName;

      const syncMsg: ChatMessage = {
        id: `sync-${Date.now()}`,
        role: 'orca',
        text: `📍 **Operational Location Switched to ${activeLocationName}**\n\n- **Marine Basin:** ${activeOceanRegion}\n- **Departure Port:** ${activeNearestPort}\n- **Coordinates:** ${activeLocationLat.toFixed(4)}°N, ${activeLocationLng.toFixed(4)}°E\n- **Telemetry Status:** ${dataStatusLabel}\n\nAll subsequent reasoning, weather forecasts, PFZ recommendations, route planning, and safety calculations are now synchronized to this region.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        locationName: activeLocationName
      };

      setMessages((prev) => [...prev, syncMsg]);
    }
  }, [activeLocationName, activeOceanRegion, activeNearestPort, activeLocationLat, activeLocationLng, dataStatusLabel]);

  const handleExecuteQuery = async (queryText: string) => {
    if (!queryText.trim() || isProcessing) return;

    const trimmedQuery = queryText.trim();
    const userMsgId = `user-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      text: trimmedQuery,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      locationName: activeLocationName
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsProcessing(true);

    setStages((prev) => {
      const updated = { ...prev };
      (Object.keys(updated) as AgentType[]).forEach((key) => {
        updated[key] = { ...updated[key], status: 'idle', metricHighlight: undefined, summary: undefined };
      });
      return updated;
    });

    try {
      const finalRec = await runCollaborativeAgentPipeline(
        trimmedQuery, 
        activeLocationName, 
        {
          onAgentStart: (agentId) => {
            setActiveAgentId(agentId);
            setStages((prev) => ({
              ...prev,
              [agentId]: { ...prev[agentId], status: 'running' }
            }));
          },
          onAgentComplete: (agentId, stageData) => {
            setStages((prev) => ({
              ...prev,
              [agentId]: stageData
            }));
          }
        },
        {
          userId: user?.uid,
          vessel: undefined,
          pfzPayload,
          oceanColorPayload
        }
      );

      if (finalRec.isLiveAI) {
        setAiEngineStatus({
          isLiveAI: true,
          source: finalRec.aiEngineLabel || 'LIVE AI (Gemini 3.7 Flash)'
        });
      }

      setActiveAgentId(null);

      const orcaMsgId = `orca-${Date.now()}`;
      const orcaMsg: ChatMessage = {
        id: orcaMsgId,
        role: 'orca',
        text: finalRec.conversationalAnswer || finalRec.summary,
        recommendation: finalRec,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        locationName: activeLocationName
      };

      setMessages((prev) => [...prev, orcaMsg]);

      const parsed = detectIntent(trimmedQuery, activeLocationName);
      onApplyMapFilters(parsed);

      if (parsed.highlightedZoneIds && parsed.highlightedZoneIds.length > 0) {
        if (onSelectZoneId) onSelectZoneId(parsed.highlightedZoneIds[0]);
      }

      if (parsed.triggerCompare && onOpenCompare) {
        onOpenCompare(parsed.targetZoneId || 'zone-a', parsed.targetZoneBId || 'zone-b');
      }
    } catch (error) {
      console.error('Agent pipeline error:', error);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'orca',
        text: `I encountered an unexpected anomaly while parsing satellite telemetry for ${activeLocationName}. Please retry your query.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        locationName: activeLocationName
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsProcessing(false);
    }
  };

  const prevInitialQueryRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (initialQuery && initialQuery.trim() && initialQuery !== prevInitialQueryRef.current) {
      prevInitialQueryRef.current = initialQuery;
      handleExecuteQuery(initialQuery);
    }
  }, [initialQuery]);

  const handleActionClick = (action: any, rec: AIRecommendation) => {
    if (action.actionType === 'navigate_tab' && action.tabId && onNavigateToTab) {
      onNavigateToTab(action.tabId);
    } else if (action.actionType === 'compare' && onOpenCompare) {
      const zA = action.zoneIds?.[0] || 'zone-a';
      const zB = action.zoneIds?.[1] || 'zone-b';
      onOpenCompare(zA, zB);
      if (onNavigateToTab) onNavigateToTab('compare_zones');
    } else if (action.actionType === 'query' && action.label) {
      handleExecuteQuery(action.label);
    } else if (action.tabId && onNavigateToTab) {
      onNavigateToTab(action.tabId);
    }
  };

  return (
    <div id="orca-marine-assistant-console" className={`flex flex-col h-full bg-white rounded-2xl border border-[#E5EAF2] shadow-sm overflow-hidden ${className}`}>
      
      {/* 1. OPERATIONAL AREA CONTEXT HEADER */}
      <div id="orca-operational-area-header" className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-blue-50 text-[#1677FF] border border-blue-100 shrink-0">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1677FF]">OPERATIONAL AREA</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-white text-slate-600 border border-slate-200 font-mono">
                {activeOceanRegion || 'Coastal Maritime Sector'}
              </span>
            </div>

            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[#0F172A] font-bold text-sm">{activeLocationName}</span>
              <span className={`w-2 h-2 rounded-full shrink-0 ${inDemoCoverage ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            </div>

            <div className="text-slate-500 font-mono text-[11px] mt-0.5">
              Lat: {activeLocationLat.toFixed(4)}° • Lon: {activeLocationLng.toFixed(4)}°
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 text-[11px]">
            <Compass className="w-3.5 h-3.5 text-[#1677FF]" />
            <span className="truncate max-w-[220px]">
              {activeNearestPort || 'Operational Fishing Port'}
            </span>
          </div>

          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
            aiEngineStatus.isLiveAI
              ? 'bg-purple-50 text-purple-700 border-purple-200'
              : 'bg-teal-50 text-teal-700 border-teal-200'
          }`}>
            {aiEngineStatus.isLiveAI ? (
              <>
                <Sparkles className="w-3 h-3 text-purple-600 animate-pulse" />
                <span>LIVE AI (Gemini 3.7 Flash)</span>
              </>
            ) : (
              <>
                <Radio className="w-3 h-3 text-teal-600" />
                <span>DEMONSTRATION AI</span>
              </>
            )}
          </div>

          <span className={`text-[10px] px-2.5 py-1 rounded-lg font-semibold border ${
            inDemoCoverage 
              ? 'bg-slate-100 text-slate-700 border-slate-200' 
              : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}>
            {dataStatusLabel}
          </span>
        </div>
      </div>

      {/* 2. MESSAGES FEED */}
      <div 
        ref={chatScrollRef}
        id="orca-chat-messages-container" 
        className="flex-1 p-4 md:p-6 overflow-y-auto space-y-6 scroll-smooth bg-[#F8FAFC] custom-scrollbar"
      >
        {/* Empty state when no messages yet */}
        {messages.length === 0 && !isProcessing && (
          <div className="py-8 flex flex-col items-center justify-center text-center space-y-5">
            <div className="p-4 rounded-2xl bg-white border border-[#E5EAF2] shadow-sm text-[#1677FF]">
              <BrainCircuit className="w-10 h-10" />
            </div>

            <div className="max-w-md space-y-1.5">
              <h2 className="text-base font-bold text-[#0F172A]">
                ORCA Marine Intelligence Assistant
              </h2>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                Multi-agent decision support for fishing grounds, temporal departure safety, weather windows, and vessel navigation for <span className="text-[#1677FF] font-semibold">{activeLocationName}</span>.
              </p>
            </div>

            {/* Quick Suggestion Pills */}
            <div className="w-full max-w-xl">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2.5 text-left">
                Suggested Inquiries:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                {SUGGESTED_PROMPTS.map((prompt, idx) => (
                  <button
                    key={idx}
                    id={`prompt-pill-${idx}`}
                    onClick={() => handleExecuteQuery(prompt)}
                    className="p-3 rounded-xl bg-white hover:bg-blue-50/50 border border-slate-200 hover:border-blue-200 text-xs text-[#0F172A] hover:text-[#1677FF] transition-all flex items-center justify-between group shadow-2xs cursor-pointer font-medium"
                  >
                    <span className="truncate">{prompt}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1677FF] shrink-0 ml-1.5 transition-transform group-hover:translate-x-0.5" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Message Thread */}
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            id={`message-${msg.id}`}
            className={`flex flex-col gap-2 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            {/* User Message Bubble */}
            {msg.role === 'user' && (
              <div className="flex items-start gap-2.5 max-w-xl">
                <div className="p-3.5 rounded-2xl bg-[#0F172A] text-white text-sm shadow-sm">
                  <p className="font-medium leading-relaxed">{msg.text}</p>
                  <span className="block text-[10px] text-slate-300 mt-1 text-right">{msg.timestamp}</span>
                </div>
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-[#1677FF] flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              </div>
            )}

            {/* ORCA Assistant Message Bubble */}
            {msg.role === 'orca' && (
              <div className="flex items-start gap-3 w-full max-w-3xl">
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-black shadow-xs shrink-0 mt-1">
                  <BrainCircuit className="w-5 h-5" />
                </div>

                <div className="flex-1 space-y-3.5 bg-white rounded-2xl border border-[#E5EAF2] p-4 md:p-5 shadow-xs text-[#0F172A]">
                  
                  {/* Header Badge */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#0F172A] text-xs tracking-wide">ORCA Marine Intelligence</span>
                      
                      {msg.recommendation?.isLiveAI ? (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 flex items-center gap-1 font-bold">
                          <Sparkles className="w-2.5 h-2.5 text-purple-600" />
                          LIVE AI (Gemini 3.7 Flash)
                        </span>
                      ) : (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1">
                          <Radio className="w-2.5 h-2.5 text-slate-500" />
                          DEMONSTRATION AI
                        </span>
                      )}

                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                        {msg.recommendation?.confidenceScore || 91}% Confidence • Consensus
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">{msg.timestamp}</span>
                  </div>

                  {/* 1. Natural Language Conversational Answer */}
                  <div className="text-sm md:text-[15px] leading-relaxed text-[#0F172A] font-normal whitespace-pre-line">
                    {msg.text}
                  </div>

                  {/* 2. Structured Intelligence Response Card */}
                  {msg.recommendation?.recommendationCard && (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 shadow-2xs">
                      
                      {/* Card Title & Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#1677FF]">
                            {msg.recommendation.recommendationCard.type === 'FISHING' && '🎣 Recommended Fishing Zone'}
                            {msg.recommendation.recommendationCard.type === 'SAFETY' && '🛡️ Coastal Safety Assessment'}
                            {msg.recommendation.recommendationCard.type === 'WEATHER' && '🌦️ Marine Weather Condition'}
                            {msg.recommendation.recommendationCard.type === 'NAVIGATION' && '🧭 Transit & Waypoint Parameters'}
                            {msg.recommendation.recommendationCard.type === 'COMPARISON' && '⚖️ Comparative Multi-Zone Matrix'}
                            {msg.recommendation.recommendationCard.type === 'BRIEFING' && '📋 Daily Marine Intelligence Briefing'}
                            {msg.recommendation.recommendationCard.type === 'WHAT_CHANGED' && '🔄 24-Hour Environmental Delta'}
                            {msg.recommendation.recommendationCard.type === 'SPECIES' && '🐟 Target Species Habitat'}
                            {msg.recommendation.recommendationCard.type === 'GENERAL' && '⚓ Marine Intelligence Summary'}
                          </div>
                          <div className="text-base font-bold text-[#0F172A] mt-0.5">
                            {msg.recommendation.recommendationCard.title}
                          </div>
                          {msg.recommendation.recommendationCard.subtitle && (
                            <div className="text-xs text-slate-500 font-medium">
                              {msg.recommendation.recommendationCard.subtitle}
                            </div>
                          )}
                        </div>

                        {/* Potential / Risk Badge */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          {msg.recommendation.recommendationCard.potential && (
                            <span className="text-[11px] px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                              {msg.recommendation.recommendationCard.potential}
                            </span>
                          )}
                          <span className="text-[11px] px-2.5 py-1 rounded-md bg-blue-50 text-[#1677FF] border border-blue-200 font-bold">
                            {msg.recommendation.overallVerdict}
                          </span>
                        </div>
                      </div>

                      {/* Navigation Grid */}
                      {msg.recommendation.recommendationCard.navigation && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
                          <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                            <span className="text-slate-500 block text-[10px] font-semibold">Distance</span>
                            <span className="text-[#1677FF] font-bold text-sm">
                              {msg.recommendation.recommendationCard.navigation.distanceKm} km
                              <span className="text-[10px] text-slate-400 ml-1">({msg.recommendation.recommendationCard.navigation.distanceNm} NM)</span>
                            </span>
                          </div>
                          <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                            <span className="text-slate-500 block text-[10px] font-semibold">Est. Transit Time</span>
                            <span className="text-[#0F172A] font-bold text-sm">
                              ~{msg.recommendation.recommendationCard.navigation.etaMinutes} mins
                            </span>
                          </div>
                          <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                            <span className="text-slate-500 block text-[10px] font-semibold">Fuel Required</span>
                            <span className="text-amber-600 font-bold text-sm">
                              ~{msg.recommendation.recommendationCard.navigation.fuelLiters} L
                            </span>
                          </div>
                          <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                            <span className="text-slate-500 block text-[10px] font-semibold">Compass Heading</span>
                            <span className="text-[#1677FF] font-bold text-sm">
                              {msg.recommendation.recommendationCard.navigation.heading}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Comparison Table */}
                      {msg.recommendation.recommendationCard.comparison && (
                        <div className="pt-1 overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="border-b border-slate-200 text-[11px] text-[#1677FF] uppercase">
                                <th className="py-2 px-2.5">Parameter</th>
                                <th className="py-2 px-2.5 font-bold text-[#0F172A]">{msg.recommendation.recommendationCard.comparison.headers[1]}</th>
                                <th className="py-2 px-2.5 font-semibold text-slate-500">{msg.recommendation.recommendationCard.comparison.headers[2]}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {msg.recommendation.recommendationCard.comparison.rows.map((row, rIdx) => (
                                <tr key={rIdx} className="hover:bg-white">
                                  <td className="py-1.5 px-2.5 text-slate-600 font-medium">{row.metric}</td>
                                  <td className={`py-1.5 px-2.5 font-semibold ${row.winner === 'A' ? 'text-emerald-600' : 'text-[#0F172A]'}`}>{row.zoneA}</td>
                                  <td className={`py-1.5 px-2.5 font-semibold ${row.winner === 'B' ? 'text-emerald-600' : 'text-slate-600'}`}>{row.zoneB}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          {msg.recommendation.recommendationCard.comparison.verdict && (
                            <div className="mt-2.5 p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 font-bold">
                              🏆 Verdict: {msg.recommendation.recommendationCard.comparison.verdict}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Briefing Sections */}
                      {msg.recommendation.recommendationCard.briefingSections && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          {msg.recommendation.recommendationCard.briefingSections.map((sec, sIdx) => (
                            <div key={sIdx} className="p-2.5 rounded-lg bg-white border border-slate-200 flex items-start gap-2 text-xs">
                              <div className="p-1.5 rounded bg-blue-50 border border-blue-100 text-[#1677FF] shrink-0">
                                {sec.icon === 'ShieldCheck' && <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />}
                                {sec.icon === 'Fish' && <Fish className="w-3.5 h-3.5 text-teal-600" />}
                                {sec.icon === 'Waves' && <Waves className="w-3.5 h-3.5 text-[#1677FF]" />}
                                {sec.icon === 'CloudSun' && <CloudSun className="w-3.5 h-3.5 text-amber-600" />}
                                {sec.icon === 'AlertTriangle' && <AlertTriangle className="w-3.5 h-3.5 text-red-500" />}
                              </div>
                              <div>
                                <div className="font-bold text-[#0F172A] flex items-center gap-1.5">
                                  <span>{sec.title}</span>
                                  <span className="text-[10px] text-[#1677FF] font-semibold">[{sec.status}]</span>
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">{sec.detail}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* 24h Delta Shifts */}
                      {msg.recommendation.recommendationCard.deltaChanges && (
                        <div className="space-y-1.5 pt-1 text-xs">
                          {msg.recommendation.recommendationCard.deltaChanges.map((delta, dIdx) => (
                            <div key={dIdx} className="p-2 rounded-lg bg-white border border-slate-200 flex items-center justify-between">
                              <span className="text-[#0F172A] font-semibold">{delta.parameter}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-slate-500 text-[11px]">Baseline: {delta.baseline} → Current: {delta.current}</span>
                                <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${delta.trend === 'positive' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-700 border border-slate-200'}`}>
                                  {delta.change}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Species tags */}
                      {msg.recommendation.recommendationCard.targetSpecies && msg.recommendation.recommendationCard.targetSpecies.length > 0 && (
                        <div className="pt-1">
                          <span className="text-[10px] text-slate-500 block mb-1.5 uppercase font-bold tracking-wider">Target Species:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.recommendation.recommendationCard.targetSpecies.map((sp, spIdx) => (
                              <span key={spIdx} className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[11px] font-semibold flex items-center gap-1">
                                <Fish className="w-3 h-3 text-teal-600" />
                                {sp}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Time Windows */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-200 text-xs">
                        <div className="flex items-center gap-2 text-emerald-700 font-medium">
                          <Clock className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                          <span><strong>Safe Window:</strong> {msg.recommendation.recommendedWindow || msg.recommendation.recommendationCard.departureWindow || '05:00 AM – 11:30 AM'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-amber-700 font-medium">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-500" />
                          <span><strong>Avoid:</strong> {msg.recommendation.avoidWindow || msg.recommendation.recommendationCard.avoidWindow || 'After 01:30 PM (Thermal chop)'}</span>
                        </div>
                      </div>

                    </div>
                  )}

                  {/* 3. Multi-Sensor Evidence Grid */}
                  {msg.recommendation?.multiSensorEvidence && msg.recommendation.multiSensorEvidence.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                        <Radio className="w-3.5 h-3.5 text-[#1677FF]" />
                        Multi-Sensor Evidence (ISRO / INCOIS / Satellite)
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-xs">
                        {msg.recommendation.multiSensorEvidence.map((ev, eIdx) => (
                          <div 
                            key={eIdx}
                            className={`p-2.5 rounded-xl border ${ev.highlight ? 'bg-blue-50/70 border-blue-300' : 'bg-slate-50 border-slate-200'} flex flex-col justify-between`}
                          >
                            <span className="text-[10px] text-slate-500 font-medium">{ev.label}</span>
                            <span className={`font-extrabold text-sm my-0.5 ${ev.highlight ? 'text-[#1677FF]' : 'text-[#0F172A]'}`}>{ev.value}</span>
                            <span className="text-[10px] text-slate-500 font-medium">{ev.assessment}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 4. Compact Multi-Agent Consensus */}
                  {msg.recommendation?.agentConsensusList && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 text-[#0F172A] font-bold text-[11px] uppercase tracking-wider">
                          <BrainCircuit className="w-3.5 h-3.5 text-purple-600" />
                          7-Agent Collaborative Consensus
                        </div>
                        <button
                          onClick={() => {
                            setSelectedExplainRec(msg.recommendation || null);
                            setShowExplainModal(true);
                          }}
                          className="text-[10px] text-[#1677FF] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                        >
                          View Agent Weights <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5 text-[11px]">
                        {msg.recommendation.agentConsensusList.map((ag, aIdx) => (
                          <div 
                            key={aIdx} 
                            className="px-2 py-1 rounded-md bg-white border border-slate-200 text-slate-600 flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span className="font-semibold text-[#0F172A]">{ag.name.replace(' Agent', '')}:</span>
                            <span className="text-[#1677FF] font-bold">{ag.score}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 5. Contextual Action Buttons */}
                  {msg.recommendation?.quickActions && msg.recommendation.quickActions.length > 0 && (
                    <div className="pt-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        Interactive Next Actions:
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {msg.recommendation.quickActions.map((action, aIdx) => (
                          <button
                            key={aIdx}
                            id={`action-btn-${aIdx}`}
                            onClick={() => handleActionClick(action, msg.recommendation!)}
                            className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-[#0F172A] hover:text-[#1677FF] text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
                          >
                            {action.iconName === 'MapPin' && <MapPin className="w-3.5 h-3.5 text-[#1677FF]" />}
                            {action.iconName === 'Scale' && <Scale className="w-3.5 h-3.5 text-teal-600" />}
                            {action.iconName === 'Fish' && <Fish className="w-3.5 h-3.5 text-emerald-600" />}
                            {action.iconName === 'CloudSun' && <CloudSun className="w-3.5 h-3.5 text-amber-600" />}
                            {action.iconName === 'Compass' && <Compass className="w-3.5 h-3.5 text-[#1677FF]" />}
                            {action.iconName === 'AlertTriangle' && <AlertTriangle className="w-3.5 h-3.5 text-red-500" />}
                            {action.iconName === 'Clock' && <Clock className="w-3.5 h-3.5 text-indigo-600" />}
                            {action.iconName === 'ShieldCheck' && <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />}
                            <span>{action.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              </div>
            )}
          </div>
        ))}

        {/* 6. REASONING & ANALYSIS STATE */}
        {isProcessing && (
          <div id="orca-reasoning-live-state" className="flex items-start gap-3 w-full max-w-2xl animate-in fade-in duration-200">
            <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center font-black shadow-xs shrink-0 animate-pulse">
              <BrainCircuit className="w-5 h-5" />
            </div>

            <div className="flex-1 p-4 rounded-2xl bg-white border border-[#E5EAF2] space-y-2.5 text-xs text-[#0F172A] shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2 font-bold text-[#1677FF]">
                  <Radio className="w-4 h-4 text-[#1677FF] animate-pulse" />
                  <span>ORCA ANALYZING TELEMETRY ({activeLocationName.split(',')[0]})</span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono animate-pulse">Synthesizing 7 Agents...</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                <div className={`flex items-center gap-1.5 ${stages.ocean.status === 'completed' ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                  {stages.ocean.status === 'completed' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3.5 h-3.5 rounded-full border border-slate-300 inline-block" />}
                  <span>Ocean Agent (SST & Chlorophyll)</span>
                </div>
                <div className={`flex items-center gap-1.5 ${stages.weather.status === 'completed' ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                  {stages.weather.status === 'completed' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3.5 h-3.5 rounded-full border border-slate-300 inline-block" />}
                  <span>Weather Agent (Wind & Radar)</span>
                </div>
                <div className={`flex items-center gap-1.5 ${stages.marine.status === 'completed' ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                  {stages.marine.status === 'completed' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3.5 h-3.5 rounded-full border border-slate-300 inline-block" />}
                  <span>Marine Agent (Wave & Swell)</span>
                </div>
                <div className={`flex items-center gap-1.5 ${stages.geospatial.status === 'completed' ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                  {stages.geospatial.status === 'completed' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3.5 h-3.5 rounded-full border border-slate-300 inline-block" />}
                  <span>Geospatial Agent (Bathymetry & Distance)</span>
                </div>
                <div className={`flex items-center gap-1.5 ${stages.fishing.status === 'completed' ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                  {stages.fishing.status === 'completed' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3.5 h-3.5 rounded-full border border-slate-300 inline-block" />}
                  <span>Fishing Agent (PFZ Advisories)</span>
                </div>
                <div className={`flex items-center gap-1.5 ${stages.safety.status === 'completed' ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                  {stages.safety.status === 'completed' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3.5 h-3.5 rounded-full border border-slate-300 inline-block" />}
                  <span>Safety Agent (Small Craft Limits)</span>
                </div>
              </div>

              <div className="text-[11px] text-[#1677FF] font-semibold pt-1">
                → Synthesizing final marine decision recommendation...
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. INPUT PROMPT FORM & BOTTOM CONTROLS */}
      <div id="orca-chat-input-bar" className="p-3.5 md:p-4 bg-white border-t border-slate-200 flex flex-col gap-2">
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleExecuteQuery(inputQuery);
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1">
            <input
              id="orca-chat-input"
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder={`Ask ORCA about fishing grounds, safety, weather, or distance for ${activeLocationName.split(',')[0]}...`}
              disabled={isProcessing}
              className="w-full pl-4 pr-10 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-[#1677FF] focus:bg-white text-[#0F172A] text-sm placeholder-slate-400 outline-none transition-all"
            />
            {inputQuery && (
              <button
                type="button"
                onClick={() => setInputQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          <button
            id="orca-chat-submit-btn"
            type="submit"
            disabled={!inputQuery.trim() || isProcessing}
            className="px-5 py-3 rounded-xl bg-[#1677FF] hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm flex items-center gap-1.5 transition-all shadow-xs shrink-0 cursor-pointer"
          >
            <span>Ask</span>
            <Send className="w-4 h-4" />
          </button>
        </form>

        {/* Dynamic Quick Prompt Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] text-slate-500 custom-scrollbar">
          <span className="text-[10px] text-slate-400 shrink-0 uppercase font-bold">Quick:</span>
          {SUGGESTED_PROMPTS.slice(0, 5).map((prompt, pIdx) => (
            <button
              key={pIdx}
              type="button"
              onClick={() => handleExecuteQuery(prompt)}
              disabled={isProcessing}
              className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-[#1677FF] border border-slate-200 shrink-0 transition-colors cursor-pointer font-medium"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Explainable AI Modal */}
      <ExplainableAIPanel
        isOpen={showExplainModal}
        onClose={() => setShowExplainModal(false)}
        recommendation={selectedExplainRec}
      />
    </div>
  );
};
