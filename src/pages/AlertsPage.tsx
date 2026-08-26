import React from 'react';
import { SmartAlertCenter } from '../components/alerts/SmartAlertCenter';
import { SmartAlert } from '../types/smartAlert';
import { MarineAlert, LocationPoint } from '../types/marine';

interface AlertsPageProps {
  alerts?: MarineAlert[];
  selectedLocation?: LocationPoint;
  onAskOrca?: (query: string) => void;
  onNavigateToTab?: (tab: string) => void;
  onSelectZone?: (zoneId: string) => void;
  onOpenCompare?: (zoneAId: string, zoneBId: string) => void;
  onPreloadWhatIfScenario?: (params: any) => void;
  onFocusMapCoordinates?: (coords: { lat: number; lng: number; title: string }) => void;
  onAlertTriggeredInMission?: (alert: SmartAlert) => void;
}

export const AlertsPage: React.FC<AlertsPageProps> = ({ 
  onAskOrca,
  onNavigateToTab,
  onSelectZone,
  onOpenCompare,
  onPreloadWhatIfScenario,
  onFocusMapCoordinates,
  onAlertTriggeredInMission
}) => {
  return (
    <div id="orca-alerts-page" className="flex-1 flex flex-col min-h-0">
      <SmartAlertCenter
        onNavigateToTab={onNavigateToTab}
        onAskOrca={onAskOrca}
        onSelectZone={onSelectZone}
        onOpenCompare={onOpenCompare}
        onPreloadWhatIfScenario={onPreloadWhatIfScenario}
        onFocusMapCoordinates={onFocusMapCoordinates}
        onAlertTriggeredInMission={onAlertTriggeredInMission}
      />
    </div>
  );
};
