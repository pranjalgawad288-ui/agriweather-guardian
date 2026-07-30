import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import dayjs from "dayjs";
import type { HourlyPoint } from "@/types/weather";

const axis = {
  stroke: "currentColor",
  fontSize: 11,
  tickLine: false,
  axisLine: false,
  opacity: 0.7,
};

const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  color: "var(--popover-foreground)",
  fontSize: 12,
};

export function TemperatureChart({ hours }: { hours: HourlyPoint[] }) {
  const data = hours.map((h) => ({
    time: dayjs(h.time).format("HH:mm"),
    temp: Math.round(h.temperature),
    humidity: Math.round(h.humidity),
  }));

  return (
    <ResponsiveContainer width="100%" height={210}>
      <AreaChart data={data} margin={{ top: 8, right: 6, left: -22, bottom: 0 }}>
        <defs>
          <linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.55} />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 6" stroke="currentColor" opacity={0.12} vertical={false} />
        <XAxis dataKey="time" interval={3} {...axis} />
        <YAxis width={44} unit="°" {...axis} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "var(--chart-1)", strokeOpacity: 0.3 }} />
        <Area
          type="monotone"
          dataKey="temp"
          name="Temp (°C)"
          stroke="var(--chart-1)"
          strokeWidth={2.5}
          fill="url(#tempFill)"
          animationDuration={900}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function RainChart({ hours }: { hours: HourlyPoint[] }) {
  const data = hours.map((h) => ({
    time: dayjs(h.time).format("HH:mm"),
    chance: Math.round(h.rainProbability),
  }));

  return (
    <ResponsiveContainer width="100%" height={210}>
      <BarChart data={data} margin={{ top: 8, right: 6, left: -22, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 6" stroke="currentColor" opacity={0.12} vertical={false} />
        <XAxis dataKey="time" interval={3} {...axis} />
        <YAxis width={44} unit="%" domain={[0, 100]} {...axis} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "currentColor", fillOpacity: 0.06 }} />
        <Bar
          dataKey="chance"
          name="Rain chance (%)"
          fill="var(--chart-2)"
          radius={[6, 6, 0, 0]}
          animationDuration={900}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
