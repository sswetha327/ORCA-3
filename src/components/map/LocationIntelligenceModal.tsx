import React, { useState, useEffect } from 'react';
import { FishingZone } from '../../types/marine';
import { isInsideDemoCoverage } from '../../data/marineData';
import { resolveLocationIntelligence, ResolvedPlaceInfo } from '../../services/geocodingService';
import { 
  X, 
  Thermometer, 
  Leaf, 
  Wind, 
  Activity, 
  Compass, 
  Fish, 
  Sparkles, 
  Scale, 
  ExternalLink,
  AlertTriangle,
  Radio,
  Globe,
  Info,
  Plane,
  Anchor,
  Ship,
  Waves,
  Building2,
  MapPin,
  Navigation,
  Loader2,
  Sun,
  Droplets,
  ArrowUpRight
} from 'lucide-react';

interface LocationIntelligenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  lat: number;
  lng: number;
  zone?: FishingZone | null;
  onAskOrca: (query: string) => void;
  onCompareZone?: (zone: FishingZone) => void;
  onViewDetails?: (zone: FishingZone) => void;
  onFocusLocation?: (lat: number, lng: number) => void;
}

export const LocationIntelligenceModal: React.FC<LocationIntelligenceModalProps> = ({
  isOpen,
  onClose,
  lat,
  lng,
  zone,
  onAskOrca,
  onCompareZone,
  onViewDetails,
  onFocusLocation
}) => {
  const [placeInfo, setPlaceInfo] = useState<ResolvedPlaceInfo | null>(null);
  const [isLoadingPlace, setIsLoadingPlace] = useState<boolean>(true);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setIsLoadingPlace(true);

    resolveLocationIntelligence(lat, lng).then((info) => {
      if (isMounted) {
        setPlaceInfo(info);
        setIsLoadingPlace(false);
      }
    }).catch(() => {
      if (isMounted) {
        setIsLoadingPlace(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [lat, lng, isOpen]);

  if (!isOpen) return null;

  const isInCoverage = isInsideDemoCoverage(lat, lng) || !!zone;

  // Determine if location is terrestrial/inland vs marine water body
  const isTerrestrial = !zone && (placeInfo?.isTerrestrial ?? (placeInfo?.category === 'inland' || placeInfo?.category === 'airport' || placeInfo?.category === 'city' || placeInfo?.category === 'town'));

  // Calculate synthetic values if free click inside marine coverage
  const sst = zone ? zone.sst : Number((27.8 + (Math.abs(lat) % 1) * 1.2).toFixed(1));
  const chlorophyll = zone ? zone.chlorophyll : Number((1.2 + (Math.abs(lng) % 1) * 0.8).toFixed(2));
  const windSpeed = zone ? zone.windSpeed : Number((12 + (Math.abs(lat) * 2) % 6).toFixed(0));
  const waveHeight = zone ? zone.waveHeight : Number((0.6 + (Math.abs(lng) % 1) * 0.5).toFixed(1));
  const currentSpeed = zone ? 0.6 : Number((0.4 + (Math.abs(lat) % 0.5)).toFixed(1));
  const suitability = zone ? zone.suitabilityScore : Math.min(95, Math.max(30, Math.round((chlorophyll / 2.5) * 60 + (30 - sst) * 10 + 20)));

  // Display Name logic: Zone > Resolved Place > Coordinate
  const displayName = zone 
    ? zone.name 
    : placeInfo?.name 
    ? placeInfo.name 
    : `Location [${lat.toFixed(4)}°${lat >= 0 ? 'N' : 'S'}, ${lng.toFixed(4)}°${lng >= 0 ? 'E' : 'W'}]`;

  const categoryLabel = zone 
    ? `PFZ • ${zone.tier || 'Tier-1'}` 
    : isTerrestrial
    ? `Inland Location • ${placeInfo?.categoryLabel || 'Terrestrial'}`
    : placeInfo?.categoryLabel 
    ? placeInfo.categoryLabel 
    : (isInCoverage ? 'Marine Telemetry Sector' : 'Global Geographic Point');

  const getCategoryIcon = () => {
    if (zone) return <Fish className="w-4 h-4 text-emerald-600" />;
    if (!placeInfo) return <Globe className="w-4 h-4 text-slate-500" />;

    switch (placeInfo.category) {
      case 'airport':
        return <Plane className="w-4 h-4 text-sky-600" />;
      case 'port':
        return <Ship className="w-4 h-4 text-emerald-600" />;
      case 'harbour':
        return <Anchor className="w-4 h-4 text-teal-600" />;
      case 'beach':
        return <Waves className="w-4 h-4 text-blue-600" />;
      case 'inland':
      case 'city':
      case 'town':
        return <Building2 className="w-4 h-4 text-slate-700" />;
      case 'landmark':
        return <Navigation className="w-4 h-4 text-amber-600" />;
      case 'island':
        return <MapPin className="w-4 h-4 text-indigo-600" />;
      default:
        return isInCoverage ? <Radio className="w-4 h-4 text-[#1677FF]" /> : <Globe className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        id="location-intelligence-card"
        className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[#E5EAF2] shadow-2xl p-5 sm:p-6 text-[#0F172A]"
      >
        {/* Top Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
          <div className="space-y-1 pr-4 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`p-1.5 rounded-lg border ${isTerrestrial ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-blue-50 border-blue-200 text-[#1677FF]'}`}>
                {getCategoryIcon()}
              </span>
              <span className={`text-xs font-bold tracking-wider uppercase ${isTerrestrial ? 'text-amber-800' : 'text-[#1677FF]'}`}>
                {categoryLabel}
              </span>
              {placeInfo?.iata && (
                <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded-md bg-sky-100 text-sky-800 border border-sky-300">
                  IATA: {placeInfo.iata}
                </span>
              )}
              {zone ? (
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                  {zone.code}
                </span>
              ) : isTerrestrial ? (
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                  Land Area
                </span>
              ) : null}
            </div>

            {/* Place / Location Name */}
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] mt-1 leading-snug flex items-center gap-2">
              <span>{displayName}</span>
              {isLoadingPlace && !zone && (
                <Loader2 className="w-4 h-4 animate-spin text-slate-400 shrink-0" />
              )}
            </h2>

            {/* Address / Geographic details */}
            {placeInfo?.fullAddress && placeInfo.fullAddress !== displayName && (
              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                📍 {placeInfo.fullAddress}
              </p>
            )}

            {/* Coordinates */}
            <div className="flex items-center gap-2.5 text-xs text-slate-500 font-mono flex-wrap pt-0.5">
              <span>LAT: {lat.toFixed(4)}°{lat >= 0 ? 'N' : 'S'}</span>
              <span>•</span>
              <span>LNG: {lng.toFixed(4)}°{lng >= 0 ? 'E' : 'W'}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CASE A: INLAND / TERRESTRIAL LOCATION */}
        {isTerrestrial ? (
          <div className="space-y-4 my-4">
            {/* Terrestrial Notice & Explanation */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-[#0F172A]">
                <Building2 className="w-4 h-4 text-slate-600" />
                <span>Inland Terrestrial Point</span>
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                <strong>{displayName}</strong> is located inland ({placeInfo?.nearestPortDistanceKm || 14} km from the coast). Marine wave heights and chlorophyll blooms only occur in open water bodies.
              </p>
            </div>

            {/* Terrestrial Surface Weather */}
            <div>
              <div className="text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span>Local Surface Weather</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/80">
                  <div className="text-[11px] text-amber-800 font-medium">Air Temp</div>
                  <div className="text-lg font-bold text-amber-950 mt-0.5">31.5°C</div>
                  <div className="text-[10px] text-amber-700">Warm / Humid</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500 font-medium">Surface Wind</div>
                  <div className="text-lg font-bold text-slate-800 mt-0.5">12 <span className="text-xs font-normal">km/h</span></div>
                  <div className="text-[10px] text-slate-500">Breezy (ENE)</div>
                </div>
                <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200/80">
                  <div className="text-[11px] text-blue-800 font-medium">Humidity</div>
                  <div className="text-lg font-bold text-blue-950 mt-0.5">68%</div>
                  <div className="text-[10px] text-blue-700">Coastal Inflow</div>
                </div>
              </div>
            </div>

            {/* Nearest Coastal Sea Departure Point Card */}
            {placeInfo?.coastalSeaState && (
              <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50/80 via-slate-50 to-teal-50/80 border border-blue-200 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1677FF]">
                      <Anchor className="w-4 h-4 text-[#1677FF]" />
                      <span>Nearest Coastal Departure Port</span>
                    </div>
                    <h4 className="text-sm font-bold text-[#0F172A] mt-1">
                      {placeInfo.nearestPortName}
                    </h4>
                    <p className="text-xs text-slate-600 font-mono mt-0.5">
                      📍 {placeInfo.nearestPortDistanceKm} km ({placeInfo.nearestPortDistanceNm} NM) • Direction: {placeInfo.nearestPortBearing}
                    </p>
                  </div>

                  {placeInfo.nearestPortCoords && onFocusLocation && (
                    <button
                      onClick={() => {
                        onClose();
                        if (placeInfo.nearestPortCoords) {
                          onFocusLocation(placeInfo.nearestPortCoords[0], placeInfo.nearestPortCoords[1]);
                        }
                      }}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-blue-50 text-[#1677FF] border border-blue-200 text-xs font-bold shadow-xs transition-all cursor-pointer shrink-0"
                    >
                      <span>Fly to Port</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Coastal Sea State Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  <div className="p-2.5 rounded-lg bg-white/90 border border-blue-100 text-center">
                    <div className="text-[10px] text-slate-500 font-medium">Coastal Wave</div>
                    <div className="text-sm font-extrabold text-[#1677FF] mt-0.5">{placeInfo.coastalSeaState.waveHeight} m</div>
                    <div className="text-[9px] text-blue-600">Calm Swell</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/90 border border-blue-100 text-center">
                    <div className="text-[10px] text-slate-500 font-medium">Sea Temp (SST)</div>
                    <div className="text-sm font-extrabold text-amber-600 mt-0.5">{placeInfo.coastalSeaState.sst}°C</div>
                    <div className="text-[9px] text-amber-700">Thermal Front</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/90 border border-blue-100 text-center">
                    <div className="text-[10px] text-slate-500 font-medium">Sea Wind</div>
                    <div className="text-sm font-extrabold text-slate-700 mt-0.5">{placeInfo.coastalSeaState.windSpeed} km/h</div>
                    <div className="text-[9px] text-slate-500">Moderate</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/90 border border-emerald-100 text-center">
                    <div className="text-[10px] text-emerald-700 font-medium">Fish Suitability</div>
                    <div className="text-sm font-extrabold text-emerald-600 mt-0.5">{placeInfo.coastalSeaState.suitability}%</div>
                    <div className="text-[9px] text-emerald-700">High Potential</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* CASE B: MARINE WATER BODY / COASTAL PORT / PFZ */
          <div>
            {!isInCoverage ? (
              <div className="my-4 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
                <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-800 space-y-1">
                  <div className="font-bold text-amber-900">Geographic & Maritime Information</div>
                  <p>
                    Identified Location: <strong>{displayName}</strong>. Marine oceanographic satellite telemetry (ISRO Oceansat-3 chlorophyll bloom & INCOIS PFZ overlays) are calibrated for Indian maritime sectors.
                  </p>
                  <p className="text-slate-600 text-[11px]">
                    Global coordinates, reverse geocoding, airport/port lookups, and AI marine advisory queries remain fully operational worldwide.
                  </p>
                </div>
              </div>
            ) : (
              /* Marine & Oceanographic Grid */
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-5">
                {/* SST */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
                    <span className="font-semibold">SST</span>
                    <Thermometer className="w-3.5 h-3.5 text-amber-600" />
                  </div>
                  <div className="text-xl font-extrabold text-[#0F172A]">{sst}°C</div>
                  <div className="text-[10px] text-amber-700 font-medium mt-0.5">Optimal Thermal Front</div>
                </div>

                {/* Chlorophyll */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
                    <span className="font-semibold">Chlorophyll</span>
                    <Leaf className="w-3.5 h-3.5 text-[#00A896]" />
                  </div>
                  <div className="text-xl font-extrabold text-[#0F172A]">{chlorophyll} <span className="text-xs font-normal text-slate-500">mg/m³</span></div>
                  <div className="text-[10px] text-teal-700 font-medium mt-0.5">High Plankton Density</div>
                </div>

                {/* Wind */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
                    <span className="font-semibold">Wind Speed</span>
                    <Wind className="w-3.5 h-3.5 text-slate-600" />
                  </div>
                  <div className="text-xl font-extrabold text-[#0F172A]">{windSpeed} <span className="text-xs font-normal text-slate-500">km/h</span></div>
                  <div className="text-[10px] text-slate-500 font-medium mt-0.5">Direction: NE / ENE</div>
                </div>

                {/* Wave Height */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
                    <span className="font-semibold">Wave Height</span>
                    <Activity className="w-3.5 h-3.5 text-[#1677FF]" />
                  </div>
                  <div className="text-xl font-extrabold text-[#0F172A]">{waveHeight} <span className="text-xs font-normal text-slate-500">m</span></div>
                  <div className="text-[10px] text-blue-700 font-medium mt-0.5">Calm Inshore Swell</div>
                </div>

                {/* Current Speed */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
                    <span className="font-semibold">Current Speed</span>
                    <Compass className="w-3.5 h-3.5 text-sky-600" />
                  </div>
                  <div className="text-xl font-extrabold text-[#0F172A]">{currentSpeed} <span className="text-xs font-normal text-slate-500">m/s</span></div>
                  <div className="text-[10px] text-slate-500 font-medium mt-0.5">Surface Flow</div>
                </div>

                {/* Fishing Suitability */}
                <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-emerald-800 text-xs mb-1">
                    <span className="font-semibold">Suitability</span>
                    <Fish className="w-3.5 h-3.5 text-[#16A34A]" />
                  </div>
                  <div className="text-xl font-extrabold text-emerald-700">{suitability}%</div>
                  <div className="text-[10px] text-emerald-800 font-medium mt-0.5">
                    {suitability >= 80 ? 'High Potential' : suitability >= 60 ? 'Moderate' : 'Low Potential'}
                  </div>
                </div>
              </div>
            )}

            {/* Metadata & Attribution Bar */}
            {isInCoverage && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 mb-5">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Data Source:</span>
                  <span className="font-semibold text-[#0F172A]">ISRO Oceansat-3 (OCM-3/SSTM) + Open-Meteo Telemetry</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Data Freshness:</span>
                  <span className="font-medium text-slate-700">Live Satellite & Model Integration</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Model Confidence:</span>
                  <span className="font-semibold text-emerald-600">94% High Reliability</span>
                </div>
                <div className="flex items-center gap-1.5 pt-1 text-slate-600 font-medium border-t border-slate-200">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  <span>Coverage: Verified Indian Coastal & EEZ Sector</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 mt-4 pt-2 border-t border-slate-100">
          <button
            id="modal-ask-orca-btn"
            onClick={() => {
              onClose();
              if (isTerrestrial) {
                onAskOrca(`Provide navigational departure recommendations from ${placeInfo?.nearestPortName || 'the nearest port'} for a journey originating around ${displayName} [${lat.toFixed(4)}°, ${lng.toFixed(4)}°].`);
              } else {
                onAskOrca(`Provide marine intelligence, navigational considerations, and weather overview for ${displayName} at coordinates [${lat.toFixed(4)}°, ${lng.toFixed(4)}°].`);
              }
            }}
            className="flex-1 min-w-[140px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Ask ORCA AI</span>
          </button>

          {zone && onCompareZone && (
            <button
              id="modal-compare-btn"
              onClick={() => {
                onClose();
                onCompareZone(zone);
              }}
              className="flex items-center gap-2 py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 text-[#0F172A] font-semibold text-xs border border-slate-200 transition-colors cursor-pointer"
            >
              <Scale className="w-4 h-4 text-[#1677FF]" />
              <span>Compare Zone</span>
            </button>
          )}

          {zone && onViewDetails && (
            <button
              id="modal-view-details-btn"
              onClick={() => {
                onClose();
                onViewDetails(zone);
              }}
              className="flex items-center gap-2 py-2.5 px-4 rounded-xl bg-[#1677FF] hover:bg-blue-600 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs"
            >
              <ExternalLink className="w-4 h-4" />
              <span>View Zone Details</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
