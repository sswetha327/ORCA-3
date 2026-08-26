import React from 'react';
import { LocationPoint, FishingZone } from '../types/marine';
import { OrcaAssistantPanel } from '../components/chat/OrcaAssistantPanel';
import { BrainCircuit, Radio, Sparkles } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';

interface ChatWithOrcaPageProps {
  selectedLocation: LocationPoint;
  onApplyMapFilters: (intentResult: any) => void;
  onSelectZone: (zone: FishingZone | null) => void;
  onOpenCompare: (zoneAId: string, zoneBId: string) => void;
  onNavigateToTab: (tabId: any) => void;
  initialQuery?: string;
}

export const ChatWithOrcaPage: React.FC<ChatWithOrcaPageProps> = ({
  selectedLocation,
  onApplyMapFilters,
  onSelectZone,
  onOpenCompare,
  onNavigateToTab,
  initialQuery
}) => {
  return (
    <div id="orca-chat-dedicated-page" className="flex-1 p-4 md:p-6 flex flex-col gap-4 max-w-6xl mx-auto w-full bg-[#F8FAFC]">
      {/* Consistent Page Header */}
      <PageHeader
        title="Chat with ORCA"
        description="7-Agent collaborative reasoning engine for fishing zones, departure windows & safety"
        icon={<BrainCircuit className="w-5 h-5 text-purple-600" />}
        badge="AI Reasoning"
        badgeColor="bg-purple-50 text-purple-700 border-purple-200"
      />

      {/* Main Full-Height Chat Assistant Console */}
      <div className="flex-1 min-h-[600px] flex flex-col">
        <OrcaAssistantPanel
          currentLocation={selectedLocation}
          initialQuery={initialQuery}
          onApplyMapFilters={onApplyMapFilters}
          onSelectZone={onSelectZone}
          onOpenCompare={onOpenCompare}
          onNavigateToTab={onNavigateToTab}
          className="flex-1 min-h-[600px]"
        />
      </div>
    </div>
  );
};
