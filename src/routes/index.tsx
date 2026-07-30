import { createFileRoute } from "@tanstack/react-router";
import {
  Droplets,
  Eye,
  Gauge,
  Sun,
  Sunrise,
  Thermometer,
  TrendingDown,
  TrendingUp,
  Waves,
  Wind,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { WeatherHero } from "@/components/WeatherHero";
import { AlertCard } from "@/components/AlertCard";
import { MetricCard } from "@/components/MetricCard";
import { GlassCard } from "@/components/GlassCard";
import { HourlyForecast, WeeklyForecast } from "@/components/ForecastSlider";
import { RecommendationCard } from "@/components/RecommendationCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ErrorState } from "@/components/ErrorState";
import { useWeather } from "@/hooks/useWeather";
import { useWeatherStore } from "@/store/useWeatherStore";
import { weatherThemeClass } from "@/utils/weatherCodes";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AgriWeather Alert — Farm Weather Risk Dashboard" },
      {
        name: "description",
        content:
          "Live weather, smart risk scoring and crop-specific actions for farmers and gardeners. Know before the weather hits your field.",
      },
      { property: "og:title", content: "AgriWeather Alert — Farm Weather Risk Dashboard" },
      {
        property: "og:description",
        content:
          "Live weather, smart risk scoring and crop-specific actions for farmers and gardeners.",
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { data, derived, isLoading, isError, error, refetch } = useWeather();
  const crop = useWeatherStore((s) => s.crop);
  const setCrop = useWeatherStore((s) => s.setCrop);

  return (
    <AppShell>
      {isLoading && <LoadingSkeleton />}
      {isError && !isLoading && (
        <ErrorState message={(error as Error)?.message} onRetry={() => refetch()} />
      )}

      {data && derived && (
        <div className={`space-y-6 ${weatherThemeClass(data.current.kind, data.current.isDay)}`}>
          <WeatherHero data={data} />

          <AlertCard risk={derived.risk} topRecommendation={derived.recommendations[0]} />

          <section aria-label="Current conditions">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              <MetricCard
                icon={Thermometer}
                label="Feels like"
                value={`${Math.round(data.current.apparentTemperature)}°C`}
                hint={`Actual ${Math.round(data.current.temperature)}°C`}
              />
              <MetricCard
                icon={Droplets}
                label="Humidity"
                value={`${Math.round(data.current.humidity)}%`}
                progress={data.current.humidity}
                delay={0.05}
              />
              <MetricCard
                icon={Wind}
                label="Wind"
                value={`${Math.round(data.current.windSpeed)} km/h`}
                hint={`Gusts ${Math.round(data.current.windGusts)} km/h`}
                delay={0.1}
              />
              <MetricCard
                icon={Waves}
                label="Rain chance"
                value={`${Math.round(data.current.rainProbability)}%`}
                progress={data.current.rainProbability}
                delay={0.15}
              />
              <MetricCard
                icon={Sun}
                label="UV index"
                value={data.current.uvIndex.toFixed(1)}
                progress={(data.current.uvIndex / 11) * 100}
                delay={0.2}
              />
              <MetricCard
                icon={Gauge}
                label="Pressure"
                value={`${Math.round(data.current.pressure)} hPa`}
                delay={0.25}
              />
              <MetricCard
                icon={Eye}
                label="Visibility"
                value={`${(data.current.visibility / 1000).toFixed(1)} km`}
                delay={0.3}
              />
              <MetricCard
                icon={Sunrise}
                label="Cloud cover"
                value={`${Math.round(data.current.cloudCover)}%`}
                progress={data.current.cloudCover}
                delay={0.35}
              />
            </div>
          </section>

          <GlassCard interactive={false} className="p-5">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <h2 className="truncate font-display text-lg font-bold">Next 24 hours</h2>
              <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium opacity-75">
                {derived.insight.tempTrend === "falling" ? (
                  <TrendingDown className="h-4 w-4" aria-hidden />
                ) : (
                  <TrendingUp className="h-4 w-4" aria-hidden />
                )}
                {derived.insight.tempTrend}
              </span>
            </div>
            <p className="mt-1 text-sm opacity-75">{derived.insight.summary}</p>
            <div className="mt-4">
              <HourlyForecast hours={data.hourly.slice(0, 24)} />
            </div>
          </GlassCard>

          <RecommendationCard
            recommendations={derived.recommendations}
            crop={crop}
            onCropChange={setCrop}
          />

          <GlassCard interactive={false} className="p-5">
            <h2 className="font-display text-lg font-bold">7-day outlook</h2>
            <div className="mt-4">
              <WeeklyForecast days={data.daily.slice(0, 7)} />
            </div>
          </GlassCard>
        </div>
      )}
    </AppShell>
  );
}
