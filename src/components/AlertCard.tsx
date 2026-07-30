import { motion } from "framer-motion";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import type { RiskAssessment } from "@/algorithms/riskScore";
import { RISK_TOKEN } from "@/algorithms/riskScore";
import { RiskMeter } from "./RiskMeter";
import type { Recommendation } from "@/algorithms/recommendationEngine";

export function AlertCard({
  risk,
  topRecommendation,
}: {
  risk: RiskAssessment;
  topRecommendation?: Recommendation;
}) {
  const color = `var(--${RISK_TOKEN[risk.level]})`;
  const severe = risk.level === "High" || risk.level === "Critical";

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="glass relative overflow-hidden rounded-3xl p-6"
      style={{
        background: `linear-gradient(135deg, color-mix(in oklab, ${color} 30%, transparent), color-mix(in oklab, ${color} 8%, transparent))`,
        borderColor: `color-mix(in oklab, ${color} 45%, transparent)`,
        animation: severe ? "wx-pulse-ring 2.6s ease-in-out infinite" : undefined,
      }}
      aria-live="polite"
    >
      <div className="grid gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
        <RiskMeter score={risk.score} level={risk.level} />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {severe ? (
              <AlertTriangle className="h-5 w-5 shrink-0" style={{ color }} aria-hidden />
            ) : (
              <ShieldCheck className="h-5 w-5 shrink-0" style={{ color }} aria-hidden />
            )}
            <h2 className="font-display text-xl font-bold">
              {risk.level === "Low" ? "Conditions look safe" : `${risk.level} weather risk`}
            </h2>
          </div>

          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-semibold opacity-70">Weather:</dt>
              <dd>{risk.weatherType}</dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-semibold opacity-70">Reason:</dt>
              <dd className="min-w-0">{risk.primaryReason}</dd>
            </div>
            {topRecommendation && (
              <div className="flex flex-wrap gap-x-2">
                <dt className="font-semibold opacity-70">Do now:</dt>
                <dd className="min-w-0 font-medium">{topRecommendation.action}</dd>
              </div>
            )}
          </dl>

          <ul className="mt-4 flex flex-wrap gap-2">
            {risk.factors.slice(0, 4).map((f) => (
              <li
                key={f.label}
                className="rounded-full bg-white/25 px-3 py-1 text-xs font-medium"
                title={f.detail}
              >
                {f.label} +{f.points}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.section>
  );
}
