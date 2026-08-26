import React, { useState } from 'react';
import { LocationPoint } from '../../types/marine';
import { GlobalLocation } from '../../types/location';
import { useGlobalLocation } from '../../context/GlobalLocationContext';
import { GlobalLocationDropdown } from '../common/GlobalLocationDropdown';
import { UserProfileMenu } from './UserProfileMenu';
import { 
  Anchor, 
  MapPin, 
  Bell, 
  Menu, 
  X, 
  Sparkles, 
  ChevronDown,
  RefreshCw,
  HelpCircle,
  Clock
} from 'lucide-react';

interface TopBarProps {
  selectedLocation?: LocationPoint | GlobalLocation;
  onSelectLocation?: (loc: LocationPoint | GlobalLocation) => void;
  onSelectCustomCoordinates?: (lat: number, lng: number, name?: string) => void;
  onSearchSubmit?: (query: string) => void;
  onOpenAlerts: () => void;
  onOpenDailyBriefing: () => void;
  onToggleMobileMenu: () => void;
  isMobileMenuOpen: boolean;
  alertsCount?: number;
}

export const TopBar: React.FC<TopBarProps> = ({
  onOpenAlerts,
  onOpenDailyBriefing,
  onToggleMobileMenu,
  isMobileMenuOpen,
  alertsCount = 2
}) => {
  // Use GlobalLocationContext as single source of truth
  const { 
    currentLocation, 
    inDemoCoverage, 
    telemetryStatus,
    isRefreshingTelemetry,
    lastTelemetryRefreshedAt,
    refreshLiveData
  } = useGlobalLocation();

  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState<boolean>(false);

  const locName = currentLocation.locationName || 'Chennai Coastal Sector';
  const locSectorName = locName.split(',')[0].trim();
  const oceanRegionName = currentLocation.oceanRegion || (currentLocation.longitude > 80 ? 'Bay of Bengal' : 'Arabian Sea');
  
  const isSimulated = !currentLocation.inDemoCoverage || currentLocation.scopeStatus === 'SIMULATED';
  const isLive = !isSimulated && (telemetryStatus === 'LIVE DATA' || currentLocation.scopeStatus === 'LIVE');
  const isStale = !isSimulated && telemetryStatus === 'STALE DATA';
  const statusLabel = isSimulated 
    ? 'SIMULATED DATA' 
    : isLive 
    ? 'LIVE DATA' 
    : isStale 
    ? 'STALE DATA' 
    : 'DEMO DATASET';

  // Format last updated time
  const formattedUpdateTime = lastTelemetryRefreshedAt 
    ? (typeof lastTelemetryRefreshedAt === 'string'
        ? lastTelemetryRefreshedAt
        : new Intl.DateTimeFormat('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
            timeZone: 'Asia/Kolkata'
          }).format(new Date(lastTelemetryRefreshedAt)) + ' IST')
    : '09:42 AM IST';

  return (
    <header id="orca-top-bar" className="h-16 px-4 md:px-6 bg-white border-b border-slate-200 flex items-center justify-between gap-4 shrink-0 z-40 select-none relative shadow-2xs">
      {/* Left: Mobile Menu Toggle + Location Selector */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          id="mobile-menu-toggle-btn"
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 transition-colors cursor-pointer"
          title="Toggle Navigation Menu"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Operational Location Selector */}
        <div className="relative">
          <button
            id="topbar-location-selector-btn"
            onClick={() => setIsLocationDropdownOpen(!isLocationDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F5F8FC] hover:bg-slate-100 border border-slate-200 hover:border-blue-300 text-xs font-semibold text-[#0F172A] transition-all cursor-pointer shadow-2xs group"
            title="Change Master Operational Location"
          >
            <div className="p-1 rounded-md bg-blue-50 text-[#1677FF] group-hover:bg-[#1677FF] group-hover:text-white transition-colors">
              <MapPin className="w-3.5 h-3.5" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="truncate max-w-[130px] sm:max-w-[180px] md:max-w-[220px] font-bold text-[#0F172A]">
                  {locSectorName}
                </span>
                <span className={`w-2 h-2 rounded-full shrink-0 ${isLive ? 'bg-[#16A34A] animate-pulse' : isSimulated ? 'bg-slate-400' : 'bg-[#00A6A6]'}`} />
              </div>
              <div className="text-[10px] text-[#64748B] font-medium">
                {oceanRegionName}
              </div>
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-transform duration-200 ${isLocationDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Master Location Dropdown Popover */}
          <GlobalLocationDropdown
            isOpen={isLocationDropdownOpen}
            onClose={() => setIsLocationDropdownOpen(false)}
            align="left"
          />
        </div>
      </div>

      {/* Center: Clean Live Data & Timestamp Indicator */}
      <div id="orca-topbar-status-strip" className="hidden md:flex items-center justify-center gap-3 text-xs">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F5F8FC] border border-slate-200 text-[#0F172A] shadow-2xs">
          {/* Status Badge */}
          <span className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
            isSimulated
              ? 'bg-slate-100 text-slate-600 border border-slate-200'
              : isLive 
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
              : isStale 
              ? 'bg-amber-50 text-amber-700 border border-amber-200' 
              : 'bg-teal-50 text-teal-700 border border-teal-200'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-[#16A34A] animate-pulse' : isSimulated ? 'bg-slate-400' : isStale ? 'bg-amber-500' : 'bg-[#00A6A6]'}`} />
            <span>{statusLabel}</span>
          </span>

          <span className="text-slate-300">|</span>

          {/* Last Updated Timestamp */}
          <div className="flex items-center gap-1 text-[11px] text-[#64748B] font-medium">
            <Clock className="w-3 h-3 text-slate-400" />
            <span>Last updated: <span className="font-semibold text-[#0F172A]">{formattedUpdateTime}</span></span>
          </div>

          {/* Refresh Button */}
          <button
            id="topbar-refresh-telemetry-btn"
            onClick={() => refreshLiveData()}
            disabled={isRefreshingTelemetry}
            className="ml-1 p-1 rounded-md text-slate-400 hover:text-[#1677FF] hover:bg-white transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh Live Observation"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingTelemetry ? 'animate-spin text-[#1677FF]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Right Controls: Notifications + Daily Briefing/Help + User Profile */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Notifications Bell */}
        <button
          id="topbar-alerts-btn"
          onClick={onOpenAlerts}
          className="relative p-2 rounded-lg bg-[#F5F8FC] hover:bg-slate-100 border border-slate-200 text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
          title="Active Marine Alerts"
        >
          <Bell className="w-4 h-4" />
          {alertsCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#EF4444] text-white font-bold text-[9px] flex items-center justify-center shadow-xs">
              {alertsCount}
            </span>
          )}
        </button>

        {/* Daily Briefing Button */}
        <button
          onClick={onOpenDailyBriefing}
          className="p-2 rounded-lg bg-[#F5F8FC] hover:bg-slate-100 border border-slate-200 text-[#64748B] hover:text-[#1677FF] transition-colors cursor-pointer hidden sm:flex items-center"
          title="Daily Operational Briefing"
        >
          <Sparkles className="w-4 h-4 text-[#8B5CF6]" />
        </button>

        <div className="h-5 w-[1px] bg-slate-200" />

        {/* User Profile Menu */}
        <UserProfileMenu />
      </div>
    </header>
  );
};
