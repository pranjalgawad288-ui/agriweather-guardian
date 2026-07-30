import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, CloudRain, Sun, Wind } from "lucide-react";
import dayjs from "dayjs";
import { AppShell } from "@/components/AppShell";
import { GlassCard } from "@/components/GlassCard";
import { WeeklyForecast, HourlyForecast } from "@/components/ForecastSlider";
import { RainChart, TemperatureChart } from "@/components/WeatherChart";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ErrorState } from "@/components/ErrorState";
import { WeatherGlyph } from "@/components/WeatherGlyph";
import { useWeather } from "@/hooks/useWeather";
import { weatherThemeClass } from "@/utils/weatherCodes";

export const Route = createFileRoute("/forecast")({
  head: () => ({
    meta: [
      { title: "7-Day Farm Forecast — AgriWeather Alert" },
      {
        name: "description",
        content:
          "Hourly and 7-day weather forecast with rainfall probability and temperature trends for your farm location.",
      },
      { property: "og:title", content: "7-Day Farm Forecast — AgriWeather Alert" },
      {
        property: "og:description",
        content: "Hourly and 7-day forecast with rainfall probability and temperature trends.",
      },
    ],
  }),
  component: ForecastPage,
});

function ForecastPage() {
  const { data, derived, isLoading, isError, error, refetch } = useWeather();

  return (
    <AppShell>
      {isLoading && <LoadingSkeleton />}
      {isError && !isLoading && (
        <ErrorState message={(error as Error)?.message} onRetry={() => refetch()} />
      )}

      {data && derived && (
        <div className={`space-y-6 ${weatherThemeClass(data.current.kind, data.current.isDay)}`}>
          <header className="wx-surface rounded-[2rem] px-6 py-7">
            <p className="flex items-center gap-2 text-sm opacity-85">
              <CalendarDays className="h-4 w-4" aria-hidden />
              {data.location.name}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-balance-tight">
              Your week ahead
            </h1>
            <p className="mt-2 max-w-xl text-sm opacity-85">{derived.insight.summary}</p>
          </header>

          <GlassCard interactive={false} className="p-5">
            <h2 className="font-display text-lg font-bold">Next 48 hours</h2>
            <div className="mt-4">
              <HourlyForecast hours={data.hourly.slice(0, 48)} />
            </div>
          </GlassCard>

          <div className="grid gap-5 lg:grid-cols-2">
            <GlassCard interactive={false} className="p-5">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                <Sun className="h-5 w-5" aria-hidden /> Temperature curve
              </h2>
              <div className="mt-3">
                <TemperatureChart hours={data.hourly.slice(0, 24)} />
              </div>
            </GlassCard>
            <GlassCard interactive={false} className="p-5">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                <CloudRain className="h-5 w-5" aria-hidden /> Rain probability
              </h2>
              <div className="mt-3">
                <RainChart hours={data.hourly.slice(0, 24)} />
              </div>
            </GlassCard>
          </div>

          <GlassCard interactive={false} className="p-5">
            <h2 className="font-display text-lg font-bold">7-day outlook</h2>
            <div className="mt-4">
              <WeeklyForecast days={data.daily.slice(0, 7)} />
            </div>
          </GlassCard>

          <div className="grid gap-4 sm:grid-cols-2">
            {data.daily.slice(0, 4).map((d, i) => (
              <GlassCard key={d.date} delay={i * 0.05} className="p-5">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-base font-bold">
                      {i === 0 ? "Today" : dayjs(d.date).format("dddd D MMM")}
                    </p>
                    <p className="truncate text-sm opacity-75">{d.description}</p>
                  </div>
                  <WeatherGlyph kind={d.kind} isDay className="h-8 w-8 shrink-0" />
                </div>
                <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
                  <div className="rounded-xl bg-white/20 py-2">
                    <dt className="text-[11px] uppercase opacity-70">High/Low</dt>
                    <dd className="font-semibold tabular-nums">
                      {Math.round(d.tempMax)}°/{Math.round(d.tempMin)}°
                    </dd>
                  </div>
                  <div className="rounded-xl bg-white/20 py-2">
                    <dt className="text-[11px] uppercase opacity-70">Rain</dt>
                    <dd className="font-semibold tabular-nums">{d.precipitation.toFixed(1)} mm</dd>
                  </div>
                  <div className="rounded-xl bg-white/20 py-2">
                    <dt className="flex items-center justify-center gap-1 text-[11px] uppercase opacity-70">
                      <Wind className="h-3 w-3" aria-hidden /> Wind
                    </dt>
                    <dd className="font-semibold tabular-nums">{Math.round(d.windMax)}</dd>
                  </div>
                </dl>
              </GlassCard>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}
