import React from 'react';
import { AgentType, AgentStage } from '../../types/marine';
import { 
  Waves, 
  CloudSun, 
  Compass, 
  MapPin, 
  Fish, 
  ShieldCheck, 
  BrainCircuit, 
  CheckCircle2, 
  Loader2, 
  Sparkles,
  Cpu
} from 'lucide-react';

interface AgentPipelineVisualizerProps {
  stages: Record<AgentType, AgentStage>;
  activeAgentId: AgentType | null;
  isProcessing: boolean;
  className?: string;
}

export const AgentPipelineVisualizer: React.FC<AgentPipelineVisualizerProps> = ({
  stages,
  activeAgentId,
  isProcessing,
  className = ''
}) => {
  const agentKeys: AgentType[] = ['ocean', 'weather', 'marine', 'geospatial', 'fishing', 'safety', 'reasoning'];

  const getAgentIcon = (id: AgentType, classNameStr: string) => {
    switch (id) {
      case 'ocean': return <Waves className={classNameStr} />;
      case 'weather': return <CloudSun className={classNameStr} />;
      case 'marine': return <Compass className={classNameStr} />;
      case 'geospatial': return <MapPin className={classNameStr} />;
      case 'fishing': return <Fish className={classNameStr} />;
      case 'safety': return <ShieldCheck className={classNameStr} />;
      case 'reasoning': return <BrainCircuit className={classNameStr} />;
    }
  };

  return (
    <div id="orca-agent-pipeline-container" className={`rounded-2xl bg-white border border-[#E5EAF2] p-4 shadow-sm ${className}`}>
      {/* Header with Status */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-blue-50 text-[#1677FF] border border-blue-100">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-[#0B1F3A] uppercase tracking-wider flex items-center gap-2">
              Collaborative Agent Pipeline
              {isProcessing && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-bold border border-purple-200 animate-pulse">
                  ORCA IS ANALYZING...
                </span>
              )}
            </h3>
            <p className="text-[11px] text-slate-500 font-medium">7 Specialized Agents performing multi-domain consensus</p>
          </div>
        </div>

        <div className="text-[10px] font-mono text-slate-600 px-2 py-1 rounded bg-slate-50 border border-slate-200 font-semibold">
          SIH26176 Core Engine
        </div>
      </div>

      {/* Agents Stepper Grid */}
      <div className="space-y-2">
        {agentKeys.map((agentId) => {
          const stage = stages[agentId];
          const isCurrent = activeAgentId === agentId;
          const isCompleted = stage?.status === 'completed';
          const isIdle = !isCurrent && !isCompleted;

          return (
            <div
              key={agentId}
              id={`agent-step-${agentId}`}
              className={`flex items-center justify-between p-2.5 rounded-xl border transition-all duration-300 ${
                isCurrent 
                  ? 'bg-blue-50/80 border-[#1677FF] shadow-xs' 
                  : isCompleted 
                  ? 'bg-slate-50 border-slate-200 text-[#0B1F3A]' 
                  : 'bg-white border-slate-100 opacity-60 text-slate-400'
              }`}
            >
              {/* Left Side: Icon & Info */}
              <div className="flex items-center gap-3 min-w-0">
                {/* Agent Icon Box */}
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center border shrink-0 transition-colors ${
                  isCurrent 
                    ? 'bg-[#1677FF] text-white border-[#1677FF] shadow-2xs' 
                    : isCompleted 
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                    : 'bg-slate-100 text-slate-400 border-slate-200'
                }`}>
                  {getAgentIcon(agentId, 'w-4 h-4')}
                </div>

                {/* Name & Short Metric or Focus */}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold ${isCurrent ? 'text-[#1677FF]' : isCompleted ? 'text-[#0B1F3A]' : 'text-slate-500'}`}>
                      {stage.name}
                    </span>
                    {isCompleted && stage.metricHighlight && (
                      <span className="hidden sm:inline text-[10px] text-[#1677FF] font-mono font-semibold truncate max-w-[200px]">
                        • {stage.metricHighlight}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 truncate max-w-[260px] sm:max-w-md font-medium">
                    {isCompleted && stage.summary ? stage.summary : stage.shortDesc}
                  </p>
                </div>
              </div>

              {/* Right Side: Status Indicator */}
              <div className="shrink-0 pl-2">
                {isCurrent && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-100 border border-[#1677FF] text-[#1677FF] text-[10px] font-bold">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Analyzing</span>
                  </div>
                )}
                {isCompleted && (
                  <div className="flex items-center gap-1 text-emerald-700 text-[11px] font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="hidden sm:inline">{stage.confidence ? `${stage.confidence}%` : 'Done'}</span>
                  </div>
                )}
                {isIdle && (
                  <span className="text-[10px] text-slate-400 font-mono">Queued</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
