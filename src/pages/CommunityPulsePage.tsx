import React, { useState } from 'react';
import { CommunityReport } from '../types/marine';
import { COMMUNITY_REPORTS } from '../data/marineData';
import { PageHeader } from '../components/common/PageHeader';
import { 
  Users, 
  Fish, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  Plus, 
  CheckCircle2, 
  Send, 
  Sparkles,
  Ship,
  AlertTriangle,
  X
} from 'lucide-react';

export const CommunityPulsePage: React.FC = () => {
  const [reports, setReports] = useState<CommunityReport[]>(COMMUNITY_REPORTS);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [newFishermanName, setNewFishermanName] = useState<string>('');
  const [newVesselName, setNewVesselName] = useState<string>('');
  const [newPort, setNewPort] = useState<string>('Kasimedu, Chennai');
  const [newSpecies, setNewSpecies] = useState<string>('');
  const [newNotes, setNewNotes] = useState<string>('');

  const handleAddReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFishermanName.trim() || !newSpecies.trim()) return;

    const newRep: CommunityReport = {
      id: `rep-${Date.now()}`,
      fishermanName: newFishermanName,
      vesselName: newVesselName || 'Kadal Raja',
      vesselType: 'Mechanized Trawler',
      port: newPort,
      lat: 13.1200,
      lng: 80.4000,
      timeAgo: 'Just now',
      seaState: 'Calm',
      reportedSpecies: newSpecies,
      catchRate: 'High',
      notes: newNotes || 'Plentiful pelagic shoals spotted along 40m contour.',
      verified: true
    };

    setReports([newRep, ...reports]);
    setIsModalOpen(false);
    setNewFishermanName('');
    setNewVesselName('');
    setNewSpecies('');
    setNewNotes('');
  };

  return (
    <div id="orca-community-pulse-page" className="flex-1 p-4 sm:p-6 space-y-5 max-w-7xl mx-auto w-full bg-[#F8FAFC]">
      {/* Header Banner */}
      <PageHeader
        title="Community Pulse & Logbook"
        description="Real-time artisanal & mechanized vessel observations across coastal sectors"
        icon={<Users className="w-5 h-5 text-[#1677FF]" />}
        badge="Crowdsourced Logs"
        badgeColor="bg-blue-50 text-[#1677FF] border-blue-200"
        actions={
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-3.5 py-1.5 rounded-lg bg-[#1677FF] hover:bg-[#1677FF]/90 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Submit Marine Log</span>
          </button>
        }
      />

      {/* Community Reports Feed */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reports.map((r) => (
          <div
            key={r.id}
            className="p-5 rounded-2xl bg-white border border-[#E5EAF2] hover:border-blue-300 shadow-2xs hover:shadow-sm space-y-3 transition-all"
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-50 text-[#1677FF] border border-blue-100">
                  <Ship className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-sm text-[#0F172A]">{r.fishermanName}</span>
                    {r.verified && (
                      <span className="flex items-center text-emerald-600 gap-0.5 text-[10px] font-bold bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 font-medium mt-0.5">
                    Vessel: <strong className="text-[#0F172A]">{r.vesselName}</strong> ({r.vesselType})
                  </div>
                </div>
              </div>

              <span className="text-[11px] font-mono text-slate-400 font-medium">{r.timeAgo}</span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#1677FF]" />
                  <span>Port: <strong className="text-[#0F172A]">{r.port}</strong></span>
                </div>
                <div>
                  Sea State: <strong className="text-emerald-700 font-bold">{r.seaState}</strong>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">Reported Species:</span>
                  <strong className="text-[#1677FF] font-bold">{r.reportedSpecies}</strong>
                </div>
                <div className="text-xs text-slate-700 leading-relaxed italic pt-1 font-medium">
                  "{r.notes}"
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Submit Marine Log Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E5EAF2] shadow-xl p-6 text-[#0F172A] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-[#0F172A]">Submit Fisher Observation Log</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddReport} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-600 font-bold block mb-1">Fisherman / Captain Name</label>
                <input
                  type="text"
                  required
                  value={newFishermanName}
                  onChange={(e) => setNewFishermanName(e.target.value)}
                  placeholder="e.g. Capt. Kumar"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[#0F172A] focus:outline-none focus:border-[#1677FF] font-medium"
                />
              </div>

              <div>
                <label className="text-slate-600 font-bold block mb-1">Vessel Name</label>
                <input
                  type="text"
                  value={newVesselName}
                  onChange={(e) => setNewVesselName(e.target.value)}
                  placeholder="e.g. Kadal Rani"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[#0F172A] focus:outline-none focus:border-[#1677FF] font-medium"
                />
              </div>

              <div>
                <label className="text-slate-600 font-bold block mb-1">Target Species Caught</label>
                <input
                  type="text"
                  required
                  value={newSpecies}
                  onChange={(e) => setNewSpecies(e.target.value)}
                  placeholder="e.g. Yellowfin Tuna, Seerfish, Mackerel"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[#0F172A] focus:outline-none focus:border-[#1677FF] font-medium"
                />
              </div>

              <div>
                <label className="text-slate-600 font-bold block mb-1">Observation Notes</label>
                <textarea
                  rows={3}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="e.g. Feeding bird activity at 40m depth; water is clear green."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[#0F172A] focus:outline-none focus:border-[#1677FF] font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1677FF] hover:bg-[#1677FF]/90 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
                >
                  Publish Observation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
