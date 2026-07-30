import type { LucideIcon } from "lucide-react";
import { GlassCard } from "./GlassCard";

interface MetricCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  progress?: number; // 0-100
  delay?: number;
}

export function MetricCard({ icon: Icon, label, value, hint, progress, delay }: MetricCardProps) {
  return (
    <GlassCard delay={delay} className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium uppercase tracking-wide opacity-70">{label}</p>
          <p className="mt-1 font-display text-2xl font-semibold tabular-nums">{value}</p>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/25">
          <Icon className="h-4.5 w-4.5" aria-hidden />
        </span>
      </div>
      {typeof progress === "number" && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/25">
          <div
            className="h-full rounded-full bg-current opacity-70 transition-[width] duration-700"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}
      {hint && <p className="mt-2 truncate text-xs opacity-70">{hint}</p>}
    </GlassCard>
  );
}
