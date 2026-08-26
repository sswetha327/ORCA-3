import { NormalizedOrcaTelemetry, OrcaDataStatus, TelemetrySourceType } from '../src/types/telemetry';

interface CacheEntry {
  telemetry: NormalizedOrcaTelemetry;
  fetchedAtMs: number;
}

// In-memory cache for live telemetry by lat/lng grid key
const telemetryCache = new Map<string, CacheEntry>();

// Cache validity durations
const FRESH_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes fresh
const STALE_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours stale

function degToCardinal(deg: number): string {
  if (isNaN(deg)) return 'E';
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(((deg % 360) + 360) % 360 / 22.5) % 16;
  return directions[index];
}

function decodeWmoWeatherCode(code: number): string {
  switch (code) {
    case 0: return 'Clear Sky';
    case 1: return 'Mainly Clear';
    case 2: return 'Partly Cloudy';
    case 3: return 'Overcast';
    case 45: return 'Foggy';
    case 48: return 'Depositing Rime Fog';
    case 51: return 'Light Drizzle';
    case 53: return 'Moderate Drizzle';
    case 55: return 'Dense Drizzle';
    case 56: case 57: return 'Freezing Drizzle';
    case 61: return 'Slight Rain';
    case 63: return 'Moderate Rain';
    case 65: return 'Heavy Rain';
    case 66: case 67: return 'Freezing Rain';
    case 71: return 'Slight Snow';
    case 73: return 'Moderate Snow';
    case 75: return 'Heavy Snow';
    case 77: return 'Snow Grains';
    case 80: return 'Slight Rain Showers';
    case 81: return 'Moderate Rain Showers';
    case 82: return 'Violent Rain Showers';
    case 85: case 86: return 'Snow Showers';
    case 95: return 'Thunderstorm';
    case 96: case 99: return 'Thunderstorm with Hail';
    default: return 'Fair / Stable';
  }
}

function getGridKey(lat: number, lng: number): string {
  return `${lat.toFixed(2)}_${lng.toFixed(2)}`;
}

// Regional fallback telemetry generator when no live API or cached data exists
function generateDemoDatasetFallback(
  locationName: string,
  lat: number,
  lng: number
): NormalizedOrcaTelemetry {
  const isBayOfBengal = lng > 80;
  const isArabianSea = lng <= 80 && lng > 65;
  const isSingapore = lat < 5 && lng > 100;

  let baseTemp = 28.5;
  let baseSst = 28.4;
  let baseWind = 14.0;
  let baseWave = 1.2;
  let baseSwell = 1.0;
  let baseCurrent = 0.8;
  let windDir = 70; // ENE
  let waveDir = 120; // ESE

  if (isBayOfBengal) {
    baseTemp = 28.2;
    baseSst = 28.6;
    baseWind = 13.5;
    baseWave = 1.1;
    windDir = 65;
  } else if (isArabianSea) {
    baseTemp = 27.8;
    baseSst = 28.1;
    baseWind = 16.0;
    baseWave = 1.4;
    windDir = 240; // WSW
  } else if (isSingapore) {
    baseTemp = 29.0;
    baseSst = 29.2;
    baseWind = 9.0;
    baseWave = 0.4;
    windDir = 110; // ESE
  }

  return {
    location: locationName,
    latitude: lat,
    longitude: lng,
    timestamp: new Date().toISOString(),
    source: 'Demonstration Dataset',
    sourceType: 'DEMO_FALLBACK',
    temperature: baseTemp,
    windSpeed: baseWind,
    windDirection: windDir,
    windDirectionCardinal: degToCardinal(windDir),
    windGust: baseWind + 4.0,
    precipitation: 0.0,
    weatherCode: 2,
    weatherCondition: 'Partly Cloudy',
    waveHeight: baseWave,
    waveDirection: waveDir,
    waveDirectionCardinal: degToCardinal(waveDir),
    wavePeriod: 7.5,
    swellHeight: baseSwell,
    swellDirection: waveDir,
    swellDirectionCardinal: degToCardinal(waveDir),
    swellPeriod: 8.0,
    seaSurfaceTemperature: baseSst,
    currentVelocity: baseCurrent,
    currentDirection: 35,
    currentDirectionCardinal: degToCardinal(35),
    dataStatus: 'DEMONSTRATION DATASET',
    isDemo: true,
    retrievedAt: new Date().toISOString(),
    notice: 'Demonstration Dataset fallback active. Not for navigation use.'
  };
}

export async function fetchNormalizedOrcaTelemetry(
  lat: number,
  lng: number,
  locationName: string = 'Operational Sector',
  forceRefresh: boolean = false
): Promise<NormalizedOrcaTelemetry> {
  const gridKey = getGridKey(lat, lng);
  const now = Date.now();
  const cached = telemetryCache.get(gridKey);

  // Return fresh cached telemetry if within fresh TTL and not forced
  if (!forceRefresh && cached && (now - cached.fetchedAtMs) < FRESH_CACHE_TTL_MS) {
    return {
      ...cached.telemetry,
      location: locationName
    };
  }

  try {
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m&wind_speed_unit=kmh&timezone=auto`;
    const marineUrl = `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lng}&current=wave_height,wave_direction,wave_period,swell_wave_height,swell_wave_direction,swell_wave_period,ocean_current_velocity,ocean_current_direction&hourly=sea_surface_temperature&timezone=auto`;

    console.log(`[Open-Meteo Provider] Fetching live weather and marine data for [${lat.toFixed(4)}, ${lng.toFixed(4)}] (${locationName})...`);

    // Fetch both endpoints with a 7-second timeout
    const fetchWithTimeout = async (url: string) => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000);
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        }
        return await res.json();
      } finally {
        clearTimeout(timeout);
      }
    };

    const [weatherData, marineData] = await Promise.allSettled([
      fetchWithTimeout(weatherUrl),
      fetchWithTimeout(marineUrl)
    ]);

    const weather = weatherData.status === 'fulfilled' ? weatherData.value : null;
    const marine = marineData.status === 'fulfilled' ? marineData.value : null;

    if (!weather && !marine) {
      throw new Error('Both Open-Meteo Weather and Marine endpoints failed');
    }

    const weatherCurrent = weather?.current || {};
    const marineCurrent = marine?.current || {};
    const marineUnits = marine?.current_units || {};

    // Extract Weather variables
    const temperature = typeof weatherCurrent.temperature_2m === 'number' 
      ? Number(weatherCurrent.temperature_2m.toFixed(1)) 
      : 28.0;
    const windSpeed = typeof weatherCurrent.wind_speed_10m === 'number' 
      ? Number(weatherCurrent.wind_speed_10m.toFixed(1)) 
      : 12.0;
    const windDirection = typeof weatherCurrent.wind_direction_10m === 'number' 
      ? weatherCurrent.wind_direction_10m 
      : 70;
    const windGust = typeof weatherCurrent.wind_gusts_10m === 'number' 
      ? Number(weatherCurrent.wind_gusts_10m.toFixed(1)) 
      : windSpeed + 4;
    const precipitation = typeof weatherCurrent.precipitation === 'number' 
      ? Number(weatherCurrent.precipitation.toFixed(1)) 
      : 0.0;
    const weatherCode = typeof weatherCurrent.weather_code === 'number' 
      ? weatherCurrent.weather_code 
      : 0;
    const weatherCondition = decodeWmoWeatherCode(weatherCode);

    // Extract Marine variables
    const waveHeight = typeof marineCurrent.wave_height === 'number' 
      ? Number(marineCurrent.wave_height.toFixed(2)) 
      : (cached?.telemetry.waveHeight ?? 1.1);
    const waveDirection = typeof marineCurrent.wave_direction === 'number' 
      ? marineCurrent.wave_direction 
      : 135;
    const wavePeriod = typeof marineCurrent.wave_period === 'number' 
      ? Number(marineCurrent.wave_period.toFixed(1)) 
      : 7.5;

    const swellHeight = typeof marineCurrent.swell_wave_height === 'number' 
      ? Number(marineCurrent.swell_wave_height.toFixed(2)) 
      : Math.max(0.2, waveHeight * 0.85);
    const swellDirection = typeof marineCurrent.swell_wave_direction === 'number' 
      ? marineCurrent.swell_wave_direction 
      : waveDirection;
    const swellPeriod = typeof marineCurrent.swell_wave_period === 'number' 
      ? Number(marineCurrent.swell_wave_period.toFixed(1)) 
      : 8.0;

    // Ocean Current Velocity (convert km/h to m/s if needed)
    let currentVel = marineCurrent.ocean_current_velocity;
    if (typeof currentVel === 'number') {
      if (marineUnits.ocean_current_velocity === 'km/h') {
        currentVel = Number((currentVel / 3.6).toFixed(2));
      } else {
        currentVel = Number(currentVel.toFixed(2));
      }
    } else {
      currentVel = 0.6;
    }

    const currentDir = typeof marineCurrent.ocean_current_direction === 'number' 
      ? marineCurrent.ocean_current_direction 
      : 30;

    // Sea Surface Temperature from hourly Marine array
    let sstVal = 28.5;
    const sstTimes: string[] = marine?.hourly?.time || [];
    const sstValues: number[] = marine?.hourly?.sea_surface_temperature || [];
    const currentIsoTime = marineCurrent.time || weatherCurrent.time;
    if (currentIsoTime && sstTimes.length > 0) {
      const hourPrefix = currentIsoTime.substring(0, 13);
      let idx = sstTimes.findIndex((t) => t.startsWith(hourPrefix));
      if (idx === -1) idx = 0;
      if (typeof sstValues[idx] === 'number') {
        sstVal = Number(sstValues[idx].toFixed(1));
      }
    } else if (sstValues.length > 0 && typeof sstValues[0] === 'number') {
      sstVal = Number(sstValues[0].toFixed(1));
    }

    const actualTimestamp = weatherCurrent.time || marineCurrent.time || new Date().toISOString();

    const normalizedTelemetry: NormalizedOrcaTelemetry = {
      location: locationName,
      latitude: lat,
      longitude: lng,
      timestamp: actualTimestamp,
      source: 'Open-Meteo',
      sourceType: 'OPEN_METEO_API',
      temperature,
      windSpeed,
      windDirection,
      windDirectionCardinal: degToCardinal(windDirection),
      windGust,
      precipitation,
      weatherCode,
      weatherCondition,
      waveHeight,
      waveDirection,
      waveDirectionCardinal: degToCardinal(waveDirection),
      wavePeriod,
      swellHeight,
      swellDirection,
      swellDirectionCardinal: degToCardinal(swellDirection),
      swellPeriod,
      seaSurfaceTemperature: sstVal,
      currentVelocity: currentVel,
      currentDirection: currentDir,
      currentDirectionCardinal: degToCardinal(currentDir),
      dataStatus: 'LIVE DATA',
      isDemo: false,
      retrievedAt: new Date().toISOString(),
      relativeHumidity: weatherCurrent.relative_humidity_2m,
      apparentTemperature: weatherCurrent.apparent_temperature,
      notice: 'Open-Meteo ECMWF/GFS & Copernicus Marine numerical models. For operational situational awareness; not for official navigation clearance.'
    };

    // Save to cache
    telemetryCache.set(gridKey, {
      telemetry: normalizedTelemetry,
      fetchedAtMs: now
    });

    console.log(`[Open-Meteo Provider] Live telemetry successfully generated for ${locationName} (Temp: ${temperature}°C, SST: ${sstVal}°C, Wind: ${windSpeed}km/h ${normalizedTelemetry.windDirectionCardinal}, Waves: ${waveHeight}m)`);

    return normalizedTelemetry;
  } catch (error: any) {
    console.warn(`[Open-Meteo Provider] Live fetch failed for [${lat}, ${lng}]: ${error?.message || error}`);

    // Fallback 1: Last valid cached data (STALE DATA)
    if (cached && (now - cached.fetchedAtMs) < STALE_MAX_AGE_MS) {
      console.log(`[Open-Meteo Provider] Returning STALE DATA from cache for ${locationName}`);
      return {
        ...cached.telemetry,
        location: locationName,
        source: 'Open-Meteo (Cached)',
        sourceType: 'CACHED_LIVE',
        dataStatus: 'STALE DATA',
        notice: 'Displaying cached live observation. Real-time Open-Meteo connection temporarily unavailable.'
      };
    }

    // Fallback 2: Demonstration Dataset
    console.log(`[Open-Meteo Provider] Returning DEMONSTRATION DATASET fallback for ${locationName}`);
    return generateDemoDatasetFallback(locationName, lat, lng);
  }
}
