import { motion } from "framer-motion";
import type { RiskLevel } from "@/algorithms/riskScore";
import { RISK_TOKEN } from "@/algorithms/riskScore";

/** Animated circular gauge for the weather risk score. */
export function RiskMeter({
  score,
  level,
  size = 132,
}: {
  score: number;
  level: RiskLevel;
  size?: number;
}) {
  const stroke = 11;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = `var(--${RISK_TOKEN[level]})`;

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="meter"
      aria-valuenow={score}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Weather risk score ${score} out of 100, level ${level}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.18}
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (score / 100) * c }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="font-display text-3xl font-bold tabular-nums leading-none">{score}</p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-widest" style={{ color }}>
            {level}
          </p>
        </div>
      </div>
    </div>
  );
}
