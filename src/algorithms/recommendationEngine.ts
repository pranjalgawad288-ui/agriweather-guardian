import type { CurrentWeather, DailyPoint, HourlyPoint } from "@/types/weather";
import type { RiskAssessment } from "./riskScore";

export type CropKey = "tomato" | "onion" | "wheat" | "rice" | "mango" | "cotton" | "general";

export const CROPS: Array<{ key: CropKey; label: string; emoji: string }> = [
  { key: "tomato", label: "Tomato", emoji: "🍅" },
  { key: "onion", label: "Onion", emoji: "🧅" },
  { key: "wheat", label: "Wheat", emoji: "🌾" },
  { key: "rice", label: "Rice", emoji: "🌾" },
  { key: "mango", label: "Mango", emoji: "🥭" },
  { key: "cotton", label: "Cotton", emoji: "🌱" },
  { key: "general", label: "Mixed garden", emoji: "🪴" },
];

export interface Recommendation {
  id: string;
  title: string;
  action: string;
  tone: "info" | "warn" | "danger" | "good";
}

/** Crop-specific nudges layered on top of the generic weather advice. */
const CROP_NOTES: Record<CropKey, Partial<Record<string, string>>> = {
  tomato: {
    Rain: "Stake and tie tomato vines; splashing soil spreads blight.",
    "Heat wave": "Shade-net tomatoes between 11am and 3pm to prevent flower drop.",
    Humid: "Prune lower leaves to improve airflow around tomato plants.",
  },
  onion: {
    Rain: "Ensure onion beds drain — standing water causes bulb rot.",
    "Heat wave": "Mulch onion rows to keep bulb temperature down.",
  },
  wheat: {
    "Strong wind": "Wheat near maturity lodges easily — avoid late nitrogen now.",
    Rain: "Delay harvesting; grain moisture will spike.",
  },
  rice: {
    "Heat wave": "Maintain 5 cm standing water in paddy to buffer heat.",
    Rain: "Open field bunds partially to avoid submergence damage.",
  },
  mango: {
    "Strong wind": "Prop heavy fruiting branches; wind drop is the main loss.",
    Frost: "Smoke or irrigate orchard at dawn to lift canopy temperature.",
  },
  cotton: {
    Rain: "Hold off on pesticide spray — it will wash off within hours.",
    Humid: "Scout for whitefly; humid spells trigger outbreaks.",
  },
  general: {},
};

/**
 * Recommendation engine
 * -------------------------------------------------------------------------
 * Rule-based: every triggered hazard emits one actionable recommendation.
 * Rules are ordered by urgency so the UI can show the top items first.
 */
export function generateRecommendations(
  current: CurrentWeather,
  risk: RiskAssessment,
  crop: CropKey = "general",
  hourly: HourlyPoint[] = [],
  today?: DailyPoint,
): Recommendation[] {
  const out: Recommendation[] = [];
  const push = (r: Recommendation) => out.push(r);

  const rainProb = Math.max(current.rainProbability, today?.rainProbability ?? 0);
  const rainTotal = today?.precipitation ?? 0;
  const tMin = today?.tempMin ?? current.temperature;
  const wind = Math.max(current.windSpeed, current.windGusts * 0.8);

  if (risk.weatherType === "Thunderstorm") {
    push({
      id: "storm",
      title: "Thunderstorm expected",
      action: "Move equipment and livestock under cover. Avoid field work and metal tools.",
      tone: "danger",
    });
  }

  if (rainProb >= 60 || rainTotal >= 10) {
    push({
      id: "rain",
      title: rainTotal >= 25 ? "Heavy rain incoming" : "Rain likely",
      action:
        rainTotal >= 25
          ? "Cover seedlings and clear drainage channels before the downpour."
          : "Cover seedlings and postpone spraying or fertiliser application.",
      tone: rainTotal >= 25 ? "danger" : "warn",
    });
  }

  if (tMin <= 2) {
    push({
      id: "frost",
      title: "Frost risk tonight",
      action: "Cover plants with cloth or mulch and irrigate lightly in the evening.",
      tone: "danger",
    });
  }

  if (current.temperature >= 35 || (today?.tempMax ?? 0) >= 35) {
    push({
      id: "heat",
      title: "Heat wave conditions",
      action: "Water crops early morning, add mulch and avoid midday transplanting.",
      tone: "warn",
    });
  }

  if (wind >= 30) {
    push({
      id: "wind",
      title: "Strong wind",
      action: "Secure lightweight crops, nets and trellises. Delay drone or spray work.",
      tone: "warn",
    });
  }

  if (current.humidity >= 85 && rainProb < 60) {
    push({
      id: "humidity",
      title: "High humidity",
      action: "Fungal pressure is high — inspect leaves and improve airflow between rows.",
      tone: "warn",
    });
  }

  if ((current.uvIndex ?? 0) >= 8) {
    push({
      id: "uv",
      title: "Very high UV",
      action: "Schedule field work before 10am; use shade nets for young transplants.",
      tone: "info",
    });
  }

  const dryStretch =
    hourly.length > 0 && hourly.every((h) => h.rainProbability < 20) && current.humidity < 60;
  if (dryStretch && rainProb < 20) {
    push({
      id: "irrigate",
      title: "Dry window ahead",
      action: "No rain in the next 24 hours — plan irrigation and finish pending spraying.",
      tone: "info",
    });
  }

  if (out.length === 0) {
    push({
      id: "calm",
      title: "Good growing conditions",
      action: "Ideal window for transplanting, weeding and routine field work.",
      tone: "good",
    });
  }

  const note =
    CROP_NOTES[crop]?.[risk.weatherType] ??
    (current.humidity >= 85 ? CROP_NOTES[crop]?.Humid : undefined);
  if (note) {
    push({ id: "crop", title: "Crop-specific tip", action: note, tone: "info" });
  }

  return out;
}
