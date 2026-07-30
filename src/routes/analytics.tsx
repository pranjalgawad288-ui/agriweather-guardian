import { createFileRoute } from "@tanstack/react-router";
import { Activity, Flame, Sprout, Umbrella } from "lucide-react";
import dayjs from "dayjs";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { GlassCard } from "@/components/GlassCard";
import { MetricCard } from "@/components/MetricCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ErrorState } from "@/components/ErrorState";
import { useWeather } from "@/hooks/useWeather";
import { growingDegreeDays } from "@/algorithms/forecastTrend";
import { calculateRiskScore } from "@/algorithms/riskScore";
import { weatherThemeClass } from "@/utils/weatherCodes";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Farm Weather Analytics — AgriWeather Alert" },
      {
        name: "description",
        content:
          "Growing degree days, rainfall totals and daily risk trends analysed across the week for smarter field planning.",
      },
      { property: "og:title", content: "Farm Weather Analytics — AgriWeather Alert" },
      {
        property: "og:description",
        content: "Growing degree days, rainfall totals and daily risk trends for your farm.",
      },
    ],
  }),
  component: AnalyticsPage,
});

const axis = { stroke: "currentColor", fontSize: 11, tickLine: false, axisLine: false, opacity: 0.7 };
const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  color: "var(--popover-foreground)",
  fontSize: 12,
};

function AnalyticsPage() {
  const { data, derived, isLoading, isError, error, refetch } = useWeather();

  return (
    <AppShell>
      {isLoading && <LoadingSkeleton />}
      {isError && !isLoading && (
        <ErrorState message={(error as Error)?.message} onRetry={() => refetch()} />
      )}

      {data && derived && <AnalyticsBody data={data} insightSummary={derived.insight.summary} />}
    </AppShell>
  );
}

function AnalyticsBody({
  data,
  insightSummary,
}: {
  data: NonNullable<ReturnType<typeof useWeather>["data"]>;
  insightSummary: string;
}) {
  const days = data.daily.slice(0, 7);

  // Daily risk uses the same scoring model, seeded with each day's extremes.
  const riskSeries = days.map((d) => {
    const pseudoCurrent = {
      ...data.current,
      temperature: d.tempMax,
      apparentTemperature: d.tempMax,
      windSpeed: d.windMax,
      windGusts: d.windMax,
      uvIndex: d.uvMax,
      precipitation: d.precipitation,
      rainProbability: d.rainProbability,
      weatherCode: d.weatherCode,
      kind: d.kind,
    };
    const r = calculateRiskScore(pseudoCurrent, [], d);
    return { day: dayjs(d.date).format("ddd"), score: r.score, level: r.level };
  });

  const gddSeries = days.map((d) => ({
    day: dayjs(d.date).format("ddd"),
    gdd: Number(growingDegreeDays(d).toFixed(1)),
    rain: Number(d.precipitation.toFixed(1)),
  }));

  const totalRain = days.reduce((a, d) => a + d.precipitation, 0);
  const totalGdd = days.reduce((a, d) => a + growingDegreeDays(d), 0);
  const avgRisk = Math.round(riskSeries.reduce((a, r) => a + r.score, 0) / riskSeries.length);
  const peak = riskSeries.reduce((a, b) => (b.score > a.score ? b : a));

  const riskColor = (score: number) =>
    score >= 75
      ? "var(--risk-critical)"
      : score >= 50
        ? "var(--risk-high)"
        : score >= 25
          ? "var(--risk-moderate)"
          : "var(--risk-low)";

  return (
    <div className={`space-y-6 ${weatherThemeClass(data.current.kind, data.current.isDay)}`}>
      <header className="wx-surface rounded-[2rem] px-6 py-7">
        <h1 className="font-display text-3xl font-bold text-balance-tight">Field analytics</h1>
        <p className="mt-2 max-w-xl text-sm opacity-85">
          Seven-day view for {data.location.name}. {insightSummary}
        </p>
      </header>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard
          icon={Umbrella}
          label="Rain this week"
          value={`${totalRain.toFixed(1)} mm`}
          hint={totalRain < 10 ? "Irrigation likely needed" : "Adequate moisture expected"}
        />
        <MetricCard
          icon={Sprout}
          label="Growing degree days"
          value={totalGdd.toFixed(0)}
          hint="Base 10 °C accumulation"
          delay={0.05}
        />
        <MetricCard
          icon={Activity}
          label="Average risk"
          value={`${avgRisk}/100`}
          progress={avgRisk}
          delay={0.1}
        />
        <MetricCard
          icon={Flame}
          label="Peak risk day"
          value={peak.day}
          hint={`${peak.score}/100 · ${peak.level}`}
          delay={0.15}
        />
      </section>

      <GlassCard interactive={false} className="p-5">
        <h2 className="font-display text-lg font-bold">Daily risk score</h2>
        <p className="text-sm opacity-75">Weighted rain, wind, temperature, humidity and UV.</p>
        <div className="mt-4">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={riskSeries} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 6" stroke="currentColor" opacity={0.12} vertical={false} />
              <XAxis dataKey="day" {...axis} />
              <YAxis width={44} domain={[0, 100]} {...axis} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "currentColor", fillOpacity: 0.06 }} />
              <Bar dataKey="score" name="Risk" radius={[8, 8, 0, 0]} animationDuration={900}>
                {riskSeries.map((r) => (
                  <Cell key={r.day} fill={riskColor(r.score)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <GlassCard interactive={false} className="p-5">
        <h2 className="font-display text-lg font-bold">Growth vs rainfall</h2>
        <p className="text-sm opacity-75">
          Growing degree days plotted against daily precipitation totals.
        </p>
        <div className="mt-4">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={gddSeries} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 6" stroke="currentColor" opacity={0.12} vertical={false} />
              <XAxis dataKey="day" {...axis} />
              <YAxis width={44} {...axis} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line
                type="monotone"
                dataKey="gdd"
                name="GDD"
                stroke="var(--chart-3)"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                animationDuration={900}
              />
              <Line
                type="monotone"
                dataKey="rain"
                name="Rain (mm)"
                stroke="var(--chart-2)"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                animationDuration={900}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  );
}
