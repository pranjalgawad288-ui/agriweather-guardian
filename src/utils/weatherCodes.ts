import type { WeatherKind } from "@/types/weather";

/** WMO weather interpretation codes → human copy + our simplified kind. */
const WMO: Record<number, { label: string; kind: WeatherKind }> = {
  0: { label: "Clear sky", kind: "sunny" },
  1: { label: "Mainly clear", kind: "sunny" },
  2: { label: "Partly cloudy", kind: "cloudy" },
  3: { label: "Overcast", kind: "cloudy" },
  45: { label: "Fog", kind: "fog" },
  48: { label: "Rime fog", kind: "fog" },
  51: { label: "Light drizzle", kind: "rain" },
  53: { label: "Drizzle", kind: "rain" },
  55: { label: "Dense drizzle", kind: "rain" },
  56: { label: "Freezing drizzle", kind: "snow" },
  57: { label: "Freezing drizzle", kind: "snow" },
  61: { label: "Light rain", kind: "rain" },
  63: { label: "Moderate rain", kind: "rain" },
  65: { label: "Heavy rain", kind: "rain" },
  66: { label: "Freezing rain", kind: "snow" },
  67: { label: "Freezing rain", kind: "snow" },
  71: { label: "Light snow", kind: "snow" },
  73: { label: "Snow", kind: "snow" },
  75: { label: "Heavy snow", kind: "snow" },
  77: { label: "Snow grains", kind: "snow" },
  80: { label: "Rain showers", kind: "rain" },
  81: { label: "Heavy showers", kind: "rain" },
  82: { label: "Violent showers", kind: "storm" },
  85: { label: "Snow showers", kind: "snow" },
  86: { label: "Heavy snow showers", kind: "snow" },
  95: { label: "Thunderstorm", kind: "storm" },
  96: { label: "Storm with hail", kind: "storm" },
  99: { label: "Severe hailstorm", kind: "storm" },
};

export function describeCode(code: number) {
  return WMO[code] ?? { label: "Unknown", kind: "cloudy" as WeatherKind };
}

/** CSS theme class driving the animated background gradient. */
export function weatherThemeClass(kind: WeatherKind, isDay: boolean) {
  if (!isDay) return "wx-night";
  switch (kind) {
    case "rain":
      return "wx-rain";
    case "storm":
      return "wx-storm";
    case "snow":
      return "wx-snow";
    case "fog":
    case "cloudy":
      return "wx-cloudy";
    default:
      return "wx-sunny";
  }
}

/** European AQI band label. */
export function aqiLabel(aqi: number | null) {
  if (aqi == null) return "N/A";
  if (aqi <= 20) return "Good";
  if (aqi <= 40) return "Fair";
  if (aqi <= 60) return "Moderate";
  if (aqi <= 80) return "Poor";
  return "Very poor";
}

export function uvLabel(uv: number) {
  if (uv < 3) return "Low";
  if (uv < 6) return "Moderate";
  if (uv < 8) return "High";
  if (uv < 11) return "Very high";
  return "Extreme";
}
