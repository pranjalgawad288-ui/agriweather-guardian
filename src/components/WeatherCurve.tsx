import { motion } from "framer-motion";
import dayjs from "dayjs";

/**
 * Sun/moon arc: dashed SVG curve from sunrise to sunset with a marker at the
 * current time. Position is a simple linear interpolation of elapsed daylight.
 */
export function WeatherCurve({
  sunrise,
  sunset,
  now = new Date(),
  isDay,
}: {
  sunrise: string;
  sunset: string;
  now?: Date;
  isDay: boolean;
}) {
  const rise = dayjs(sunrise);
  const set = dayjs(sunset);
  const total = Math.max(set.diff(rise, "minute"), 1);
  const elapsed = dayjs(now).diff(rise, "minute");
  const t = Math.min(1, Math.max(0, elapsed / total));

  const width = 320;
  const height = 96;
  const x = 12 + t * (width - 24);
  // Quadratic bezier: P0(12,88) P1(160,-8) P2(308,88)
  const y = (1 - t) ** 2 * 88 + 2 * (1 - t) * t * -8 + t ** 2 * 88;

  return (
    <div className="w-full max-w-[340px]">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label={`Sun path from ${rise.format("HH:mm")} to ${set.format("HH:mm")}`}
      >
        <path
          d="M12 88 Q160 -8 308 88"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="2"
          strokeDasharray="5 7"
          strokeLinecap="round"
        />
        <motion.circle
          cx={x}
          cy={y}
          r="9"
          fill={isDay ? "var(--sun)" : "#e8ecf5"}
          initial={{ scale: 0 }}
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
        />
        <circle cx={x} cy={y} r="16" fill="currentColor" opacity="0.14" />
      </svg>
      <div className="flex items-center justify-between px-1 text-xs opacity-75">
        <span>↑ {rise.format("HH:mm")}</span>
        <span>↓ {set.format("HH:mm")}</span>
      </div>
    </div>
  );
}
