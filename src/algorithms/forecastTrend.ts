import type { DailyPoint, HourlyPoint } from "@/types/weather";

/** Simple linear-regression slope over an evenly spaced series. */
function slope(values: number[]): number {
  const n = values.length;
  if (n < 2) return 0;
  const meanX = (n - 1) / 2;
  const meanY = values.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (i - meanX) * (values[i] - meanY);
    den += (i - meanX) ** 2;
  }
  return den === 0 ? 0 : num / den;
}

export type Trend = "rising" | "falling" | "steady";

export function trendOf(values: number[], threshold = 0.05): Trend {
  const s = slope(values);
  if (s > threshold) return "rising";
  if (s < -threshold) return "falling";
  return "steady";
}

export interface ForecastInsight {
  tempTrend: Trend;
  rainTrend: Trend;
  wettestDay: DailyPoint | null;
  hottestDay: DailyPoint | null;
  summary: string;
}

export function analyseForecast(hourly: HourlyPoint[], daily: DailyPoint[]): ForecastInsight {
  const tempTrend = trendOf(hourly.map((h) => h.temperature), 0.08);
  const rainTrend = trendOf(hourly.map((h) => h.rainProbability), 0.5);

  const wettestDay =
    daily.length > 0
      ? daily.reduce((a, b) => (b.precipitation > a.precipitation ? b : a))
      : null;
  const hottestDay =
    daily.length > 0 ? daily.reduce((a, b) => (b.tempMax > a.tempMax ? b : a)) : null;

  const parts: string[] = [];
  parts.push(
    tempTrend === "rising"
      ? "Temperatures are climbing through the day"
      : tempTrend === "falling"
        ? "Temperatures are easing off"
        : "Temperatures stay steady",
  );
  if (rainTrend === "rising") parts.push("rain chance builds later");
  else if (rainTrend === "falling") parts.push("rain chance is clearing");
  if (wettestDay && wettestDay.precipitation >= 5) {
    parts.push(`wettest day is ${new Date(wettestDay.date).toLocaleDateString(undefined, { weekday: "long" })}`);
  }

  return { tempTrend, rainTrend, wettestDay, hottestDay, summary: `${parts.join(", ")}.` };
}

/** Growing Degree Days — a classic crop development proxy (base 10 °C). */
export function growingDegreeDays(day: DailyPoint, base = 10): number {
  return Math.max(0, (day.tempMax + day.tempMin) / 2 - base);
}
