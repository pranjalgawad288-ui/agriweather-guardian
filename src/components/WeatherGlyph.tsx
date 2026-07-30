import { Cloud, CloudDrizzle, CloudLightning, CloudSnow, CloudSun, Moon, Sun, Wind } from "lucide-react";
import { motion } from "framer-motion";
import type { WeatherKind } from "@/types/weather";
import { cn } from "@/lib/utils";

const ICONS: Record<WeatherKind, typeof Sun> = {
  sunny: Sun,
  cloudy: CloudSun,
  rain: CloudDrizzle,
  storm: CloudLightning,
  snow: CloudSnow,
  fog: Wind,
};

/** Animated weather icon; the motion preset depends on the condition. */
export function WeatherGlyph({
  kind,
  isDay,
  className,
  title,
}: {
  kind: WeatherKind;
  isDay: boolean;
  className?: string;
  title?: string;
}) {
  const Icon = !isDay && kind === "sunny" ? Moon : (ICONS[kind] ?? Cloud);

  const animation =
    kind === "sunny" && isDay
      ? { rotate: 360 }
      : kind === "rain" || kind === "snow"
        ? { y: [0, 3, 0] }
        : { x: [0, 4, 0] };
  const duration = kind === "sunny" && isDay ? 26 : 4.5;

  return (
    <motion.span
      className={cn("inline-flex", className)}
      animate={animation}
      transition={{ duration, repeat: Infinity, ease: kind === "sunny" && isDay ? "linear" : "easeInOut" }}
    >
      <Icon className="h-full w-full" aria-hidden={!title} aria-label={title} />
    </motion.span>
  );
}
