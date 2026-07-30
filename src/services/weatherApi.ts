import type {
  CurrentWeather,
  DailyPoint,
  GeoLocation,
  HourlyPoint,
  WeatherBundle,
} from "@/types/weather";
import { describeCode } from "@/utils/weatherCodes";

/**
 * Weather data access layer (Open-Meteo — keyless, no signup).
 * Everything below maps provider payloads to our own domain types, so the rest
 * of the app never sees provider-specific field names.
 */

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const REVERSE_URL = "https://api.bigdatacloud.net/data/reverse-geocode-client";
const AIR_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";

async function getJson<T>(url: string, params: Record<string, string | number>): Promise<T> {
  const qs = new URLSearchParams(
    Object.entries(params).map(([k, v]) => [k, String(v)]),
  ).toString();
  const res = await fetch(`${url}?${qs}`);
  if (!res.ok) throw new Error(`Weather service error (${res.status})`);
  return (await res.json()) as T;
}

export async function searchCities(query: string): Promise<GeoLocation[]> {
  if (query.trim().length < 2) return [];
  const data = await getJson<{
    results?: Array<{
      name: string;
      country: string;
      admin1?: string;
      latitude: number;
      longitude: number;
      timezone?: string;
    }>;
  }>(GEO_URL, { name: query, count: 8, language: "en", format: "json" });

  return (data.results ?? []).map((r) => ({
    name: r.name,
    country: r.country,
    admin1: r.admin1,
    latitude: r.latitude,
    longitude: r.longitude,
    timezone: r.timezone,
  }));
}

export async function reverseGeocode(lat: number, lon: number): Promise<GeoLocation> {
  try {
    const data = await getJson<{
      city?: string;
      locality?: string;
      countryName?: string;
      principalSubdivision?: string;
    }>(REVERSE_URL, { latitude: lat, longitude: lon, localityLanguage: "en" });
    return {
      name: data.city || data.locality || "My location",
      country: data.countryName ?? "",
      admin1: data.principalSubdivision,
      latitude: lat,
      longitude: lon,
    };
  } catch {
    return { name: "My location", country: "", latitude: lat, longitude: lon };
  }
}

interface OpenMeteoResponse {
  current: Record<string, number | string>;
  hourly: Record<string, Array<number | string>>;
  daily: Record<string, Array<number | string>>;
}

async function fetchAirQuality(lat: number, lon: number): Promise<number | null> {
  try {
    const data = await getJson<{ current?: { european_aqi?: number } }>(AIR_URL, {
      latitude: lat,
      longitude: lon,
      current: "european_aqi",
    });
    return data.current?.european_aqi ?? null;
  } catch {
    return null;
  }
}

export async function fetchWeather(location: GeoLocation): Promise<WeatherBundle> {
  const [data, airQuality] = await Promise.all([
    getJson<OpenMeteoResponse>(FORECAST_URL, {
      latitude: location.latitude,
      longitude: location.longitude,
      current:
        "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,visibility",
      hourly:
        "temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,is_day,visibility",
      daily:
        "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max",
      timezone: "auto",
      forecast_days: 7,
    }),
    fetchAirQuality(location.latitude, location.longitude),
  ]);

  const nowIso = String(data.current.time);
  const hourlyTimes = data.hourly.time as string[];
  // Index of the current hour, used to slice the next 24 hours.
  const startIdx = Math.max(
    0,
    hourlyTimes.findIndex((t) => t >= nowIso.slice(0, 13)),
  );

  const hourly: HourlyPoint[] = hourlyTimes
    .slice(startIdx, startIdx + 24)
    .map((time, i) => {
      const idx = startIdx + i;
      const code = Number(data.hourly.weather_code[idx]);
      return {
        time,
        temperature: Number(data.hourly.temperature_2m[idx]),
        humidity: Number(data.hourly.relative_humidity_2m[idx]),
        rainProbability: Number(data.hourly.precipitation_probability?.[idx] ?? 0),
        precipitation: Number(data.hourly.precipitation[idx]),
        windSpeed: Number(data.hourly.wind_speed_10m[idx]),
        weatherCode: code,
        kind: describeCode(code).kind,
        isDay: Number(data.hourly.is_day[idx]) === 1,
      };
    });

  const daily: DailyPoint[] = (data.daily.time as string[]).map((date, i) => {
    const code = Number(data.daily.weather_code[i]);
    const meta = describeCode(code);
    return {
      date,
      tempMax: Number(data.daily.temperature_2m_max[i]),
      tempMin: Number(data.daily.temperature_2m_min[i]),
      rainProbability: Number(data.daily.precipitation_probability_max?.[i] ?? 0),
      precipitation: Number(data.daily.precipitation_sum[i]),
      windMax: Number(data.daily.wind_speed_10m_max[i]),
      uvMax: Number(data.daily.uv_index_max[i]),
      weatherCode: code,
      kind: meta.kind,
      description: meta.label,
      sunrise: String(data.daily.sunrise[i]),
      sunset: String(data.daily.sunset[i]),
    };
  });

  const code = Number(data.current.weather_code);
  const meta = describeCode(code);

  const current: CurrentWeather = {
    temperature: Number(data.current.temperature_2m),
    apparentTemperature: Number(data.current.apparent_temperature),
    humidity: Number(data.current.relative_humidity_2m),
    windSpeed: Number(data.current.wind_speed_10m),
    windGusts: Number(data.current.wind_gusts_10m),
    windDirection: Number(data.current.wind_direction_10m),
    cloudCover: Number(data.current.cloud_cover),
    pressure: Number(data.current.pressure_msl ?? data.current.surface_pressure),
    // Open-Meteo exposes visibility hourly only; metres, as the UI expects.
    visibility: Number(
      data.current.visibility ?? data.hourly.visibility?.[startIdx] ?? 0,
    ),
    uvIndex: daily[0]?.uvMax ?? 0,
    precipitation: Number(data.current.precipitation),
    rainProbability: hourly[0]?.rainProbability ?? daily[0]?.rainProbability ?? 0,
    isDay: Number(data.current.is_day) === 1,
    weatherCode: code,
    kind: meta.kind,
    description: meta.label,
    time: nowIso,
    sunrise: daily[0]?.sunrise ?? "",
    sunset: daily[0]?.sunset ?? "",
    airQuality,
  };

  return { location, current, hourly, daily };
}
