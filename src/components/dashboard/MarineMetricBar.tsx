import React, { useEffect, useState } from 'react';
import { MarineObservation, WeatherObservation, LocationPoint } from '../../types/marine';
import { 
  Thermometer, 
  Leaf, 
  Wind, 
  Activity, 
  Compass, 
  ShieldCheck, 
  Fish, 
  ArrowUpRight,
  Droplets
} from 'lucide-react';

interface MarineMetricBarProps {
  marineObs: MarineObservation;
  weatherObs: WeatherObservation;
  location: LocationPoint;
  onMetricClick?: (metricName: string) => void;
  className?: string;
}

// Custom animated counter hook
function useAnimatedNumber(target: number, duration: number = 600): number {
  const [current, setCurrent] = useState<number>(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const startValue = current;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const nextVal = startValue + (target - startValue) * easeProgress;
      setCurrent(Number(nextVal.toFixed(1)));

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        setCurrent(target);
      }
    };

    requestAnimationFrame(step);
  }, [target, duration]);

  return current;
}

export const MarineMetricBar: React.FC<MarineMetricBarProps> = ({
  marineObs,
  weatherObs,
  location,
  onMetricClick,
  className = ''
}) => {
  const sstAnim = useAnimatedNumber(marineObs?.sst?.value ?? 29.4);
  const chlAnim = useAnimatedNumber(marineObs?.chlorophyll?.value ?? 2.8);
  const windAnim = useAnimatedNumber(weatherObs?.windSpeed?.value ?? 18);
  const waveAnim = useAnimatedNumber(weatherObs?.waveHeight?.value ?? 1.2);
  const currentAnim = useAnimatedNumber(weatherObs?.currentSpeed?.value ?? 0.8);
  const suitabilityAnim = useAnimatedNumber(weatherObs?.fishingSuitability?.score ?? 82);

  const metrics = [
    {
      id: 'waves',
      title: 'Wave Height',
      value: `${waveAnim.toFixed(1)}`,
      unit: 'm',
      status: weatherObs?.waveHeight?.status || 'Moderate',
      statusColor: 'bg-blue-50 text-[#1677FF] border-slate-200',
      icon: <Activity className="w-4 h-4 text-[#1677FF]" />,
      subtext: `${weatherObs?.swellPeriod?.value || 7.2}s swell period`
    },
    {
      id: 'wind',
      title: 'Wind Speed',
      value: `${windAnim.toFixed(0)}`,
      unit: 'km/h',
      status: weatherObs?.windSpeed?.direction || 'NE',
      statusColor: 'bg-slate-100 text-slate-700 border-slate-200',
      icon: <Wind className="w-4 h-4 text-slate-600" />,
      subtext: weatherObs?.windSpeed?.status || 'Gentle breeze'
    },
    {
      id: 'sst',
      title: 'Sea Surface Temp',
      value: `${sstAnim.toFixed(1)}`,
      unit: '°C',
      status: marineObs?.sst?.status || 'Optimal',
      statusColor: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: <Thermometer className="w-4 h-4 text-amber-600" />,
      subtext: 'Thermal front aligned'
    },
    {
      id: 'chlorophyll',
      title: 'Chlorophyll-a',
      value: `${chlAnim.toFixed(2)}`,
      unit: 'mg/m³',
      status: marineObs?.chlorophyll?.status || 'High',
      statusColor: 'bg-teal-50 text-teal-700 border-teal-200',
      icon: <Leaf className="w-4 h-4 text-[#00A896]" />,
      subtext: 'Active plankton bloom'
    },
    {
      id: 'currents',
      title: 'Current Drift',
      value: `${currentAnim.toFixed(1)}`,
      unit: 'm/s',
      status: weatherObs?.currentSpeed?.direction || 'NNE',
      statusColor: 'bg-slate-100 text-slate-700 border-slate-200',
      icon: <Compass className="w-4 h-4 text-sky-600" />,
      subtext: 'Surface drift vector'
    },
    {
      id: 'weatherRisk',
      title: 'Current Risk',
      value: weatherObs?.weatherRisk?.level || 'LOW',
      unit: '',
      status: 'Normal',
      statusColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: <ShieldCheck className="w-4 h-4 text-[#16A34A]" />,
      subtext: 'No critical hazards'
    },
    {
      id: 'fishingSuitability',
      title: 'Fishing Potential',
      value: `${suitabilityAnim.toFixed(0)}%`,
      unit: '',
      status: weatherObs?.fishingSuitability?.level || 'High',
      statusColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: <Fish className="w-4 h-4 text-[#16A34A]" />,
      subtext: 'Convergence match'
    }
  ];

  return (
    <div id="marine-metric-bar" className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5 ${className}`}>
      {metrics.map((m) => (
        <div
          key={m.id}
          id={`metric-card-${m.id}`}
          onClick={() => onMetricClick && onMetricClick(m.id)}
          className="group bg-white p-3 rounded-lg border border-slate-200 hover:border-slate-300 hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between"
        >
          {/* Top Label & Icon */}
          <div className="flex items-center justify-between gap-1 mb-1">
            <span className="text-[11px] font-semibold text-slate-500 truncate group-hover:text-[#0F172A] transition-colors">
              {m.title}
            </span>
            <div className="p-1 rounded bg-slate-50 text-slate-600 group-hover:bg-slate-100 transition-colors">
              {m.icon}
            </div>
          </div>

          {/* Value Display */}
          <div className="flex items-baseline gap-1 my-0.5">
            <span className="text-xl font-extrabold text-[#0F172A] tracking-tight">
              {m.value}
            </span>
            {m.unit && (
              <span className="text-[10px] font-medium text-slate-400">
                {m.unit}
              </span>
            )}
          </div>

          {/* Subtext and Status */}
          <div className="flex items-center justify-between mt-1 pt-1.5 border-t border-slate-100 text-[10px]">
            <span className={`px-1.5 py-0.5 rounded font-bold border ${m.statusColor}`}>
              {m.status}
            </span>
            <span className="text-slate-400 font-medium truncate max-w-[65px]">
              {m.subtext}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
