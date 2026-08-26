import React, { useState, useRef, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Map, 
  MessageSquare, 
  Fish, 
  CloudSun, 
  BarChart3, 
  Scale, 
  History, 
  AlertTriangle, 
  FileText, 
  Settings, 
  Anchor, 
  Sparkles, 
  ChevronRight,
  Sliders,
  Navigation,
  Users,
  ShieldCheck
} from 'lucide-react';

export type ActiveTab = 
  | 'dashboard'
  | 'explore_map'
  | 'chat_orca'
  | 'what_if'
  | 'fishing_zones'
  | 'weather_ocean'
  | 'analytics'
  | 'compare_zones'
  | 'time_machine'
  | 'alerts'
  | 'reports'
  | 'community'
  | 'settings';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenDailyBriefing: () => void;
  alertsCount?: number;
  className?: string;
  isMobile?: boolean;
}

interface NavGroup {
  title: string;
  items: {
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: string;
    badgeColor?: string;
  }[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  onOpenDailyBriefing,
  alertsCount = 2,
  className = '',
  isMobile = false
}) => {
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const leaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (leaveTimeoutRef.current) {
      clearTimeout(leaveTimeoutRef.current);
      leaveTimeoutRef.current = null;
    }
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    if (leaveTimeoutRef.current) {
      clearTimeout(leaveTimeoutRef.current);
    }
    leaveTimeoutRef.current = setTimeout(() => {
      setIsHovered(false);
    }, 280); // Smooth 280ms debounce so interaction is never jumpy
  };

  useEffect(() => {
    return () => {
      if (leaveTimeoutRef.current) {
        clearTimeout(leaveTimeoutRef.current);
      }
    };
  }, []);

  const isExpanded = isMobile || isHovered;

  const navGroups: NavGroup[] = [
    {
      title: 'COMMAND',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { id: 'explore_map', label: 'Explore Map', icon: <Map className="w-4 h-4" /> },
        { 
          id: 'chat_orca', 
          label: 'Chat with ORCA', 
          icon: <MessageSquare className="w-4 h-4" />, 
          badge: 'AI',
          badgeColor: 'bg-purple-50 text-purple-700 border-purple-200'
        },
      ]
    },
    {
      title: 'MARINE INTELLIGENCE',
      items: [
        { 
          id: 'fishing_zones', 
          label: 'Fishing Zones', 
          icon: <Fish className="w-4 h-4" />, 
          badge: 'PFZ',
          badgeColor: 'bg-teal-50 text-teal-700 border-teal-200'
        },
        { id: 'weather_ocean', label: 'Weather & Ocean', icon: <CloudSun className="w-4 h-4" /> },
        { 
          id: 'alerts', 
          label: 'Smart Alerts', 
          icon: <AlertTriangle className="w-4 h-4" />, 
          badge: alertsCount > 0 ? `${alertsCount} active` : undefined,
          badgeColor: 'bg-amber-50 text-amber-700 border-amber-200'
        },
      ]
    },
    {
      title: 'VOYAGE & SIMULATION',
      items: [
        { id: 'dashboard', label: 'Route Planner', icon: <Navigation className="w-4 h-4" /> },
        { 
          id: 'what_if', 
          label: 'What-If Simulator', 
          icon: <Sliders className="w-4 h-4" />
        },
      ]
    },
    {
      title: 'ANALYSIS & LOGS',
      items: [
        { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
        { id: 'compare_zones', label: 'Compare Zones', icon: <Scale className="w-4 h-4" /> },
        { id: 'time_machine', label: 'Ocean Time Machine', icon: <History className="w-4 h-4" /> },
        { id: 'reports', label: 'Reports', icon: <FileText className="w-4 h-4" /> },
        { id: 'community', label: 'Community Pulse', icon: <Users className="w-4 h-4" /> },
        { id: 'settings', label: 'Vessel Config', icon: <Settings className="w-4 h-4" /> },
      ]
    }
  ];

  // Inner sidebar content renderer
  const renderSidebarContent = () => (
    <>
      {/* Top Branding Section */}
      <div>
        <div className={`flex items-center ${isExpanded ? 'justify-between px-2' : 'justify-center'} py-2 mb-3 border-b border-slate-100 pb-3 h-12`}>
          <div 
            onClick={() => onSelectTab('dashboard')} 
            className="flex items-center gap-2.5 cursor-pointer group min-w-0"
            title="ORCA Marine Intelligence"
          >
            <div className="w-9 h-9 rounded-xl bg-[#0F172A] flex items-center justify-center text-white shadow-xs font-black transition-transform group-hover:scale-105 shrink-0">
              <Anchor className="w-5 h-5 text-[#1677FF]" />
            </div>
            {isExpanded && (
              <div className="overflow-hidden whitespace-nowrap transition-opacity duration-200">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base tracking-tight text-[#0F172A]">ORCA</span>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-[#1677FF] border border-blue-100">
                    v2.4
                  </span>
                </div>
                <p className="text-[10px] text-[#64748B] font-medium tracking-tight">Marine Intelligence</p>
              </div>
            )}
          </div>
        </div>

        {/* Grouped Navigation List */}
        <nav className="space-y-3 overflow-y-auto max-h-[calc(100vh-230px)] pr-0.5 custom-scrollbar">
          {navGroups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1">
              {isExpanded && (
                <div className="px-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 mt-2.5 whitespace-nowrap overflow-hidden transition-opacity duration-200">
                  {group.title}
                </div>
              )}
              {group.items.map((item, iIdx) => {
                const isDirectMatch = activeTab === item.id;
                const isActive = isDirectMatch && (
                  item.label === 'Dashboard' ? activeTab === 'dashboard' : true
                );

                return (
                  <button
                    key={`${group.title}-${item.label}-${iIdx}`}
                    id={`sidebar-nav-${item.id}-${iIdx}`}
                    onClick={() => onSelectTab(item.id)}
                    title={!isExpanded ? item.label : undefined}
                    className={`w-full flex items-center ${
                      isExpanded ? 'justify-between px-2.5 py-2' : 'justify-center px-2 py-2'
                    } rounded-xl text-xs font-semibold transition-colors duration-150 cursor-pointer relative group ${
                      isActive 
                        ? 'bg-blue-50/80 text-[#1677FF] border border-blue-100 shadow-2xs' 
                        : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F5F8FC] border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`relative shrink-0 flex items-center justify-center ${isActive ? 'text-[#1677FF]' : 'text-slate-400 group-hover:text-[#0F172A]'}`}>
                        {item.icon}
                        {/* In compact mode, display notification dot on badgeable items */}
                        {!isExpanded && item.badge && (
                          <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#1677FF] ring-2 ring-white" />
                        )}
                      </div>
                      {isExpanded && (
                        <span className="truncate whitespace-nowrap font-semibold text-xs">
                          {item.label}
                        </span>
                      )}
                    </div>

                    {isExpanded && item.badge && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border shrink-0 whitespace-nowrap ${item.badgeColor || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Area: Daily Briefing & Operational Status */}
      <div className="mt-auto pt-3 border-t border-slate-100 space-y-2">
        {/* Daily Briefing CTA */}
        {isExpanded ? (
          <button
            id="sidebar-view-briefing-btn"
            onClick={onOpenDailyBriefing}
            className="w-full p-2.5 rounded-xl bg-[#F5F8FC] hover:bg-slate-100/80 border border-slate-200 hover:border-slate-300 transition-all text-left group cursor-pointer shadow-2xs"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                <Sparkles className="w-3.5 h-3.5 text-[#8B5CF6]" />
                <span>Daily Briefing</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1677FF] transition-colors" />
            </div>
            <p className="text-[10px] text-[#64748B] mt-0.5 line-clamp-1 font-normal">
              3 convergence zones recommended today
            </p>
          </button>
        ) : (
          <button
            id="sidebar-view-briefing-btn-compact"
            onClick={onOpenDailyBriefing}
            title="Daily Briefing"
            className="w-full h-9 rounded-xl bg-[#F5F8FC] hover:bg-slate-100/80 border border-slate-200 hover:border-slate-300 flex items-center justify-center text-[#8B5CF6] transition-all cursor-pointer shadow-2xs"
          >
            <Sparkles className="w-4 h-4" />
          </button>
        )}

        {/* System Status Section */}
        <div 
          title="All Systems Operational"
          className={`flex items-center ${isExpanded ? 'justify-between px-2.5' : 'justify-center'} py-2 text-[11px] text-[#64748B] bg-[#F5F8FC] rounded-xl border border-slate-200`}
        >
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#16A34A]"></span>
            </span>
            {isExpanded && (
              <span className="font-semibold text-[#0F172A] text-[10px] tracking-tight whitespace-nowrap overflow-hidden">
                All Systems Operational
              </span>
            )}
          </div>
          {isExpanded && (
            <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
          )}
        </div>
      </div>
    </>
  );

  // If Mobile drawer, render static full sidebar
  if (isMobile) {
    return (
      <aside
        id="orca-sidebar-mobile"
        className={`w-full h-full flex flex-col justify-between bg-white p-3 select-none ${className}`}
      >
        {renderSidebarContent()}
      </aside>
    );
  }

  // Desktop Hover-Reveal Sidebar with Stable Layout Wrapper
  return (
    <div
      id="orca-sidebar-wrapper"
      className={`relative h-full shrink-0 select-none z-40 hidden lg:block ${className}`}
      style={{ width: '68px' }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Invisible edge trigger zone at screen left edge */}
      <div 
        className="fixed top-0 left-0 bottom-0 w-4 z-50 pointer-events-auto cursor-pointer"
        onMouseEnter={handleMouseEnter}
        aria-hidden="true"
      />

      <aside
        id="orca-sidebar"
        className={`absolute top-0 left-0 bottom-0 h-full flex flex-col justify-between bg-white border-r border-[#E5EAF2] p-3 select-none z-40 overflow-hidden ${
          isExpanded 
            ? 'w-[264px] shadow-xl shadow-slate-300/40' 
            : 'w-[68px] shadow-none'
        }`}
        style={{
          transitionProperty: 'width, box-shadow',
          transitionDuration: '260ms',
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {renderSidebarContent()}
      </aside>
    </div>
  );
};
