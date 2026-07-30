import { motion } from "framer-motion";
import { Check, Info, Sprout, TriangleAlert } from "lucide-react";
import type { CropKey, Recommendation } from "@/algorithms/recommendationEngine";
import { CROPS } from "@/algorithms/recommendationEngine";
import { GlassCard } from "./GlassCard";

const TONE_COLOR: Record<Recommendation["tone"], string> = {
  good: "var(--risk-low)",
  info: "var(--sky)",
  warn: "var(--risk-moderate)",
  danger: "var(--risk-critical)",
};

export function RecommendationCard({
  recommendations,
  crop,
  onCropChange,
}: {
  recommendations: Recommendation[];
  crop: CropKey;
  onCropChange: (c: CropKey) => void;
}) {
  const active = CROPS.find((c) => c.key === crop) ?? CROPS[0];

  return (
    <GlassCard className="p-6" interactive={false}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <div className="flex min-w-0 items-center gap-2">
          <Sprout className="h-5 w-5 shrink-0 text-primary" aria-hidden />
          <h2 className="truncate font-display text-lg font-bold">Today's crop plan</h2>
        </div>
        <span aria-hidden className="text-2xl">
          {active.emoji}
        </span>
      </div>

      <div className="mt-4">
        <label htmlFor="crop-select" className="text-xs font-medium uppercase tracking-wide opacity-70">
          Selected crop
        </label>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Choose crop">
          {CROPS.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => onCropChange(c.key)}
              aria-pressed={c.key === crop}
              className={
                "rounded-full px-3 py-1.5 text-sm font-medium transition-colors " +
                (c.key === crop
                  ? "bg-primary text-primary-foreground"
                  : "bg-white/25 hover:bg-white/40")
              }
            >
              <span aria-hidden className="mr-1">
                {c.emoji}
              </span>
              {c.label}
            </button>
          ))}
        </div>
        <input id="crop-select" type="hidden" value={crop} readOnly />
      </div>

      <ul className="mt-5 space-y-3">
        {recommendations.map((r, i) => {
          const color = TONE_COLOR[r.tone];
          const Icon = r.tone === "good" ? Check : r.tone === "info" ? Info : TriangleAlert;
          return (
            <motion.li
              key={r.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.06 }}
              className="flex gap-3 rounded-2xl bg-white/18 p-3"
            >
              <span
                className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full"
                style={{ background: `color-mix(in oklab, ${color} 25%, transparent)`, color }}
              >
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold">{r.title}</p>
                <p className="text-sm opacity-80">{r.action}</p>
              </div>
            </motion.li>
          );
        })}
      </ul>
    </GlassCard>
  );
}
