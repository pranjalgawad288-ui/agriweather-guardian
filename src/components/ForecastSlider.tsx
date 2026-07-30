import { motion } from "framer-motion";
import dayjs from "dayjs";
import { Droplets } from "lucide-react";
import type { DailyPoint, HourlyPoint } from "@/types/weather";
import { WeatherGlyph } from "./WeatherGlyph";

export function HourlyForecast({ hours }: { hours: HourlyPoint[] }) {
  return (
    <div className="-mx-1 overflow-x-auto pb-2">
      <ul className="flex min-w-max gap-3 px-1">
        {hours.map((h, i) => (
          <motion.li
            key={h.time}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: Math.min(i * 0.03, 0.4) }}
            className="glass glass-hover flex w-[86px] shrink-0 flex-col items-center gap-2 rounded-2xl px-3 py-4"
          >
            <span className="text-xs font-medium opacity-75">
              {i === 0 ? "Now" : dayjs(h.time).format("HH:mm")}
            </span>
            <WeatherGlyph kind={h.kind} isDay={h.isDay} className="h-7 w-7" />
            <span className="font-display text-lg font-semibold tabular-nums">
              {Math.round(h.temperature)}°
            </span>
            <span className="flex items-center gap-1 text-[11px] opacity-70">
              <Droplets className="h-3 w-3" aria-hidden />
              {Math.round(h.rainProbability)}%
            </span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

export function WeeklyForecast({ days }: { days: DailyPoint[] }) {
  const maxTemp = Math.max(...days.map((d) => d.tempMax));
  const minTemp = Math.min(...days.map((d) => d.tempMin));
  const span = Math.max(maxTemp - minTemp, 1);

  return (
    <ul className="space-y-2">
      {days.map((d, i) => (
        <motion.li
          key={d.date}
          initial={{ opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.35, delay: i * 0.04 }}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-white/15 px-3 py-2.5 sm:grid-cols-[92px_36px_minmax(0,1fr)_auto]"
        >
          <span className="truncate text-sm font-semibold">
            {i === 0 ? "Today" : dayjs(d.date).format("dddd")}
          </span>
          <WeatherGlyph
            kind={d.kind}
            isDay
            className="hidden h-6 w-6 sm:block"
            title={d.description}
          />
          <div className="hidden items-center gap-2 sm:flex">
            <span className="w-8 text-right text-xs tabular-nums opacity-70">
              {Math.round(d.tempMin)}°
            </span>
            <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/25">
              <span
                className="absolute inset-y-0 rounded-full bg-current opacity-70"
                style={{
                  left: `${((d.tempMin - minTemp) / span) * 100}%`,
                  right: `${((maxTemp - d.tempMax) / span) * 100}%`,
                }}
              />
            </span>
          </div>
          <span className="text-right text-sm font-semibold tabular-nums">
            {Math.round(d.tempMax)}°
            <span className="ml-2 text-xs font-normal opacity-70">
              {Math.round(d.rainProbability)}%
            </span>
          </span>
        </motion.li>
      ))}
    </ul>
  );
}
