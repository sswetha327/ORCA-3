import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useGlobalLocation } from '../../context/GlobalLocationContext';
import { 
  User as UserIcon, 
  LogIn, 
  LogOut, 
  Cloud, 
  CloudOff, 
  MapPin, 
  Check, 
  ShieldCheck,
  ChevronDown,
  Anchor,
  AlertCircle,
  Zap,
  Mail,
  Lock,
  Compass,
  Ship,
  Sparkles
} from 'lucide-react';

export const UserProfileMenu: React.FC = () => {
  const { 
    user, 
    profile, 
    loading, 
    isFirebaseAvailable, 
    error,
    isUnauthorizedDomain,
    clearError,
    signInWithGoogle,
    signInAsCaptain,
    signInWithEmail,
    signUpWithEmail,
    signOut, 
    saveDefaultLocation 
  } = useAuth();
  
  const { currentLocation } = useGlobalLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'captain' | 'email' | 'google'>('captain');
  const [captainName, setCaptainName] = useState('Capt. Swetha');
  const [vesselCallsign, setVesselCallsign] = useState('IND-ORCA-01');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingLoc, setIsSavingLoc] = useState(false);
  const [locSavedSuccess, setLocSavedSuccess] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleSetDefaultLocation = async () => {
    if (!user) return;
    setIsSavingLoc(true);
    const success = await saveDefaultLocation(currentLocation);
    setIsSavingLoc(false);
    if (success) {
      setLocSavedSuccess(true);
      setTimeout(() => setLocSavedSuccess(false), 3000);
    }
  };

  const handleCaptainSignIn = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSubmitting(true);
    clearError();
    await signInAsCaptain(captainName.trim() || 'Captain Swetha', vesselCallsign.trim() || 'IND-ORCA-01');
    setIsSubmitting(false);
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !passwordInput.trim()) return;
    setIsSubmitting(true);
    clearError();
    if (isRegistering) {
      await signUpWithEmail(emailInput.trim(), passwordInput.trim(), captainName.trim() || 'Mariner Officer');
    } else {
      await signInWithEmail(emailInput.trim(), passwordInput.trim());
    }
    setIsSubmitting(false);
  };

  const handleGoogleSignIn = async () => {
    setIsSubmitting(true);
    clearError();
    await signInWithGoogle();
    setIsSubmitting(false);
  };

  const isCurrentLocDefault = profile?.defaultLocation?.id === currentLocation.id || 
    profile?.defaultLocation?.locationName === currentLocation.locationName;

  const userDisplayName = user?.displayName || profile?.displayName || 'Captain Arul';
  const userRole = user?.isAnonymous ? 'Master Mariner (Pass)' : 'Verified Operator';
  const userInitials = userDisplayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'CA';

  return (
    <div className="relative" ref={menuRef}>
      {/* Trigger Button */}
      {user ? (
        <button
          id="user-profile-menu-btn"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-all cursor-pointer shadow-xs group"
          title="Account & Cloud Sync Settings"
        >
          {user.photoURL ? (
            <img 
              src={user.photoURL} 
              alt={userDisplayName} 
              className="w-7 h-7 rounded-md object-cover border border-slate-200"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-7 h-7 rounded-md bg-[#0F172A] flex items-center justify-center text-white font-bold text-xs">
              {userInitials}
            </div>
          )}

          <div className="text-left hidden xl:block">
            <div className="text-xs font-bold text-[#0F172A] truncate max-w-[120px]">
              {userDisplayName}
            </div>
            <div className="text-[10px] text-slate-500 font-medium">
              {userRole}
            </div>
          </div>

          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      ) : (
        <div className="flex items-center gap-1.5">
          {/* Guest pill */}
          <button
            id="user-guest-info-btn"
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition-all cursor-pointer text-xs"
            title="Captain Profile / Sign In"
          >
            <div className="w-6 h-6 rounded-md bg-blue-50 text-[#1677FF] border border-blue-200 flex items-center justify-center font-bold text-[10px]">
              CA
            </div>
            <div className="text-left hidden sm:block">
              <div className="text-xs font-bold text-[#0F172A] leading-tight">Guest Mode</div>
              <div className="text-[9px] text-slate-500">Click to Sign In</div>
            </div>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          <button
            id="user-signin-btn"
            onClick={() => {
              setIsOpen(true);
            }}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1677FF] hover:bg-blue-600 text-white font-bold text-xs transition-colors shadow-xs cursor-pointer disabled:opacity-50"
            title="Sign In to ORCA"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
        </div>
      )}

      {/* Popover Dropdown */}
      {isOpen && (
        <div 
          id="user-profile-dropdown"
          className="absolute right-0 mt-2 w-88 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        >
          {/* Header */}
          <div className="p-4 bg-slate-50 border-b border-slate-200">
            {user ? (
              <div className="flex items-center gap-3">
                {user.photoURL ? (
                  <img 
                    src={user.photoURL} 
                    alt={userDisplayName} 
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-[#0F172A] text-white font-bold text-base flex items-center justify-center shadow-xs">
                    {userInitials}
                  </div>
                )}
                <div className="overflow-hidden flex-1">
                  <div className="font-bold text-sm text-[#0F172A] truncate">
                    {userDisplayName}
                  </div>
                  <div className="text-xs text-slate-500 font-mono truncate">
                    {user.email || `ID: ${user.uid.slice(0, 10)}...`}
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-[10px] text-emerald-700 font-semibold">
                      Firebase Firestore Sync Active
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                    <Ship className="w-4 h-4 text-[#1677FF]" />
                    ORCA Maritime Sign In
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-50 text-[#1677FF] border border-blue-200">
                    Cloud Enabled
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Sign in to authenticate with Firebase, sync vessel telemetry, and save default operational ports.
                </p>

                {/* Authentication Method Tabs */}
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/80 rounded-lg mt-3 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('captain');
                      clearError();
                    }}
                    className={`py-1.5 px-2 rounded-md transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      authMode === 'captain' 
                        ? 'bg-white text-[#0F172A] shadow-xs' 
                        : 'text-slate-600 hover:text-[#0F172A]'
                    }`}
                  >
                    <Zap className="w-3 h-3 text-amber-500" />
                    <span>1-Click Pass</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('email');
                      clearError();
                    }}
                    className={`py-1.5 px-2 rounded-md transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      authMode === 'email' 
                        ? 'bg-white text-[#0F172A] shadow-xs' 
                        : 'text-slate-600 hover:text-[#0F172A]'
                    }`}
                  >
                    <Mail className="w-3 h-3 text-[#1677FF]" />
                    <span>Email</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('google');
                      clearError();
                    }}
                    className={`py-1.5 px-2 rounded-md transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      authMode === 'google' 
                        ? 'bg-white text-[#0F172A] shadow-xs' 
                        : 'text-slate-600 hover:text-[#0F172A]'
                    }`}
                  >
                    <LogIn className="w-3 h-3 text-emerald-600" />
                    <span>Google</span>
                  </button>
                </div>

                {/* Tab 1: 1-Click Captain Pass (Always 100% works on any domain) */}
                {authMode === 'captain' && (
                  <form onSubmit={handleCaptainSignIn} className="mt-3 space-y-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Captain / Officer Name
                      </label>
                      <input
                        type="text"
                        value={captainName}
                        onChange={(e) => setCaptainName(e.target.value)}
                        placeholder="e.g. Capt. Swetha"
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-hidden focus:border-[#1677FF] focus:ring-1 focus:ring-[#1677FF]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Vessel Callsign / ID
                      </label>
                      <input
                        type="text"
                        value={vesselCallsign}
                        onChange={(e) => setVesselCallsign(e.target.value)}
                        placeholder="e.g. IND-ORCA-01"
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-hidden focus:border-[#1677FF] focus:ring-1 focus:ring-[#1677FF]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-xs cursor-pointer disabled:opacity-50"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>{isSubmitting ? 'Authenticating...' : 'Sign In with 1-Click Captain Pass'}</span>
                    </button>
                    <p className="text-[10px] text-slate-500 text-center">
                      Instant direct Firebase sign-in with full Firestore persistence. No domain restrictions.
                    </p>
                  </form>
                )}

                {/* Tab 2: Email Sign In / Sign Up */}
                {authMode === 'email' && (
                  <form onSubmit={handleEmailAuth} className="mt-3 space-y-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="swetha@maritime.gov.in"
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-hidden focus:border-[#1677FF] focus:ring-1 focus:ring-[#1677FF]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Password
                      </label>
                      <input
                        type="password"
                        required
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-hidden focus:border-[#1677FF] focus:ring-1 focus:ring-[#1677FF]"
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>{isRegistering ? 'Already have an account?' : 'New officer?'}</span>
                      <button
                        type="button"
                        onClick={() => setIsRegistering(!isRegistering)}
                        className="text-[#1677FF] hover:underline font-semibold cursor-pointer"
                      >
                        {isRegistering ? 'Switch to Sign In' : 'Create Account'}
                      </button>
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-[#1677FF] hover:bg-blue-600 text-white font-bold text-xs transition-colors shadow-xs cursor-pointer disabled:opacity-50"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>{isSubmitting ? 'Processing...' : isRegistering ? 'Register Officer Account' : 'Sign In with Email'}</span>
                    </button>
                  </form>
                )}

                {/* Tab 3: Google Sign In */}
                {authMode === 'google' && (
                  <div className="mt-3 space-y-3">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Authenticate with your Google Account for real-time Firestore sync across devices.
                    </p>
                    
                    <button
                      type="button"
                      id="google-signin-action-btn"
                      onClick={handleGoogleSignIn}
                      disabled={isSubmitting}
                      className="w-full flex items-center justify-center gap-2.5 py-2.5 px-3 rounded-lg bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs transition-all shadow-xs border border-slate-300 cursor-pointer disabled:opacity-50 hover:border-slate-400"
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                      <span>{isSubmitting ? 'Signing in with Google...' : 'Sign In with Google Account'}</span>
                    </button>

                    <div className="pt-2 border-t border-slate-200 text-center">
                      <div className="text-[11px] text-slate-500 font-mono">
                        User: <span className="font-semibold text-slate-700">swethasarveshvaran27@gmail.com</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Error Banner if any real error occurs */}
                {error && !isUnauthorizedDomain && (
                  <div className="mt-3 p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-900 text-xs">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="font-semibold text-[11px] text-red-800">
                          Sign-in notice
                        </div>
                        <p className="text-[10px] text-red-700 leading-tight mt-0.5">{error}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Cloud Sync Status Indicator */}
          <div className="px-4 py-2 bg-slate-100/70 border-b border-slate-200 flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-1.5">
              {isFirebaseAvailable ? (
                <Cloud className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <CloudOff className="w-3.5 h-3.5 text-amber-600" />
              )}
              <span className={isFirebaseAvailable ? 'text-emerald-700 font-medium' : 'text-amber-700'}>
                {isFirebaseAvailable ? 'Cloud Database Online' : 'Local Mode'}
              </span>
            </div>
            <span className="text-[10px] text-slate-500">
              {isFirebaseAvailable ? 'Firestore Active' : 'Offline Safe'}
            </span>
          </div>

          {/* User Preferences & Default Location */}
          {user && (
            <div className="p-4 space-y-3 border-b border-slate-200">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Operational Location Preference
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Default Port / Sector:</span>
                  <span className="font-bold text-[#0F172A]">
                    {profile?.defaultLocation?.locationName || 'Not configured'}
                  </span>
                </div>
                {profile?.defaultLocation && (
                  <div className="text-[10px] text-[#1677FF] font-mono mt-0.5">
                    {profile.defaultLocation.latitude.toFixed(2)}°N, {profile.defaultLocation.longitude.toFixed(2)}°E
                  </div>
                )}
              </div>

              {/* Set Current as Default button */}
              <button
                onClick={handleSetDefaultLocation}
                disabled={isSavingLoc || isCurrentLocDefault}
                className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                  isCurrentLocDefault
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                {locSavedSuccess || isCurrentLocDefault ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Current Sector is Default</span>
                  </>
                ) : isSavingLoc ? (
                  <span>Saving to Cloud...</span>
                ) : (
                  <>
                    <MapPin className="w-3.5 h-3.5 text-[#1677FF]" />
                    <span>Set "{currentLocation.locationName.split(',')[0]}" as Default</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Quick Info & Sign Out */}
          <div className="p-3 bg-slate-50 flex items-center justify-between">
            <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>ISRO SIH26176</span>
            </div>

            {user && (
              <button
                onClick={() => {
                  signOut();
                  setIsOpen(false);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

