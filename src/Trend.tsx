import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { limits, type Reading } from "./simulation";
export const clock = (time: number) =>
  new Date(time).toLocaleTimeString("en-GB");
export type Metric = keyof typeof limits;
export function Trend({
  history,
  metric,
}: {
  history: Reading[];
  metric: Metric;
}) {
  return (
    <div
      className="chart"
      role="img"
      aria-label={
        metric +
        " over the last two minutes. Current value " +
        history.at(-1)![metric]
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={history}
          margin={{ top: 14, left: -25, right: 10, bottom: 0 }}
        >
          <defs>
            <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2e9877" stopOpacity=".35" />
              <stop offset="100%" stopColor="#2e9877" stopOpacity=".02" />
            </linearGradient>
          </defs>
          <CartesianGrid
            vertical={false}
            stroke="#dae2db"
            strokeDasharray="3 5"
          />
          <XAxis
            dataKey="time"
            tickFormatter={(t) => clock(t).slice(3)}
            minTickGap={42}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            domain={metric === "temperature" ? [35, 95] : [0, 8]}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip labelFormatter={(t) => clock(Number(t))} />
          <ReferenceLine
            y={limits[metric]}
            stroke="#bd692e"
            strokeDasharray="5 5"
          />
          <Area
            type="linear"
            dataKey={metric}
            stroke="#16775c"
            strokeWidth={3}
            fill="url(#fill)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
