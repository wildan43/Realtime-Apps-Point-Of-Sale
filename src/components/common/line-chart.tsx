import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

export default function LineCharts({
  data,
}: {
  data: { name: string; total: number }[] | undefined;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={data}
        margin={{ top: 12, right: 16, bottom: 8, left: 0 }}
      >
        <defs>
          {/* Soft gradient fill underneath the curve */}
          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#79A396" stopOpacity={0.35} />
            <stop offset="60%" stopColor="#79A396" stopOpacity={0.08} />
            <stop offset="100%" stopColor="#79A396" stopOpacity={0.0} />
          </linearGradient>
        </defs>

        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="#d1d5db"
          className="stroke-border dark:stroke-neutral-800"
        />

        <Tooltip
          contentStyle={{
            backgroundColor: "var(--background, #fff)",
            borderRadius: "8px",
            border: "1px solid rgba(121, 163, 150, 0.3)",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
          }}
          labelStyle={{ color: "var(--foreground, #000)", fontWeight: 600 }}
          itemStyle={{ color: "#79A396", fontWeight: 500 }}
        />

        {/* Single clean line with smooth gradient area fill */}
        <Area
          type="monotone"
          dataKey="total"
          name="Transactions"
          stroke="#79A396"
          strokeWidth={2.5}
          fill="url(#chartGradient)"
          fillOpacity={1}
          dot={false}
          activeDot={{
            r: 5,
            fill: "#79A396",
            stroke: "#ffffff",
            strokeWidth: 2,
          }}
          isAnimationActive={true}
        />

        <XAxis
          dataKey="name"
          tick={{ fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          allowDecimals={false}
          width={32}
          axisLine={false}
          tickLine={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
