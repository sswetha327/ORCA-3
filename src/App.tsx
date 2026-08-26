import React, { useState, useEffect, useMemo } from 'react';
import { 
  LocationPoint, 
  FishingZone, 
  MapLayerSettings, 
  MarineObservation, 
  WeatherObservation, 
  MarineAlert,
  PlottedVesselRoute 
} from './types/marine';
import { 
  COASTAL_LOCATIONS, 
  POTENTIAL_FISHING_ZONES, 
  INITIAL_MARINE_OBSERVATION, 
  INITIAL_WEATHER_OBSERVATION, 
  MARINE_ALERTS 
} from './data/marineData';
import { getSmartAlertsForLocation } from './data/smartAlertsData';
import { GlobalLocationProvider, useGlobalLocation } from './context/GlobalLocationContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { recordVoyageOutcome } from './services/voyageService';
import { GlobalLocation } from './types/location';

// Navigation Components
import { Sidebar, ActiveTab } from './components/navigation/Sidebar';
import { TopBar } from './components/navigation/TopBar';

// Page Components
import { DashboardPage } from './pages/DashboardPage';
import { ExploreMapPage } from './pages/ExploreMapPage';
import { ChatWithOrcaPage } from './pages/ChatWithOrcaPage';
import { FishingZonesPage } from './pages/FishingZonesPage';
import { WeatherOceanPage } from './pages/WeatherOceanPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { CompareZonesPage } from './pages/CompareZonesPage';
import { TimeMachinePage } from './pages/TimeMachinePage';
import { WhatIfSimulatorPage } from './pages/WhatIfSimulatorPage';
import { AlertsPage } from './pages/AlertsPage';
import { ReportsPage } from './pages/ReportsPage';
import { CommunityPulsePage } from './pages/CommunityPulsePage';
import { SettingsPage } from './pages/SettingsPage';

// Modals
import { DailyBriefingModal } from './components/dashboard/DailyBriefingModal';
import { MissionConfirmationModal } from './components/mission/MissionConfirmationModal';
import { MissionCompletionModal } from './components/mission/MissionCompletionModal';
import { MissionAbortModal } from './components/mission/MissionAbortModal';
import { useVoyageMission } from './hooks/useVoyageMission';

function AppContent() {
  // Navigation & View state
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [isDailyBriefingOpen, setIsDailyBriefingOpen] = useState<boolean>(false);

  // Global Master Location
  const { 
    currentLocation, 
    locationPoint, 
    setLocation, 
    setCustomCoordinates, 
    marineObservation, 
    weatherObservation,
    allLocations
  } = useGlobalLocation();

  // Voyage / Mission Simulation Engine Hook
  const {
    mission: activeMission,
    isConfirmationOpen,
    isCompletionOpen,
    isAbortOpen,
    pendingRoute,
    initiateVoyageConfirmation,
    confirmAndStartMission,
    pauseMission,
    resumeMission,
    abortMission,
    resetMission,
    setSpeedMultiplier,
    toggleSimulatedWeatherEvent,
    injectDynamicAlertToMission,
    closeConfirmationModal,
    closeCompletionModal,
    closeAbortModal
  } = useVoyageMission();

  // Authentication & Cloud Sync
  const { user, profile } = useAuth();

  // Selected Potential Fishing Zone
  const [selectedZone, setSelectedZone] = useState<FishingZone | null>(POTENTIAL_FISHING_ZONES[0]);

  // Compare zones state
  const [compareZoneAId, setCompareZoneAId] = useState<string>('zone-a');
  const [compareZoneBId, setCompareZoneBId] = useState<string>('zone-b');

  // Preloaded What-If Scenario state (from Smart Alert Center)
  const [preloadedScenarioParams, setPreloadedScenarioParams] = useState<any>(null);

  // Map Layer Settings
  const [mapLayers, setMapLayers] = useState<MapLayerSettings>({
    sst: true,
    chlorophyll: true,
    wind: true,
    waves: true,
    currents: false,
    fishingZones: true,
    oceanFloats: true,
    alerts: true,
    bathymetry: false,
    eezBoundary: true,
    vessels: false
  });

  const [alerts, setAlerts] = useState<MarineAlert[]>(MARINE_ALERTS);
  const [activePlottedRoute, setActivePlottedRoute] = useState<PlottedVesselRoute | null>(null);

  // Derive localized Smart Alerts count for TopBar & Sidebar notifications
  const activeLocationSmartAlerts = useMemo(() => {
    return getSmartAlertsForLocation(
      currentLocation.locationName,
      currentLocation.latitude,
      currentLocation.longitude
    );
  }, [currentLocation]);

  const activeCriticalAlertsCount = useMemo(() => {
    const criticals = activeLocationSmartAlerts.filter((a) => a.severity === 'CRITICAL').length;
    return criticals > 0 ? criticals : activeLocationSmartAlerts.length;
  }, [activeLocationSmartAlerts]);

  // Handle Layer Toggle
  const handleToggleLayer = (layerKey: keyof MapLayerSettings) => {
    setMapLayers((prev) => ({
      ...prev,
      [layerKey]: !prev[layerKey]
    }));
  };

  // Handle Location Change
  const handleSelectLocation = (loc: LocationPoint | GlobalLocation) => {
    setLocation(loc);
  };

  const [chatInitialQuery, setChatInitialQuery] = useState<string>('');

  // Handle Natural Language Search in TopBar
  const handleTopBarSearch = (query: string) => {
    if (!query) return;
    const qLower = query.toLowerCase();
    
    // Check if query mentions a master location
    const matchedLoc = allLocations.find((l) => 
      qLower.includes(l.locationName.toLowerCase().split(',')[0].trim()) ||
      qLower.includes(l.oceanRegion.toLowerCase()) ||
      qLower.includes(l.nearestPort.toLowerCase())
    );

    if (matchedLoc) {
      setLocation(matchedLoc);
    }
    setChatInitialQuery(query);
    setActiveTab('chat_orca');
  };

  const handleAskOrca = (query?: string) => {
    if (query) {
      setChatInitialQuery(query);
    }
    setActiveTab('chat_orca');
  };

  // Open Compare Page with specific IDs
  const handleOpenCompare = (zoneAId: string, zoneBId: string) => {
    setCompareZoneAId(zoneAId);
    setCompareZoneBId(zoneBId);
    setActiveTab('compare_zones');
  };

  // Auto-sync Firebase defaultLocation to GlobalLocationContext when profile loads
  useEffect(() => {
    if (profile?.defaultLocation && user) {
      const alreadySyncedKey = `orca_synced_default_loc_${user.uid}`;
      const hasSynced = sessionStorage.getItem(alreadySyncedKey);
      if (!hasSynced) {
        setLocation(profile.defaultLocation.id || profile.defaultLocation.locationName);
        sessionStorage.setItem(alreadySyncedKey, 'true');
      }
    }
  }, [profile, user, setLocation]);

  // Log completed/aborted voyages to Cloud Firestore
  useEffect(() => {
    if (isCompletionOpen && activeMission && user) {
      recordVoyageOutcome({
        userId: user.uid,
        location: `${activeMission.departurePortName || 'Port'} ➔ ${activeMission.destinationZoneName || 'PFZ'}`,
        departurePort: activeMission.departurePortName || 'Departure Port',
        destinationPFZ: activeMission.destinationZoneName || 'Target Zone',
        vessel: {
          name: activeMission.vesselType,
          type: activeMission.vesselType,
          cruiseSpeed: activeMission.cruiseSpeedKnots
        },
        distance: activeMission.distanceTotalNm,
        travelTime: Math.round(activeMission.elapsedSeconds / 60),
        fuelUsed: Number((activeMission.fuelUsedLiters || 0).toFixed(1)),
        safetyDecision: activeMission.safetyStatus,
        startTime: activeMission.startTimeFormatted,
        endTime: activeMission.completedAt || new Date().toLocaleTimeString(),
        outcome: 'COMPLETED',
        safetyEventsCount: activeMission.safetyEvents?.length || 0
      });
    }
  }, [isCompletionOpen, activeMission, user]);

  useEffect(() => {
    if (isAbortOpen && activeMission && user) {
      recordVoyageOutcome({
        userId: user.uid,
        location: `${activeMission.departurePortName || 'Port'} ➔ ${activeMission.destinationZoneName || 'PFZ'}`,
        departurePort: activeMission.departurePortName || 'Departure Port',
        destinationPFZ: activeMission.destinationZoneName || 'Target Zone',
        vessel: {
          name: activeMission.vesselType,
          type: activeMission.vesselType,
          cruiseSpeed: activeMission.cruiseSpeedKnots
        },
        distance: activeMission.distanceTotalNm,
        travelTime: Math.round(activeMission.elapsedSeconds / 60),
        fuelUsed: Number((activeMission.fuelUsedLiters || 0).toFixed(1)),
        safetyDecision: activeMission.safetyStatus,
        startTime: activeMission.startTimeFormatted,
        endTime: activeMission.abortedAt || new Date().toLocaleTimeString(),
        outcome: 'ABORTED',
        safetyEventsCount: activeMission.safetyEvents?.length || 0,
        notes: activeMission.abortReason
      });
    }
  }, [isAbortOpen, activeMission, user]);

  // Auto-open briefing once for first-time session
  useEffect(() => {
    const hasSeenBriefing = sessionStorage.getItem('orca_briefing_seen');
    if (!hasSeenBriefing) {
      setIsDailyBriefingOpen(true);
      sessionStorage.setItem('orca_briefing_seen', 'true');
    }
  }, []);

  return (
    <div id="orca-marine-app" className="flex h-screen w-screen overflow-hidden bg-[#F8FAFC] text-[#0F172A] font-sans">
      {/* Desktop Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setIsMobileMenuOpen(false);
        }}
        onOpenDailyBriefing={() => setIsDailyBriefingOpen(true)}
        alertsCount={activeCriticalAlertsCount}
      />

      {/* Mobile Drawer Navigation */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-72 h-full bg-white border-r border-slate-200 shadow-2xl flex flex-col">
            <Sidebar
              activeTab={activeTab}
              onSelectTab={(tab) => {
                setActiveTab(tab);
                setIsMobileMenuOpen(false);
              }}
              onOpenDailyBriefing={() => {
                setIsDailyBriefingOpen(true);
                setIsMobileMenuOpen(false);
              }}
              alertsCount={activeCriticalAlertsCount}
              isMobile={true}
              className="w-full h-full border-0"
            />
          </div>
        </div>
      )}

      {/* Main Content Area (Unified scroll container where TopBar scrolls naturally with page content) */}
      <div id="orca-main-scroll-container" className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto overflow-x-hidden bg-[#F8FAFC]">
        {/* Master Top Header Bar (Normal Document Flow) */}
        <TopBar
          selectedLocation={currentLocation}
          onSelectLocation={handleSelectLocation}
          onSelectCustomCoordinates={(lat, lng, name) => setCustomCoordinates({ latitude: lat, longitude: lng, locationName: name })}
          onSearchSubmit={handleTopBarSearch}
          onOpenAlerts={() => setActiveTab('alerts')}
          onOpenDailyBriefing={() => setIsDailyBriefingOpen(true)}
          onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          isMobileMenuOpen={isMobileMenuOpen}
          alertsCount={activeCriticalAlertsCount}
        />

        {/* Tab View Routing */}
        <main className="flex-1 flex flex-col min-h-0 relative">
          {activeTab === 'dashboard' && (
            <DashboardPage
              selectedLocation={locationPoint}
              onSelectLocation={handleSelectLocation}
              layers={mapLayers}
              onToggleLayer={handleToggleLayer}
              marineObs={marineObservation}
              weatherObs={weatherObservation}
              alerts={alerts}
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
              onNavigateToTab={setActiveTab}
              onOpenCompare={handleOpenCompare}
              activeMission={activeMission}
              onStartVoyage={initiateVoyageConfirmation}
              onPauseMission={pauseMission}
              onResumeMission={resumeMission}
              onAbortMission={abortMission}
              onSetSimulationSpeed={setSpeedMultiplier}
              onAskOrca={handleAskOrca}
            />
          )}

          {activeTab === 'explore_map' && (
            <ExploreMapPage
              selectedLocation={locationPoint}
              onSelectLocation={handleSelectLocation}
              layers={mapLayers}
              onToggleLayer={handleToggleLayer}
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
              onAskOrca={handleAskOrca}
              onNavigateToTab={setActiveTab}
              plottedRoute={activePlottedRoute}
              onClearPlottedRoute={() => setActivePlottedRoute(null)}
              activeMission={activeMission}
              onPauseMission={pauseMission}
              onResumeMission={resumeMission}
              onAbortMission={abortMission}
            />
          )}

          {activeTab === 'chat_orca' && (
            <ChatWithOrcaPage
              selectedLocation={locationPoint}
              initialQuery={chatInitialQuery}
              onApplyMapFilters={() => {}}
              onSelectZone={setSelectedZone}
              onOpenCompare={handleOpenCompare}
              onNavigateToTab={setActiveTab}
            />
          )}

          {activeTab === 'what_if' && (
            <WhatIfSimulatorPage
              onNavigateToTab={setActiveTab}
              onSelectZone={setSelectedZone}
              onPlotScenarioRoute={(route) => {
                setActivePlottedRoute(route);
              }}
              onAskOrcaScenario={(query) => {
                handleAskOrca(query);
              }}
              preloadedScenario={preloadedScenarioParams}
            />
          )}

          {activeTab === 'fishing_zones' && (
            <FishingZonesPage
              selectedLocation={locationPoint}
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
              onNavigateToTab={setActiveTab}
              onAskOrca={handleAskOrca}
              onCompareZone={handleOpenCompare}
            />
          )}

          {activeTab === 'weather_ocean' && (
            <WeatherOceanPage
              selectedLocation={locationPoint}
              marineObs={marineObservation}
              weatherObs={weatherObservation}
              onAskOrca={handleAskOrca}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsPage selectedLocation={locationPoint} />
          )}

          {activeTab === 'compare_zones' && (
            <CompareZonesPage
              selectedLocation={locationPoint}
              initialZoneAId={compareZoneAId}
              initialZoneBId={compareZoneBId}
              onAskOrca={handleAskOrca}
              onSelectZone={setSelectedZone}
              onNavigateToTab={setActiveTab}
            />
          )}

          {activeTab === 'time_machine' && (
            <TimeMachinePage
              selectedLocation={locationPoint}
            />
          )}

          {activeTab === 'alerts' && (
            <AlertsPage
              alerts={alerts}
              selectedLocation={locationPoint}
              onAskOrca={handleAskOrca}
              onNavigateToTab={setActiveTab}
              onSelectZone={setSelectedZone}
              onOpenCompare={handleOpenCompare}
              onPreloadWhatIfScenario={(params) => {
                setPreloadedScenarioParams(params);
                setActiveTab('what_if');
              }}
              onAlertTriggeredInMission={(alert) => {
                injectDynamicAlertToMission(alert);
              }}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsPage
              selectedLocation={locationPoint}
              onAskOrca={handleAskOrca}
            />
          )}

          {activeTab === 'community' && (
            <CommunityPulsePage />
          )}

          {activeTab === 'settings' && (
            <SettingsPage />
          )}
        </main>
      </div>

      {/* Mission Confirmation Modal */}
      {pendingRoute && (
        <MissionConfirmationModal
          isOpen={isConfirmationOpen}
          onClose={closeConfirmationModal}
          onConfirmStart={confirmAndStartMission}
          route={pendingRoute.route}
          activeLocationName={pendingRoute.activeLocationName || currentLocation.locationName}
          safetyVerdict={pendingRoute.safetyVerdict}
          safetyBadgeTitle={pendingRoute.safetyBadgeTitle}
          safetyConsensusScore={pendingRoute.safetyConsensusScore}
        />
      )}

      {/* Mission Completion Modal */}
      {activeMission && (
        <MissionCompletionModal
          isOpen={isCompletionOpen}
          onClose={closeCompletionModal}
          mission={activeMission}
          onViewReport={() => {
            closeCompletionModal();
            setActiveTab('reports');
          }}
          onNewMission={() => {
            closeCompletionModal();
            resetMission();
            setActiveTab('dashboard');
          }}
        />
      )}

      {/* Mission Abort Modal */}
      {activeMission && (
        <MissionAbortModal
          isOpen={isAbortOpen}
          onClose={closeAbortModal}
          mission={activeMission}
          onViewReport={() => {
            closeAbortModal();
            setActiveTab('reports');
          }}
          onReturnToRoutePlanner={() => {
            closeAbortModal();
            resetMission();
            setActiveTab('dashboard');
          }}
        />
      )}

      {/* Daily Briefing Modal */}
      <DailyBriefingModal
        isOpen={isDailyBriefingOpen}
        onClose={() => setIsDailyBriefingOpen(false)}
        location={locationPoint}
        onSelectZone={(zone) => {
          setSelectedZone(zone);
          setActiveTab('dashboard');
        }}
        onViewZone={(zone) => {
          setSelectedZone(zone);
          setActiveTab('dashboard');
        }}
        onAskOrca={() => {
          setActiveTab('chat_orca');
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <GlobalLocationProvider>
        <AppContent />
      </GlobalLocationProvider>
    </AuthProvider>
  );
}
