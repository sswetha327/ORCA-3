import React from 'react';
import { RefreshCw, Radio, Sparkles, LucideIcon } from 'lucide-react';
import { useGlobalLocation } from '../../context/GlobalLocationContext';

interface PageHeaderProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  badge?: string;
  badgeColor?: string;
  actions?: React.ReactNode;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  onAskOrca?: () => void;
  showLiveStatus?: boolean;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  icon,
  badge,
  badgeColor = 'bg-blue-50 text-[#1677FF] border-slate-200',
  actions,
  onRefresh,
  isRefreshing = false,
  onAskOrca,
  showLiveStatus = true
}) => {
  const { 
    currentLocation, 
    telemetryStatus,
    isRefreshingTelemetry,
    refreshLiveData
  } = useGlobalLocation();

  const handleRefresh = onRefresh || refreshLiveData;
  const refreshing = isRefreshing || isRefreshingTelemetry;
  const isLive = telemetryStatus === 'LIVE DATA';

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-white border border-[#E5EAF2] shadow-xs">
      <div className="flex items-start sm:items-center gap-3">
        {icon && (
          <div className="p-2.5 rounded-xl bg-blue-50 text-[#1677FF] border border-slate-100 shrink-0">
            {icon}
          </div>
        )}
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-sm md:text-base font-extrabold text-[#0F172A] uppercase tracking-wide">
              {title}
            </h1>
            {badge && (
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeColor}`}>
                {badge}
              </span>
            )}
          </div>
          <p className="text-xs text-[#52627A] font-medium mt-0.5">
            {description} • <span className="font-semibold text-[#0F172A]">{currentLocation.locationName.split(',')[0]}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap self-end sm:self-center">
        {showLiveStatus && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
            <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-teal-500'}`} />
            <span className="text-[11px] font-bold">{telemetryStatus}</span>
          </div>
        )}

        {handleRefresh && (
          <button
            onClick={() => handleRefresh()}
            disabled={refreshing}
            className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-[#1677FF] transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh Live Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[#1677FF]' : ''}`} />
          </button>
        )}

        {onAskOrca && (
          <button
            onClick={onAskOrca}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-600" />
            <span>Ask ORCA</span>
          </button>
        )}

        {actions}
      </div>
    </div>
  );
};
