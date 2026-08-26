import React from 'react';
import { AIRecommendation } from '../../types/marine';
import { 
  X, 
  BrainCircuit, 
  CheckCircle, 
  ShieldCheck, 
  HelpCircle, 
  Layers, 
  AlertTriangle, 
  Activity,
  Award,
  Sparkles
} from 'lucide-react';

interface ExplainableAIPanelProps {
  isOpen: boolean;
  onClose: () => void;
  recommendation: AIRecommendation | null;
}

export const ExplainableAIPanel: React.FC<ExplainableAIPanelProps> = ({
  isOpen,
  onClose,
  recommendation
}) => {
  if (!isOpen || !recommendation) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        id="orca-explainable-ai-modal"
        className="relative w-full max-w-2xl rounded-2xl bg-white border border-[#E5EAF2] shadow-2xl overflow-hidden p-6 text-[#0F172A] max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-purple-50 border border-purple-200 text-purple-700">
                <BrainCircuit className="w-4 h-4" />
              </span>
              <span className="text-xs font-bold tracking-wider uppercase text-purple-700">Explainable AI Reasoning</span>
            </div>
            <h2 className="text-lg font-extrabold text-[#0F172A]">Why this recommendation?</h2>
            <p className="text-xs text-slate-500 font-medium">
              Breakdown of how collaborative agents computed the <span className="text-[#1677FF] font-semibold">{recommendation.overallVerdict}</span> verdict
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Overall Confidence Banner */}
        <div className="my-5 p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between flex-wrap gap-3">
          <div className="space-y-0.5">
            <div className="text-xs text-slate-500 font-medium">Overall Consensus Confidence</div>
            <div className="text-2xl font-extrabold text-[#0F172A] flex items-center gap-2">
              <span>{recommendation.confidenceScore}%</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                High Confidence
              </span>
            </div>
          </div>
          <div className="text-right text-xs text-slate-500 space-y-0.5">
            <div>Data Status: <span className="text-amber-700 font-semibold">{recommendation.dataStatus}</span></div>
            <div>Cadence: <span className="text-[#0F172A] font-medium">{recommendation.dataFreshness}</span></div>
          </div>
        </div>

        {/* Weighted Factor Progress Bars */}
        <div className="space-y-3 my-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Feature Contribution & Confidence</h3>
          
          {recommendation.factorBreakdown.map((factor) => {
            return (
              <div key={factor.name} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0F172A]">{factor.name}</span>
                  <span className="font-mono font-bold text-[#1677FF]">{factor.score}%</span>
                </div>
                
                {/* Progress Bar */}
                <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div 
                    className="h-full rounded-full bg-[#1677FF] transition-all duration-500"
                    style={{ width: `${factor.score}%` }}
                  />
                </div>

                <div className="text-[11px] text-slate-500 flex items-center justify-between">
                  <span>{factor.description}</span>
                  <span className="text-slate-400 text-[10px] font-semibold">Weight: {(factor.weight * 100).toFixed(0)}%</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Plain Language Synthesis Explanation */}
        <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 space-y-2 mb-5">
          <h4 className="text-xs font-bold text-[#1677FF] uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Plain-Language Marine Justification
          </h4>
          <ul className="space-y-1.5 text-xs text-slate-700">
            {recommendation.reasoningPoints.map((pt, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-[#1677FF] font-bold">•</span>
                <span className="leading-relaxed font-medium">{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Verification Footnote */}
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed text-[11px]">
            <strong>SIH 2026 Academic Notice:</strong> This prototype correlates simulated Oceansat-3 OCM and thermal data with hydrodynamic wave models. In actual operations, vessel masters cross-verify with official INCOIS VHF/NAVTEX broadcast bulletins.
          </p>
        </div>

        {/* Close Button */}
        <div className="mt-5 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F172A] text-xs font-bold transition-colors cursor-pointer"
          >
            Close Explanation
          </button>
        </div>
      </div>
    </div>
  );
};
