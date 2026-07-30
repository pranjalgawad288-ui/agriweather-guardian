import type { CurrentWeather, DailyPoint, HourlyPoint } from "@/types/weather";

export type RiskLevel = "Low" | "Moderate" | "High" | "Critical";

export interface RiskFactor {
  label: string;
  points: number;
  detail: string;
}

export interface RiskAssessment {
  score: number; // 0-100
  level: RiskLevel;
  factors: RiskFactor[];
  primaryReason: string;
  weatherType: string;
}

const clamp = (n: number, min = 0, max = 100) => Math.min(max, Math.max(min, n));

/**
 * Weather Risk Score
 * -------------------------------------------------------------------------
 * A weighted additive model. Each hazard contributes 0..maxPoints; the sum is
 * clamped to 0..100. Weights were chosen so a single extreme hazard (e.g. a
 * thunderstorm or a frost event) alone can push a field into "High", while
 * several mild stressors combine into "Moderate".
 *
 *   Rain / precipitation  : up to 26 pts
 *   Storm                 : up to 22 pts
 *   Wind                  : up to 18 pts
 *   Heat / cold extremes  : up to 22 pts
 *   Humidity (disease)    : up to 8  pts
 *   UV exposure           : up to 8  pts
 */
export function calculateRiskScore(
  current: CurrentWeather,
  hourly: HourlyPoint[] = [],
  today?: DailyPoint,
): RiskAssessment {
  const factors: RiskFactor[] = [];
  const add = (label: string, points: number, detail: string) => {
    if (points > 0) factors.push({ label, points: Math.round(points), detail });
  };

  const next12 = hourly.slice(0, 12);
  const rainProb = Math.max(
    current.rainProbability,
    ...next12.map((h) => h.rainProbability),
    today?.rainProbability ?? 0,
  );
  const rainTotal = today?.precipitation ?? current.precipitation;

  // --- Rain -------------------------------------------------------------
  const rainPoints = (rainProb / 100) * 16 + Math.min(rainTotal / 20, 1) * 10;
  add("Rainfall", rainPoints, `${Math.round(rainProb)}% chance · ${rainTotal.toFixed(1)} mm`);

  // --- Storm ------------------------------------------------------------
  const stormy =
    current.kind === "storm" || next12.some((h) => h.weatherCode >= 95) || current.windGusts > 60;
  const stormPoints = stormy ? (current.kind === "storm" ? 22 : 14) : 0;
  add("Thunderstorm", stormPoints, stormy ? "Storm activity detected" : "");

  // --- Wind -------------------------------------------------------------
  const wind = Math.max(current.windSpeed, current.windGusts * 0.8);
  const windPoints = wind <= 15 ? 0 : Math.min((wind - 15) / 40, 1) * 18;
  add("Wind", windPoints, `${Math.round(current.windSpeed)} km/h · gusts ${Math.round(current.windGusts)} km/h`);

  // --- Temperature extremes --------------------------------------------
  const t = current.temperature;
  const tMin = today?.tempMin ?? t;
  let tempPoints = 0;
  let tempDetail = "Comfortable range";
  if (tMin <= 2) {
    tempPoints = tMin <= -2 ? 22 : 16;
    tempDetail = `Frost risk · low ${Math.round(tMin)}°C`;
  } else if (t >= 35) {
    tempPoints = t >= 40 ? 22 : 15;
    tempDetail = `Heat stress · ${Math.round(t)}°C`;
  } else if (t >= 32) {
    tempPoints = 8;
    tempDetail = `Warm · ${Math.round(t)}°C`;
  }
  add("Temperature", tempPoints, tempDetail);

  // --- Humidity (fungal disease pressure) -------------------------------
  const humidityPoints = current.humidity >= 85 ? 8 : current.humidity >= 75 ? 4 : 0;
  add("Humidity", humidityPoints, `${Math.round(current.humidity)}% relative humidity`);

  // --- UV ----------------------------------------------------------------
  const uv = current.uvIndex ?? 0;
  const uvPoints = uv >= 11 ? 8 : uv >= 8 ? 5 : uv >= 6 ? 2 : 0;
  add("UV index", uvPoints, `UV ${uv.toFixed(1)}`);

  const score = clamp(
    Math.round(rainPoints + stormPoints + windPoints + tempPoints + humidityPoints + uvPoints),
  );

  const level: RiskLevel =
    score >= 75 ? "Critical" : score >= 50 ? "High" : score >= 25 ? "Moderate" : "Low";

  const sorted = [...factors].sort((a, b) => b.points - a.points);
  const top = sorted[0];

  return {
    score,
    level,
    factors: sorted,
    primaryReason: top && top.points > 3 ? `${top.label} — ${top.detail}` : "Stable conditions",
    weatherType: dominantWeatherType(current, stormy, tMin, t),
  };
}

function dominantWeatherType(
  current: CurrentWeather,
  stormy: boolean,
  tMin: number,
  t: number,
): string {
  if (stormy) return "Thunderstorm";
  if (tMin <= 2) return "Frost";
  if (t >= 35) return "Heat wave";
  if (current.kind === "rain") return "Rain";
  if (current.kind === "snow") return "Snow";
  if (current.windSpeed > 30) return "Strong wind";
  if (current.kind === "fog") return "Fog";
  if (current.kind === "cloudy") return "Cloudy";
  return "Clear";
}

export const RISK_TOKEN: Record<RiskLevel, string> = {
  Low: "risk-low",
  Moderate: "risk-moderate",
  High: "risk-high",
  Critical: "risk-critical",
};
