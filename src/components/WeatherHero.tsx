import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import dayjs from "dayjs";
import { MapPin, Thermometer } from "lucide-react";
import type { WeatherBundle } from "@/types/weather";
import { WeatherAnimation } from "./WeatherAnimation";
import { WeatherCurve } from "./WeatherCurve";
import { WeatherGlyph } from "./WeatherGlyph";
import { ProfileAvatar } from "./ProfileAvatar";

export function WeatherHero({ data }: { data: WeatherBundle }) {
  const { current, location } = data;
  const [now, setNow] = useState(() => new Date());

  // The clock and the sun marker refresh every minute.
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="wx-surface relative overflow-hidden rounded-[2rem] px-6 py-8 sm:px-9 sm:py-10">
      <WeatherAnimation kind={current.kind} isDay={current.isDay} />

      <div className="relative">
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-medium opacity-85">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden />
              <span className="truncate">
                {location.name}
                {location.country ? `, ${location.country}` : ""}
              </span>
            </p>
            <p className="mt-1 text-xs opacity-70">
              {dayjs(now).format("dddd, D MMMM")} · {dayjs(now).format("HH:mm")}
            </p>
          </div>
          <ProfileAvatar />
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="min-w-0">
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-6xl font-semibold leading-none tracking-tight tabular-nums sm:text-7xl"
            >
              {Math.round(current.temperature)}
              <span className="align-top text-3xl sm:text-4xl">°C</span>
            </motion.p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="flex items-center gap-2 text-lg font-medium">
                <WeatherGlyph kind={current.kind} isDay={current.isDay} className="h-6 w-6" />
                {current.description}
              </span>
              <span className="flex items-center gap-1.5 text-sm opacity-80">
                <Thermometer className="h-4 w-4" aria-hidden />
                Feels like {Math.round(current.apparentTemperature)}°
              </span>
            </div>
          </div>

          <WeatherCurve
            sunrise={current.sunrise}
            sunset={current.sunset}
            now={now}
            isDay={current.isDay}
          />
        </div>
      </div>
    </section>
  );
}
