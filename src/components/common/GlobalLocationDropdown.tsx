import React, { useState, useEffect, useRef } from 'react';
import { useGlobalLocation } from '../../context/GlobalLocationContext';
import { GlobalLocation, LocationType } from '../../types/location';
import { 
  MapPin, 
  Search, 
  Globe2, 
  Compass, 
  Ship, 
  Waves, 
  Crosshair, 
  Sliders, 
  Check, 
  X,
  Radio,
  Sparkles,
  ChevronRight
} from 'lucide-react';

interface GlobalLocationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  align?: 'left' | 'right';
  className?: string;
  onSelectCallback?: (loc: GlobalLocation) => void;
}

export const GlobalLocationDropdown: React.FC<GlobalLocationDropdownProps> = ({
  isOpen,
  onClose,
  align = 'right',
  className = '',
  onSelectCallback
}) => {
  const { 
    currentLocation, 
    setLocation, 
    setCustomCoordinates, 
    allLocations 
  } = useGlobalLocation();

  const [searchFilter, setSearchFilter] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'all' | 'ports' | 'oceans' | 'custom'>('all');

  // Custom coordinate input state
  const [customLat, setCustomLat] = useState<string>(currentLocation.latitude.toFixed(4));
  const [customLng, setCustomLng] = useState<string>(currentLocation.longitude.toFixed(4));
  const [customName, setCustomName] = useState<string>('');
  const [customError, setCustomError] = useState<string>('');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Focus search when dropdown opens & update coordinate defaults
  useEffect(() => {
    if (isOpen) {
      setSearchFilter('');
      setCustomLat(currentLocation.latitude.toFixed(4));
      setCustomLng(currentLocation.longitude.toFixed(4));
      setCustomError('');
      setTimeout(() => {
        if (searchInputRef.current && activeTab !== 'custom') {
          searchInputRef.current.focus();
        }
      }, 50);
    }
  }, [isOpen, currentLocation, activeTab]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Escape key to close
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Filtered locations
  const filteredLocations = allLocations.filter((loc) => {
    if (activeTab === 'ports') {
      if (loc.locationType === 'ocean_region') return false;
    } else if (activeTab === 'oceans') {
      if (loc.locationType !== 'ocean_region') return false;
    }

    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase();
    return (
      loc.locationName.toLowerCase().includes(q) ||
      loc.country.toLowerCase().includes(q) ||
      loc.oceanRegion.toLowerCase().includes(q) ||
      loc.nearestPort.toLowerCase().includes(q) ||
      (loc.state && loc.state.toLowerCase().includes(q))
    );
  });

  const handleSelect = (loc: GlobalLocation) => {
    setLocation(loc);
    if (onSelectCallback) onSelectCallback(loc);
    onClose();
  };

  const handleApplyCustomCoords = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(customLat);
    const lng = parseFloat(customLng);

    if (isNaN(lat) || lat < -90 || lat > 90) {
      setCustomError('Latitude must be between -90.0000° and +90.0000°');
      return;
    }
    if (isNaN(lng) || lng < -180 || lng > 180) {
      setCustomError('Longitude must be between -180.0000° and +180.0000°');
      return;
    }

    setCustomError('');
    setCustomCoordinates({
      latitude: lat,
      longitude: lng,
      locationName: customName.trim() || undefined
    });
    onClose();
  };

  const getLocationTypeBadge = (type: LocationType) => {
    switch (type) {
      case 'ocean_region':
        return <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-blue-50 text-[#1677FF] border border-blue-100">Ocean Basin</span>;
      case 'port':
        return <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-100">Port</span>;
      case 'city':
        return <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-slate-100 text-slate-700 border border-slate-200">Coastal Hub</span>;
      case 'custom_coordinates':
        return <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-amber-50 text-amber-800 border border-amber-200">Custom Coords</span>;
      default:
        return <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-slate-100 text-slate-700 border border-slate-200">Marine Hub</span>;
    }
  };

  const getScopeBadge = (loc: GlobalLocation) => {
    const scope = loc.scopeStatus || (loc.inDemoCoverage ? 'LIVE' : 'SIMULATED');
    if (scope === 'LIVE') {
      return (
        <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-pulse"></span>
          LIVE
        </span>
      );
    }
    if (scope === 'DEMO') {
      return (
        <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-teal-50 text-teal-700 border border-teal-200 flex items-center gap-1 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00A6A6]"></span>
          DEMO
        </span>
      );
    }
    return (
      <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1 shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
        SIMULATED
      </span>
    );
  };

  const indiaLocations = filteredLocations.filter(loc => (loc.category === 'india_primary' || loc.country.toLowerCase().includes('india') || loc.id === 'colombo'));
  const globalLocations = filteredLocations.filter(loc => !(loc.category === 'india_primary' || loc.country.toLowerCase().includes('india') || loc.id === 'colombo'));

  return (
    <div
      ref={dropdownRef}
      id="orca-master-location-popover"
      className={`absolute ${align === 'left' ? 'left-0' : 'right-0'} top-full mt-2 w-[calc(100vw-1.5rem)] sm:w-96 rounded-2xl bg-white border border-[#E5EAF2] shadow-2xl p-3.5 z-50 animate-in fade-in zoom-in-95 origin-top duration-150 text-[#0F172A] flex flex-col max-h-[490px] ${className}`}
      style={{ minWidth: '300px', maxWidth: '440px', maxHeight: '490px' }}
      onWheel={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-50 border border-slate-200 text-[#1677FF]">
            <Globe2 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
              Operational Location
            </div>
            <div className="text-[10px] text-[#64748B] font-mono">
              Maritime Command Dispatch
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button 
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 transition-colors cursor-pointer"
            title="Close selector"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="grid grid-cols-4 gap-1 p-1 bg-[#F5F8FC] rounded-xl mt-2.5 border border-slate-200 shrink-0">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`py-1 rounded-lg text-[10px] font-bold transition-all text-center cursor-pointer ${
            activeTab === 'all'
              ? 'bg-white text-[#1677FF] shadow-xs'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          All
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('ports')}
          className={`py-1 rounded-lg text-[10px] font-bold transition-all text-center flex items-center justify-center gap-1 cursor-pointer ${
            activeTab === 'ports'
              ? 'bg-white text-[#1677FF] shadow-xs'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          <Ship className="w-3 h-3 hidden sm:inline" />
          Ports
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('oceans')}
          className={`py-1 rounded-lg text-[10px] font-bold transition-all text-center flex items-center justify-center gap-1 cursor-pointer ${
            activeTab === 'oceans'
              ? 'bg-white text-[#1677FF] shadow-xs'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          <Waves className="w-3 h-3 hidden sm:inline" />
          Basins
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('custom')}
          className={`py-1 rounded-lg text-[10px] font-bold transition-all text-center flex items-center justify-center gap-1 cursor-pointer ${
            activeTab === 'custom'
              ? 'bg-white text-[#1677FF] shadow-xs'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          <Crosshair className="w-3 h-3 hidden sm:inline" />
          Coords
        </button>
      </div>

      {/* Main Content: Search & List OR Custom Coordinates Form */}
      {activeTab !== 'custom' ? (
        <div className="mt-2.5 space-y-2 flex-1 min-h-0 flex flex-col">
          {/* Instant Search Bar */}
          <div className="relative shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              id="global-location-search-input"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search city, port, basin, or country..."
              className="w-full pl-9 pr-8 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#1677FF] transition-all font-mono"
            />
            {searchFilter && (
              <button
                type="button"
                onClick={() => setSearchFilter('')}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Locations Scroll List with Group Headers */}
          <div className="max-h-60 sm:max-h-68 overflow-y-auto space-y-3 pr-1.5 scroll-smooth overscroll-contain flex-1 min-h-0">
            {filteredLocations.length === 0 ? (
              <div className="p-4 text-center text-xs text-[#64748B]">
                No operational locations matching "{searchFilter}"
              </div>
            ) : (
              <>
                {/* Group 1: India / Primary Operations */}
                {indiaLocations.length > 0 && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between px-1 py-0.5 text-[10px] font-black tracking-wider text-[#64748B] uppercase">
                      <span>India / Primary Operations</span>
                      <span className="text-[9px] font-mono text-emerald-700 font-semibold">INCOIS & Live Feeds</span>
                    </div>
                    {indiaLocations.map((loc) => {
                      const isSelected = currentLocation.id === loc.id || 
                        (currentLocation.locationName.toLowerCase() === loc.locationName.toLowerCase());
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => handleSelect(loc)}
                          className={`w-full text-left p-2.5 rounded-xl transition-all flex items-start justify-between gap-2 border cursor-pointer ${
                            isSelected
                              ? 'bg-blue-50/70 border-[#1677FF] text-[#0F172A] shadow-2xs'
                              : 'bg-white border-slate-200 hover:bg-[#F5F8FC] text-[#0F172A]'
                          }`}
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            <div className="mt-0.5">
                              {loc.locationType === 'ocean_region' ? (
                                <Waves className="w-3.5 h-3.5 text-[#00A6A6] shrink-0" />
                              ) : loc.locationType === 'port' ? (
                                <Ship className="w-3.5 h-3.5 text-[#1677FF] shrink-0" />
                              ) : (
                                <MapPin className="w-3.5 h-3.5 text-[#1677FF] shrink-0" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-xs text-[#0F172A] truncate">
                                  {loc.locationName}
                                </span>
                                {getLocationTypeBadge(loc.locationType)}
                              </div>
                              <div className="text-[10px] text-[#64748B] font-mono mt-0.5 truncate">
                                {loc.oceanRegion} • Lat {loc.latitude.toFixed(2)}°, Lon {loc.longitude.toFixed(2)}°
                              </div>
                              <div className="text-[9px] text-slate-400 truncate mt-0.5">
                                {loc.nearestPort}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col items-end shrink-0 gap-1.5 mt-0.5">
                            {getScopeBadge(loc)}
                            {isSelected && (
                              <div className="w-4 h-4 rounded-full bg-[#1677FF] text-white flex items-center justify-center">
                                <Check className="w-3 h-3 stroke-[3]" />
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Group 2: Demo / Global Locations */}
                {globalLocations.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <div className="flex items-center justify-between px-1 py-0.5 text-[10px] font-black tracking-wider text-[#64748B] uppercase">
                      <span>Demo / Global Locations</span>
                      <span className="text-[9px] font-mono text-slate-500 font-semibold">Simulated Models</span>
                    </div>
                    {globalLocations.map((loc) => {
                      const isSelected = currentLocation.id === loc.id || 
                        (currentLocation.locationName.toLowerCase() === loc.locationName.toLowerCase());
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => handleSelect(loc)}
                          className={`w-full text-left p-2.5 rounded-xl transition-all flex items-start justify-between gap-2 border cursor-pointer ${
                            isSelected
                              ? 'bg-blue-50/70 border-[#1677FF] text-[#0F172A] shadow-2xs'
                              : 'bg-white border-slate-200 hover:bg-[#F5F8FC] text-[#0F172A]'
                          }`}
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            <div className="mt-0.5">
                              {loc.locationType === 'ocean_region' ? (
                                <Waves className="w-3.5 h-3.5 text-[#00A6A6] shrink-0" />
                              ) : loc.locationType === 'port' ? (
                                <Ship className="w-3.5 h-3.5 text-[#1677FF] shrink-0" />
                              ) : (
                                <MapPin className="w-3.5 h-3.5 text-[#1677FF] shrink-0" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-xs text-[#0F172A] truncate">
                                  {loc.locationName}
                                </span>
                                {getLocationTypeBadge(loc.locationType)}
                              </div>
                              <div className="text-[10px] text-[#64748B] font-mono mt-0.5 truncate">
                                {loc.oceanRegion} • Lat {loc.latitude.toFixed(2)}°, Lon {loc.longitude.toFixed(2)}°
                              </div>
                              <div className="text-[9px] text-slate-400 truncate mt-0.5">
                                {loc.nearestPort}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col items-end shrink-0 gap-1.5 mt-0.5">
                            {getScopeBadge(loc)}
                            {isSelected && (
                              <div className="w-4 h-4 rounded-full bg-[#1677FF] text-white flex items-center justify-center">
                                <Check className="w-3 h-3 stroke-[3]" />
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      ) : (
        /* Custom Coordinates Entry */
        <form onSubmit={handleApplyCustomCoords} className="mt-2.5 space-y-2.5 p-1 overflow-y-auto overscroll-contain flex-1 min-h-0">
          <div className="p-2.5 rounded-xl bg-[#F5F8FC] border border-slate-200 text-[11px] text-[#64748B] space-y-1">
            <div className="font-bold text-[#0F172A] flex items-center gap-1.5">
              <Crosshair className="w-3.5 h-3.5 text-[#1677FF]" />
              Manual Coordinate Fix
            </div>
            <p className="text-[10px] text-[#64748B] leading-relaxed">
              Enter target geographic coordinates for custom maritime waypoint synthesis.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-[#64748B] font-mono block mb-1">
                Latitude (-90° to +90°)
              </label>
              <input
                type="number"
                step="any"
                value={customLat}
                onChange={(e) => setCustomLat(e.target.value)}
                placeholder="13.0827"
                required
                className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-[#0F172A] font-mono focus:border-[#1677FF] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] text-[#64748B] font-mono block mb-1">
                Longitude (-180° to +180°)
              </label>
              <input
                type="number"
                step="any"
                value={customLng}
                onChange={(e) => setCustomLng(e.target.value)}
                placeholder="80.2707"
                required
                className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-[#0F172A] font-mono focus:border-[#1677FF] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] text-[#64748B] font-mono block mb-1">
              Waypoint Label (Optional)
            </label>
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="e.g. Off-shore Station Delta"
              className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-[#0F172A] focus:border-[#1677FF] focus:outline-none"
            />
          </div>

          {customError && (
            <div className="text-[10px] text-rose-600 font-mono p-1.5 rounded bg-rose-50 border border-rose-200">
              {customError}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2 rounded-xl bg-[#1677FF] hover:bg-blue-600 text-white font-bold text-xs transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer mt-1"
          >
            <Crosshair className="w-3.5 h-3.5" />
            Apply Operational Coordinates
          </button>
        </form>
      )}

      {/* Footer info strip */}
      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[9px] text-[#64748B]">
        <span className="flex items-center gap-1 font-semibold text-emerald-700">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]"></span>
          LIVE: INCOIS / ISRO Telemetry
        </span>
        <span className="flex items-center gap-1 font-semibold text-slate-500">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
          SIMULATED: Prototype Models
        </span>
      </div>
    </div>
  );
};
