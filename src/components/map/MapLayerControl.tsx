import React, { useEffect, useRef } from 'react';
import { MapLayerSettings } from '../../types/marine';
import { 
  Layers, 
  X, 
  Thermometer, 
  Leaf, 
  Wind, 
  Activity, 
  Compass, 
  Droplets, 
  Fish, 
  AlertTriangle, 
  Users, 
  Eye, 
  Check,
  Radio
} from 'lucide-react';

interface MapLayerControlProps {
  isOpen: boolean;
  onClose: () => void;
  layers: MapLayerSettings;
  onToggleLayer: (layerKey: keyof MapLayerSettings) => void;
  className?: string;
}

export const MapLayerControl: React.FC<MapLayerControlProps> = ({
  isOpen,
  onClose,
  layers,
  onToggleLayer,
  className = ''
}) => {
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Click outside to close handler
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeCount = Object.values(layers).filter(Boolean).length;

  const layerItems: { key: keyof MapLayerSettings; label: string; icon: React.ReactNode; color: string; desc: string }[] = [
    { key: 'sst', label: 'Sea Surface Temperature', icon: <Thermometer className="w-4 h-4" />, color: 'text-amber-600', desc: 'Thermal front gradients & SST contours' },
    { key: 'chlorophyll', label: 'Chlorophyll-a', icon: <Leaf className="w-4 h-4" />, color: 'text-[#00A896]', desc: 'OCM-3 phytoplankton bloom concentration' },
    { key: 'wind', label: 'Wind Field', icon: <Wind className="w-4 h-4" />, color: 'text-slate-600', desc: 'Surface wind velocity & directional vectors' },
    { key: 'waves', label: 'Wave & Swell Field', icon: <Activity className="w-4 h-4" />, color: 'text-[#1677FF]', desc: 'Significant wave height & swell propagation' },
    { key: 'currents', label: 'Ocean Currents', icon: <Compass className="w-4 h-4" />, color: 'text-sky-600', desc: 'Animated surface current particle vectors' },
    { key: 'rainfall', label: 'Precipitation Scan', icon: <Droplets className="w-4 h-4" />, color: 'text-indigo-600', desc: 'Doppler precipitation reflectivity scan' },
    { key: 'fishingZones', label: 'Potential Fishing Zones', icon: <Fish className="w-4 h-4" />, color: 'text-[#16A34A]', desc: 'Pulsing PFZ suitability zones' },
    { key: 'oceanFloats', label: 'Ocean Floats & Wave Buoys', icon: <Radio className="w-4 h-4" />, color: 'text-cyan-600', desc: 'Argo profiling floats & INCOIS wave buoys' },
    { key: 'marineAlerts', label: 'Marine Alerts', icon: <AlertTriangle className="w-4 h-4" />, color: 'text-[#EF4444]', desc: 'IMD & INCOIS squall/surge advisories' },
    { key: 'communityPulse', label: 'Community Catches', icon: <Users className="w-4 h-4" />, color: 'text-[#7C3AED]', desc: 'Crowdsourced artisanal catches & reports' },
    { key: 'bathymetry', label: 'Bathymetry', icon: <Eye className="w-4 h-4" />, color: 'text-slate-500', desc: 'Continental shelf depth contour isobaths' }
  ];

  return (
    <div
      ref={panelRef}
      id="orca-map-layers-panel"
      onClick={(e) => e.stopPropagation()}
      className={`z-50 w-72 sm:w-80 rounded-2xl bg-white border border-[#E5EAF2] shadow-xl overflow-hidden transition-all duration-200 animate-in fade-in zoom-in-95 ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-blue-50 text-[#1677FF] border border-blue-100">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-extrabold text-[#0F172A] tracking-wide uppercase">Map Overlays</h3>
            <span className="text-[10px] text-[#1677FF] font-semibold">{activeCount} of {layerItems.length} active</span>
          </div>
        </div>

        {/* Visible X Close Button */}
        <button
          id="close-layers-panel-btn"
          onClick={onClose}
          aria-label="Close Map Layers Panel"
          className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-500 hover:text-[#0F172A] border border-slate-200 transition-colors cursor-pointer"
          title="Close Layers (ESC)"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Actions */}
      <div className="px-3 py-2 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between text-[11px]">
        <span className="text-slate-500">Quick Presets:</span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              if (!layers.fishingZones) onToggleLayer('fishingZones');
              if (!layers.chlorophyll) onToggleLayer('chlorophyll');
              if (!layers.sst) onToggleLayer('sst');
            }}
            className="px-2 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-semibold border border-emerald-200 transition-colors cursor-pointer"
          >
            Fishing
          </button>
          <button
            onClick={() => {
              if (!layers.wind) onToggleLayer('wind');
              if (!layers.waves) onToggleLayer('waves');
              if (!layers.marineAlerts) onToggleLayer('marineAlerts');
            }}
            className="px-2 py-0.5 rounded bg-blue-50 hover:bg-blue-100 text-[#1677FF] text-[10px] font-semibold border border-slate-200 transition-colors cursor-pointer"
          >
            Safety
          </button>
        </div>
      </div>

      {/* Layer Checklist Body */}
      <div className="p-2 max-h-[min(380px,calc(100vh-240px))] overflow-y-auto space-y-1 custom-scrollbar">
        {layerItems.map((item) => {
          const isChecked = Boolean(layers[item.key]);
          return (
            <button
              key={item.key}
              id={`layer-toggle-${item.key}`}
              onClick={() => onToggleLayer(item.key)}
              className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left transition-all cursor-pointer ${
                isChecked 
                  ? 'bg-blue-50/70 border border-slate-200 text-[#0F172A] shadow-xs' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-[#0F172A] border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className={`p-1.5 rounded-lg ${isChecked ? 'bg-white text-[#1677FF] shadow-2xs' : 'bg-slate-100 text-slate-500'}`}>
                  {item.icon}
                </div>
                <div>
                  <div className="text-xs font-bold text-[#0F172A]">{item.label}</div>
                  <div className="text-[10px] text-slate-500 truncate max-w-[170px]">{item.desc}</div>
                </div>
              </div>

              {/* Custom Styled Checkbox */}
              <div className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                isChecked 
                  ? 'bg-[#1677FF] border-[#1677FF] text-white shadow-2xs' 
                  : 'border-slate-300 bg-white text-transparent'
              }`}>
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
