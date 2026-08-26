import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Ship, 
  MapPin, 
  ShieldAlert, 
  Gauge, 
  CheckCircle2, 
  Save, 
  Radio,
  Fuel,
  Cloud,
  LogIn,
  Trash2,
  Plus,
  Compass,
  Anchor,
  User,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { 
  getUserVessels, 
  saveUserVessel, 
  deleteUserVessel,
  getDefaultVesselForUser 
} from '../services/vesselService';
import { UserVesselProfile } from '../types/firestore';
import { PageHeader } from '../components/common/PageHeader';

// Standard Vessel Category Presets with marine defaults
const VESSEL_PRESETS: Record<string, {
  defaultSpeed: number;
  fuelRate: number;
  waveLimit: number;
  windLimit: number;
  description: string;
}> = {
  'Country Craft (Catamaran / Canoe)': {
    defaultSpeed: 6.0,
    fuelRate: 4.0,
    waveLimit: 1.0,
    windLimit: 25,
    description: 'Traditional nearshore fishing craft with restricted wave clearance (≤ 1.0m).'
  },
  'Motorized FRP Boat (OBM 9.9 HP)': {
    defaultSpeed: 10.5,
    fuelRate: 8.5,
    waveLimit: 1.4,
    windLimit: 30,
    description: 'Outboard motor fiberglass craft suited for coastal trips up to 15 NM.'
  },
  'Mechanized Trawler (30–45 ft)': {
    defaultSpeed: 9.5,
    fuelRate: 14.5,
    waveLimit: 1.8,
    windLimit: 38,
    description: 'Inboard diesel trawler built for 3-5 day offshore voyages and rougher seas.'
  },
  'Deep Sea Tuna Longliner (>50 ft)': {
    defaultSpeed: 12.0,
    fuelRate: 26.0,
    waveLimit: 2.8,
    windLimit: 50,
    description: 'Commercial multi-day ocean vessel with heavy sea-keeping and refrigeration.'
  }
};

export const SettingsPage: React.FC = () => {
  const { user, profile, isFirebaseAvailable, signInWithGoogle } = useAuth();

  // Active User Identifier
  const activeUserId = user ? user.uid : 'guest';
  const activeUserName = profile?.displayName || (user ? ('displayName' in user ? user.displayName : null) : null) || 'Guest Mariner';

  // Saved vessels for the active user
  const [userVessels, setUserVessels] = useState<UserVesselProfile[]>([]);
  const [selectedVesselId, setSelectedVesselId] = useState<string>('');
  const [loadingVessels, setLoadingVessels] = useState<boolean>(false);

  // Form State (Controlled inputs)
  const [vesselType, setVesselType] = useState<string>('Mechanized Trawler (30–45 ft)');
  const [vesselName, setVesselName] = useState<string>('Meenavan-04');
  const [vesselReg, setVesselReg] = useState<string>('IND-TN-02-MM-894');
  const [defaultPort, setDefaultPort] = useState<string>('Chennai (Kasimedu Fishing Harbour)');
  const [fuelBurnPerHour, setFuelBurnPerHour] = useState<string>('14.5');
  const [maxSafeWave, setMaxSafeWave] = useState<string>('1.8');
  const [maxWindKmh, setMaxWindKmh] = useState<string>('38');
  const [cruiseSpeed, setCruiseSpeed] = useState<string>('9.5');

  // UI state
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [saveMessage, setSaveMessage] = useState<string>('Vessel Profile Saved');
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // 1. Synchronize whenever user identity changes (Account switching support)
  useEffect(() => {
    let isMounted = true;
    setLoadingVessels(true);

    getUserVessels(activeUserId, activeUserName).then((vessels) => {
      if (!isMounted) return;
      setUserVessels(vessels);

      if (vessels.length > 0) {
        const active = vessels[0];
        setSelectedVesselId(active.id);
        setVesselName(active.vesselName || '');
        setVesselType(active.vesselType || 'Mechanized Trawler (30–45 ft)');
        setVesselReg(active.registrationId || (activeUserId.includes('swetha') ? 'IND-TN-02-MM-894' : 'IND-TN-01-FP-201'));
        setDefaultPort(active.homePort || 'Chennai (Kasimedu Fishing Harbour)');
        setFuelBurnPerHour(String(active.fuelBurnRate ?? 14.5));
        setMaxSafeWave(String(active.waveLimit ?? 1.8));
        setMaxWindKmh(String(active.windLimit ?? 38));
        setCruiseSpeed(String(active.cruiseSpeed ?? 9.5));
      } else {
        // Generate default for fresh user
        const def = getDefaultVesselForUser(activeUserId, activeUserName);
        setSelectedVesselId(def.id);
        setVesselName(def.vesselName);
        setVesselType(def.vesselType);
        setVesselReg(def.registrationId || 'IND-TN-01-FP-201');
        setDefaultPort(def.homePort);
        setFuelBurnPerHour(String(def.fuelBurnRate));
        setMaxSafeWave(String(def.waveLimit));
        setMaxWindKmh(String(def.windLimit));
        setCruiseSpeed(String(def.cruiseSpeed));
      }
      setLoadingVessels(false);
    });

    return () => {
      isMounted = false;
    };
  }, [activeUserId, activeUserName, isFirebaseAvailable]);

  // Handle category change and optional preset recommendation
  const handleCategoryChange = (newType: string) => {
    setVesselType(newType);
    const preset = VESSEL_PRESETS[newType];
    if (preset) {
      // Auto-update parameters with recommended baseline
      setFuelBurnPerHour(String(preset.fuelRate));
      setMaxSafeWave(String(preset.waveLimit));
      setMaxWindKmh(String(preset.windLimit));
      setCruiseSpeed(String(preset.defaultSpeed));
    }
  };

  // Switch between saved vessels in the user's fleet
  const handleSelectSavedVessel = (vessel: UserVesselProfile) => {
    setSelectedVesselId(vessel.id);
    setVesselName(vessel.vesselName || '');
    setVesselType(vessel.vesselType || 'Mechanized Trawler (30–45 ft)');
    setVesselReg(vessel.registrationId || '');
    setDefaultPort(vessel.homePort || 'Chennai (Kasimedu Fishing Harbour)');
    setFuelBurnPerHour(String(vessel.fuelBurnRate ?? 14.5));
    setMaxSafeWave(String(vessel.waveLimit ?? 1.8));
    setMaxWindKmh(String(vessel.windLimit ?? 38));
    setCruiseSpeed(String(vessel.cruiseSpeed ?? 9.5));
  };

  // Create new vessel in user's profile
  const handleAddNewVessel = () => {
    const newId = `vessel-${Date.now().toString(36)}`;
    const newName = `Craft-${userVessels.length + 1}`;
    setSelectedVesselId(newId);
    setVesselName(newName);
    setVesselType('Motorized FRP Boat (OBM 9.9 HP)');
    setVesselReg(`IND-TN-${Math.floor(10 + Math.random() * 89)}-MM-${Math.floor(100 + Math.random() * 899)}`);
    setDefaultPort('Chennai (Kasimedu Fishing Harbour)');
    setFuelBurnPerHour('8.5');
    setMaxSafeWave('1.4');
    setMaxWindKmh('30');
    setCruiseSpeed('10.5');
  };

  // Delete vessel
  const handleDeleteVessel = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (userVessels.length <= 1) {
      alert('You must keep at least one primary vessel in your fleet.');
      return;
    }
    const ok = await deleteUserVessel(id, activeUserId);
    if (ok) {
      const remaining = userVessels.filter(v => v.id !== id);
      setUserVessels(remaining);
      if (selectedVesselId === id && remaining.length > 0) {
        handleSelectSavedVessel(remaining[0]);
      }
    }
  };

  // Save Vessel Configuration
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const parsedFuel = Math.max(0.5, parseFloat(fuelBurnPerHour) || 14.5);
    const parsedWave = Math.max(0.2, parseFloat(maxSafeWave) || 1.8);
    const parsedWind = Math.max(5, parseFloat(maxWindKmh) || 38);
    const parsedSpeed = Math.max(2, parseFloat(cruiseSpeed) || 9.5);

    const saved = await saveUserVessel({
      userId: activeUserId,
      vesselName: vesselName.trim() || 'Meenavan-04',
      vesselType,
      registrationId: vesselReg.trim() || 'IND-TN-02-MM-894',
      cruiseSpeed: parsedSpeed,
      fuelBurnRate: parsedFuel,
      waveLimit: parsedWave,
      windLimit: parsedWind,
      homePort: defaultPort,
      isDefault: true
    }, selectedVesselId);

    if (saved) {
      setUserVessels((prev) => {
        const filtered = prev.filter(v => v.id !== saved.id);
        return [saved, ...filtered];
      });
      setSelectedVesselId(saved.id);
      setSaveMessage(user ? 'Saved & Synced to Firestore Cloud' : 'Saved to Local Mariner Storage');
    }

    setIsSaving(false);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 4000);
  };

  return (
    <div id="orca-settings-page" className="flex-1 p-4 sm:p-6 space-y-5 max-w-4xl mx-auto w-full bg-[#F8FAFC]">
      {/* Header Banner */}
      <PageHeader
        title="Vessel Configuration"
        description="Customize boat engine parameters, safety boundaries, and marine dispatch preferences"
        icon={<Settings className="w-5 h-5 text-[#1677FF]" />}
        badge={user ? "Cloud Synced" : "Local / Demo Mode"}
        badgeColor={user ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"}
        actions={
          isSaved ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{saveMessage}</span>
            </div>
          ) : undefined
        }
      />

      {/* User Account Info Strip */}
      <div className="p-3.5 px-4 rounded-xl bg-white border border-[#E5EAF2] flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-[#1677FF] font-bold text-xs shrink-0">
            {activeUserName.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800 text-xs">{activeUserName}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-md font-mono font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                UID: {activeUserId.slice(0, 14)}...
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              {user ? (user.email || 'Authenticated User') : 'Guest Session — Data isolated to this browser'}
            </p>
          </div>
        </div>

        {!user && (
          <button
            type="button"
            onClick={signInWithGoogle}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1677FF] hover:bg-blue-600 text-white font-semibold text-xs cursor-pointer transition-colors shadow-xs"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In to Sync Fleet</span>
          </button>
        )}
      </div>

      {/* Fleet / Vessel Switcher Strip */}
      <div className="p-4 rounded-2xl bg-white border border-[#E5EAF2] space-y-3 shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
            <Anchor className="w-4 h-4 text-[#1677FF]" />
            <span>Active Fleet Profiles ({userVessels.length})</span>
          </div>
          <button
            type="button"
            onClick={handleAddNewVessel}
            className="flex items-center gap-1 text-xs font-bold text-[#1677FF] hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg border border-blue-200 cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Vessel</span>
          </button>
        </div>

        {/* Vessel Cards Pill List */}
        <div className="flex flex-wrap gap-2 pt-1">
          {userVessels.map((v) => {
            const isSelected = selectedVesselId === v.id;
            return (
              <div
                key={v.id}
                onClick={() => handleSelectSavedVessel(v)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-all border ${
                  isSelected
                    ? 'bg-[#1677FF]/10 text-[#1677FF] border-[#1677FF] font-bold shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Ship className="w-3.5 h-3.5 shrink-0" />
                <span>{v.vesselName}</span>
                <span className="text-[10px] opacity-70">({v.vesselType.split(' ')[0]})</span>
                {userVessels.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => handleDeleteVessel(v.id, e)}
                    className="p-1 hover:text-red-600 rounded-md hover:bg-red-50 cursor-pointer transition-colors"
                    title="Remove vessel"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="space-y-5 text-xs">
        {/* Vessel Specifications */}
        <div className="p-6 rounded-2xl bg-white border border-[#E5EAF2] space-y-4 shadow-2xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2 text-[#0F172A] font-bold uppercase tracking-wider">
              <Ship className="w-4 h-4 text-[#1677FF]" />
              <span>Vessel Profile & Classification</span>
            </div>
            <span className="text-[11px] text-slate-500 font-medium">
              Editing: <strong className="text-slate-800">{vesselName || 'Unnamed Vessel'}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Vessel Category */}
            <div>
              <label htmlFor="vessel-type-select" className="text-slate-700 font-bold block mb-1">
                Vessel Type / Category
              </label>
              <select
                id="vessel-type-select"
                value={vesselType}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-[#0F172A] focus:outline-none focus:border-[#1677FF] font-semibold cursor-pointer"
              >
                <option value="Country Craft (Catamaran / Canoe)">Country Craft (Catamaran / Canoe)</option>
                <option value="Motorized FRP Boat (OBM 9.9 HP)">Motorized FRP Boat (OBM 9.9 HP)</option>
                <option value="Mechanized Trawler (30–45 ft)">Mechanized Trawler (30–45 ft)</option>
                <option value="Deep Sea Tuna Longliner (>50 ft)">Deep Sea Tuna Longliner (&gt;50 ft)</option>
              </select>
              <p className="text-[11px] text-slate-500 mt-1">
                {VESSEL_PRESETS[vesselType]?.description || 'Custom maritime craft.'}
              </p>
            </div>

            {/* Vessel Name */}
            <div>
              <label htmlFor="vessel-name-input" className="text-slate-700 font-bold block mb-1">
                Vessel Name
              </label>
              <input
                id="vessel-name-input"
                type="text"
                value={vesselName}
                onChange={(e) => setVesselName(e.target.value)}
                placeholder="e.g. Meenavan-04"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-[#0F172A] focus:outline-none focus:border-[#1677FF] font-semibold"
                required
              />
            </div>

            {/* Fisheries Registration */}
            <div>
              <label htmlFor="vessel-reg-input" className="text-slate-700 font-bold block mb-1">
                Fisheries Dept. Registration ID
              </label>
              <input
                id="vessel-reg-input"
                type="text"
                value={vesselReg}
                onChange={(e) => setVesselReg(e.target.value)}
                placeholder="e.g. IND-TN-02-MM-894"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-[#0F172A] focus:outline-none focus:border-[#1677FF] font-mono font-semibold"
                required
              />
            </div>

            {/* Primary Base Port */}
            <div>
              <label htmlFor="vessel-port-select" className="text-slate-700 font-bold block mb-1">
                Primary Base Port
              </label>
              <select
                id="vessel-port-select"
                value={defaultPort}
                onChange={(e) => setDefaultPort(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-[#0F172A] focus:outline-none focus:border-[#1677FF] font-semibold cursor-pointer"
              >
                <optgroup label="India (East Coast)">
                  <option value="Chennai (Kasimedu Fishing Harbour)">Chennai (Kasimedu Fishing Harbour)</option>
                  <option value="Mahabalipuram Coast Guard Station">Mahabalipuram Coast Guard Station</option>
                  <option value="Visakhapatnam Fishing Harbour">Visakhapatnam Fishing Harbour</option>
                  <option value="Kolkata / Haldia Dock Complex">Kolkata / Haldia Dock Complex</option>
                  <option value="Puducherry Fishing Harbour">Puducherry Fishing Harbour</option>
                  <option value="Cuddalore Port">Cuddalore Port</option>
                  <option value="Nagapattinam Port">Nagapattinam Port</option>
                  <option value="Port Blair (Andaman & Nicobar)">Port Blair (Andaman & Nicobar)</option>
                </optgroup>
                <optgroup label="India (West Coast)">
                  <option value="Mumbai (Sassoon Dock)">Mumbai (Sassoon Dock)</option>
                  <option value="Kochi (Cochin Fisheries Harbour)">Kochi (Cochin Fisheries Harbour)</option>
                  <option value="Goa (Mormugao / Cutbona)">Goa (Mormugao / Cutbona)</option>
                </optgroup>
                <optgroup label="International Ports">
                  <option value="Singapore (Port of Singapore / PSA)">Singapore (Port of Singapore / PSA)</option>
                  <option value="Colombo (Port of Colombo, Sri Lanka)">Colombo (Port of Colombo, Sri Lanka)</option>
                  <option value="Dubai (Port Rashid / Jebel Ali, UAE)">Dubai (Port Rashid / Jebel Ali, UAE)</option>
                  <option value="Tokyo (Toyosu Port, Japan)">Tokyo (Toyosu Port, Japan)</option>
                </optgroup>
              </select>
            </div>
          </div>
        </div>

        {/* Safety Limits & Weather Thresholds */}
        <div className="p-6 rounded-2xl bg-white border border-[#E5EAF2] space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 text-[#0F172A] font-bold uppercase tracking-wider pb-3 border-b border-slate-100">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            <span>Safety Limits & Weather Thresholds</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Max Safe Wave Height */}
            <div>
              <label htmlFor="wave-limit-input" className="text-slate-700 font-bold block mb-1">
                Max Safe Wave (m)
              </label>
              <input
                id="wave-limit-input"
                type="number"
                step="0.1"
                min="0.2"
                max="10"
                value={maxSafeWave}
                onChange={(e) => setMaxSafeWave(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-[#0F172A] focus:outline-none focus:border-[#1677FF] font-semibold"
                required
              />
              <span className="text-[10px] text-slate-500 mt-0.5 block">Swell operating ceiling</span>
            </div>

            {/* Max Wind Speed */}
            <div>
              <label htmlFor="wind-limit-input" className="text-slate-700 font-bold block mb-1">
                Max Wind Speed (km/h)
              </label>
              <input
                id="wind-limit-input"
                type="number"
                step="1"
                min="5"
                max="120"
                value={maxWindKmh}
                onChange={(e) => setMaxWindKmh(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-[#0F172A] focus:outline-none focus:border-[#1677FF] font-semibold"
                required
              />
              <span className="text-[10px] text-slate-500 mt-0.5 block">Gale / squall threshold</span>
            </div>

            {/* Fuel Burn Rate */}
            <div>
              <label htmlFor="fuel-burn-input" className="text-slate-700 font-bold block mb-1">
                Fuel Burn (Liters/hr)
              </label>
              <input
                id="fuel-burn-input"
                type="number"
                step="0.5"
                min="0.5"
                max="200"
                value={fuelBurnPerHour}
                onChange={(e) => setFuelBurnPerHour(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-[#0F172A] focus:outline-none focus:border-[#1677FF] font-semibold"
                required
              />
              <span className="text-[10px] text-slate-500 mt-0.5 block">At cruising speed</span>
            </div>

            {/* Cruising Speed */}
            <div>
              <label htmlFor="cruise-speed-input" className="text-slate-700 font-bold block mb-1">
                Cruise Speed (knots)
              </label>
              <input
                id="cruise-speed-input"
                type="number"
                step="0.5"
                min="2"
                max="40"
                value={cruiseSpeed}
                onChange={(e) => setCruiseSpeed(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-[#0F172A] focus:outline-none focus:border-[#1677FF] font-semibold"
                required
              />
              <span className="text-[10px] text-slate-500 mt-0.5 block">Used for voyage ETA</span>
            </div>
          </div>
        </div>

        {/* Submit & Reset Buttons */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => handleCategoryChange(vesselType)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset to Category Defaults</span>
          </button>

          <button
            type="submit"
            id="save-vessel-config-btn"
            disabled={isSaving}
            className="px-6 py-3 rounded-xl bg-[#1677FF] hover:bg-blue-600 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving Configuration...' : 'Save Vessel Configuration'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
