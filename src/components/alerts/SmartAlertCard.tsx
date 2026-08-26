import React, { useState } from 'react';
import { SmartAlert } from '../../types/smartAlert';
import { 
  AlertTriangle, 
  ShieldAlert, 
  ShieldCheck, 
  Info, 
  Clock, 
  MapPin, 
  Compass, 
  Sliders, 
  Bot, 
  Navigation, 
  Fish, 
  Check, 
  Sparkles, 
  ChevronRight, 
  ArrowRight, 
  Activity,
  Layers,
  Scale,
  Waves,
  Wind,
  CloudRain,
  Eye,
  Thermometer,
  Zap
} from 'lucide-react';

interface SmartAlertCardProps {
  alert: SmartAlert;
  onViewOnMap?: (alert: SmartAlert) => void;
  onAskOrca?: (query: string) => void;
  onRecalculateRoute?: (alert: SmartAlert) => void;
  onViewPfz?: (zoneId?: string) => void;
  onComparePfzs?: (zoneId?: string) => void;
  onTestScenario?: (alert: SmartAlert) => void;
  onToggleAcknowledge?: (alertId: string) => void;
}

export const SmartAlertCard: React.FC<SmartAlertCardProps> = ({
  alert,
  onViewOnMap,
  onAskOrca,
  onRecalculateRoute,
  onViewPfz,
  onComparePfzs,
  onTestScenario,
  onToggleAcknowledge
}) => {
  // Icon based on alert type
  const getTypeIcon = () => {
    switch (alert.type) {
      case 'High Wave':
        return <Waves className="w-4 h-4" />;
      case 'Strong Wind':
      case 'Severe Gust':
      case 'Storm':
        return <Wind className="w-4 h-4" />;
      case 'Heavy Rain':
        return <CloudRain className="w-4 h-4" />;
      case 'Low Visibility':
        return <Eye className="w-4 h-4" />;
      case 'Dangerous Current':
        return <Activity className="w-4 h-4" />;
      case 'SST Change':
        return <Thermometer className="w-4 h-4" />;
      case 'PFZ Deterioration':
        return <Fish className="w-4 h-4" />;
      case 'Route Safety Change':
        return <Navigation className="w-4 h-4" />;
      default:
        return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const isCritical = alert.severity === 'CRITICAL';
  const isCaution = alert.severity === 'CAUTION';
  const isInfo = alert.severity === 'INFORMATION';

  // Severity styling
  const severityBadgeClass = isCritical
    ? 'bg-red-50 text-red-700 border-red-200'
    : isCaution
    ? 'bg-amber-50 text-amber-800 border-amber-200'
    : 'bg-blue-50 text-[#1677FF] border-blue-200';

  const cardBorderClass = alert.isAcknowledged
    ? 'border-slate-200 bg-slate-50/70 opacity-75'
    : isCritical
    ? 'border-red-200 hover:border-red-400 bg-white shadow-xs'
    : isCaution
    ? 'border-amber-200 hover:border-amber-400 bg-white shadow-xs'
    : 'border-[#E5EAF2] hover:border-slate-300 bg-white shadow-2xs';

  return (
    <div 
      id={`smart-alert-card-${alert.id}`}
      className={`rounded-2xl border p-4 sm:p-5 transition-all duration-200 space-y-4 ${cardBorderClass}`}
    >
      {/* Top Header Strip: Severity, Type, Timestamps, Bulletin ID */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100">
        <div className="flex flex-wrap items-center gap-2">
          {/* Severity Badge */}
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-extrabold tracking-wider uppercase border ${severityBadgeClass}`}>
            {isCritical ? (
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
            ) : isCaution ? (
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            ) : (
              <span className="w-2 h-2 rounded-full bg-[#1677FF]"></span>
            )}
            {alert.severity}
          </span>

          {/* Type Badge */}
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 text-[#0B1F3A] border border-slate-200 text-[11px] font-bold">
            {getTypeIcon()}
            <span>{alert.type}</span>
          </span>

          {/* Simulation Label */}
          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-mono font-semibold text-slate-500 border border-slate-200">
            DEMONSTRATION ALERT
          </span>

          {alert.isAcknowledged && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
              <Check className="w-3 h-3" />
              Acknowledged
            </span>
          )}
        </div>

        {/* Metadata: Time and Bulletin */}
        <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-mono">{alert.timeAgoFormatted}</span>
          </div>
          <span className="text-slate-300">•</span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600 font-semibold">
            {alert.bulletinId}
          </span>
        </div>
      </div>

      {/* Main Title & Sector Location */}
      <div className="space-y-1">
        <h2 className="text-base font-extrabold text-[#0B1F3A] tracking-tight leading-snug">
          {alert.title}
        </h2>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-1 text-[#1677FF] font-semibold">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>{alert.location}</span>
          </div>
          {alert.coordinates && (
            <span className="text-[10px] font-mono text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-200 font-medium">
              {alert.coordinates.lat.toFixed(4)}°N, {alert.coordinates.lng.toFixed(4)}°E
            </span>
          )}
        </div>
      </div>

      {/* Numerical Telemetry vs Threshold Metric Comparison */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
        <div className="space-y-1">
          <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500 flex items-center gap-1.5">
            <Activity className="w-3 h-3 text-[#1677FF]" />
            <span>Current Observed Value</span>
          </div>
          <div className="text-sm sm:text-base font-black text-[#0B1F3A] font-mono flex items-baseline gap-1.5">
            <span className={isCritical ? 'text-red-600' : isCaution ? 'text-amber-700' : 'text-[#1677FF]'}>
              {alert.currentValue}
            </span>
            <span className="text-xs font-sans text-slate-500 font-normal">({alert.metricLabel})</span>
          </div>
        </div>

        <div className="space-y-1 sm:border-l sm:border-slate-200 sm:pl-3">
          <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500 flex items-center gap-1.5">
            <ShieldAlert className="w-3 h-3 text-amber-600" />
            <span>Safe Operating Threshold</span>
          </div>
          <div className="text-sm sm:text-base font-bold text-slate-700 font-mono">
            {alert.thresholdValue}
          </div>
        </div>
      </div>

      {/* Impact & Recommended Action Blocks */}
      <div className="space-y-2.5 text-xs">
        {/* Operational Impact */}
        <div className="flex items-start gap-2.5 text-[#0B1F3A] bg-red-50/50 p-3 rounded-xl border border-red-100">
          <div className="mt-0.5 shrink-0 p-1 rounded bg-red-100 text-red-700">
            <ShieldAlert className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="font-bold text-red-900">Operational Impact: </span>
            <span className="text-red-950 font-medium leading-relaxed">{alert.impact}</span>
          </div>
        </div>

        {/* Tactical Recommendation */}
        <div className="flex items-start gap-2.5 text-[#0B1F3A] bg-blue-50/50 p-3 rounded-xl border border-blue-100">
          <div className="mt-0.5 shrink-0 p-1 rounded bg-blue-100 text-[#1677FF]">
            <Compass className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="font-bold text-[#1677FF]">Recommended Action: </span>
            <span className="text-slate-800 font-medium leading-relaxed">{alert.recommendedAction}</span>
          </div>
        </div>
      </div>

      {/* Concise ORCA AI Assessment */}
      <div className="p-3.5 rounded-xl bg-purple-50/40 border border-purple-100 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1 rounded bg-purple-100 text-purple-700">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-bold text-[#0B1F3A] tracking-wide">ORCA Multi-Agent Assessment</span>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200 text-[10px] font-bold">
            <Sparkles className="w-3 h-3 text-purple-600" />
            {alert.orcaAssessment.confidenceScore}% Confidence
          </span>
        </div>

        <p className="text-xs text-slate-700 leading-relaxed font-medium">
          "{alert.orcaAssessment.summary}"
        </p>

        {/* Contributing Factors */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Contributing Factors:</span>
          {alert.orcaAssessment.contributingFactors.map((factor, idx) => (
            <span 
              key={idx} 
              className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white text-slate-700 border border-slate-200 shadow-2xs"
            >
              {factor}
            </span>
          ))}
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-2">
          {/* [VIEW ON MAP] */}
          {onViewOnMap && (
            <button
              id={`btn-view-map-${alert.id}`}
              onClick={() => onViewOnMap(alert)}
              className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-[#0B1F3A] border border-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
              title="Locate coordinates on marine map"
            >
              <Layers className="w-3.5 h-3.5 text-[#1677FF]" />
              <span>View on Map</span>
            </button>
          )}

          {/* [ASK ORCA] */}
          {onAskOrca && (
            <button
              id={`btn-ask-orca-${alert.id}`}
              onClick={() => onAskOrca(`Explain marine alert "${alert.title}" for ${alert.location}. What is the safest routing protocol for my craft?`)}
              className="px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Query ORCA AI about this alert"
            >
              <Bot className="w-3.5 h-3.5 text-purple-600" />
              <span>Ask ORCA</span>
            </button>
          )}

          {/* [RECALCULATE ROUTE] */}
          {onRecalculateRoute && (alert.routeImpact?.needsRecalculation || isCritical) && (
            <button
              id={`btn-recalculate-route-${alert.id}`}
              onClick={() => onRecalculateRoute(alert)}
              className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Open Route Planner to compute safe alternative waypoint"
            >
              <Navigation className="w-3.5 h-3.5 text-amber-700" />
              <span>Recalculate Route</span>
            </button>
          )}

          {/* [VIEW PFZ] or [COMPARE PFZS] */}
          {alert.affectedZoneId && onViewPfz && (
            <button
              id={`btn-view-pfz-${alert.id}`}
              onClick={() => onViewPfz(alert.affectedZoneId)}
              className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Inspect affected PFZ zone details"
            >
              <Fish className="w-3.5 h-3.5 text-emerald-600" />
              <span>View PFZ</span>
            </button>
          )}

          {alert.affectedZoneId && onComparePfzs && (
            <button
              id={`btn-compare-pfz-${alert.id}`}
              onClick={() => onComparePfzs(alert.affectedZoneId)}
              className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Compare with alternative fishing grounds"
            >
              <Scale className="w-3.5 h-3.5 text-[#1677FF]" />
              <span>Compare PFZs</span>
            </button>
          )}

          {/* [TEST SCENARIO] */}
          {onTestScenario && (
            <button
              id={`btn-test-scenario-${alert.id}`}
              onClick={() => onTestScenario(alert)}
              className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer group"
              title="Preload alert conditions into What-If Scenario Simulator"
            >
              <Sliders className="w-3.5 h-3.5 text-teal-700 group-hover:rotate-45 transition-transform" />
              <span>Test Scenario</span>
            </button>
          )}
        </div>

        {/* [ACKNOWLEDGE] Action */}
        {onToggleAcknowledge && (
          <button
            id={`btn-ack-${alert.id}`}
            onClick={() => onToggleAcknowledge(alert.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
              alert.isAcknowledged
                ? 'bg-slate-100 text-slate-500 border-slate-200 hover:text-slate-700'
                : 'bg-slate-50 text-[#0B1F3A] border-slate-200 hover:border-emerald-500 hover:text-emerald-700 hover:bg-emerald-50'
            }`}
            title={alert.isAcknowledged ? 'Mark as active' : 'Acknowledge alert bulletin'}
          >
            <Check className={`w-3.5 h-3.5 ${alert.isAcknowledged ? 'text-emerald-600' : 'text-slate-400'}`} />
            <span>{alert.isAcknowledged ? 'Dismissed' : 'Acknowledge'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
