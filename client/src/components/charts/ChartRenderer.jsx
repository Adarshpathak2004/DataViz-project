import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { CHART_COLORS } from "@/constants/chartTypes";

const axisStyle = { fontSize: 12, fill: "var(--color-muted-foreground)" };
const gridStroke = "var(--color-border)";

export function ChartRenderer({ chart, data, height = 280 }) {
  if (!data || data.length === 0) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center text-sm text-muted-foreground"
      >
        No data matches this chart's configuration.
      </div>
    );
  }

  const color = chart.color || CHART_COLORS[0];
  const showTooltip = chart.showTooltip !== false;
  const tooltipStyle = {
    contentStyle: {
      background: "var(--color-card)",
      border: "1px solid var(--color-border)",
      borderRadius: 8,
      fontSize: 13,
    },
  };
  // A pie's slices each need a distinct color, so the chosen `color` only
  // pins the first slice — the rest still cycle through the palette.
  const pieColors = [color, ...CHART_COLORS.filter((c) => c !== color)];

  const commonAxes = (
    <>
      <CartesianGrid stroke={gridStroke} strokeDasharray="4 4" vertical={false} />
      <XAxis dataKey="name" tick={axisStyle} axisLine={{ stroke: gridStroke }} tickLine={false} />
      <YAxis tick={axisStyle} axisLine={{ stroke: gridStroke }} tickLine={false} />
      {showTooltip && <Tooltip {...tooltipStyle} />}
      {chart.showLegend && <Legend wrapperStyle={{ fontSize: 12 }} />}
    </>
  );

  return (
    <ResponsiveContainer width="100%" height={height}>
      {chart.chartType === "bar" ? (
        <BarChart data={data}>
          {commonAxes}
          <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} />
        </BarChart>
      ) : chart.chartType === "line" ? (
        <LineChart data={data}>
          {commonAxes}
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} />
        </LineChart>
      ) : chart.chartType === "area" ? (
        <AreaChart data={data}>
          {commonAxes}
          <Area type="monotone" dataKey="value" stroke={color} fill={color} fillOpacity={0.18} strokeWidth={2} />
        </AreaChart>
      ) : chart.chartType === "pie" ? (
        <PieChart>
          {showTooltip && <Tooltip {...tooltipStyle} />}
          {chart.showLegend && <Legend wrapperStyle={{ fontSize: 12 }} />}
          <Pie data={data} dataKey="value" nameKey="name" outerRadius="75%" label={{ fontSize: 11 }}>
            {data.map((_, i) => (
              <Cell key={i} fill={pieColors[i % pieColors.length]} />
            ))}
          </Pie>
        </PieChart>
      ) : (
        <ScatterChart>
          <CartesianGrid stroke={gridStroke} strokeDasharray="4 4" />
          <XAxis dataKey="x" tick={axisStyle} axisLine={{ stroke: gridStroke }} tickLine={false} name={chart.xKey} />
          <YAxis dataKey="y" tick={axisStyle} axisLine={{ stroke: gridStroke }} tickLine={false} name={chart.yKey} />
          {showTooltip && <Tooltip {...tooltipStyle} />}
          <Scatter data={data} fill={color} />
        </ScatterChart>
      )}
    </ResponsiveContainer>
  );
}
