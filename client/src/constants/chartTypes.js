import { AreaChart, BarChart3, LineChart, PieChart, ScatterChart } from "lucide-react";

export const CHART_TYPES = [
  { value: "bar", label: "Bar", icon: BarChart3 },
  { value: "line", label: "Line", icon: LineChart },
  { value: "pie", label: "Pie", icon: PieChart },
  { value: "area", label: "Area", icon: AreaChart },
  { value: "scatter", label: "Scatter", icon: ScatterChart },
];

export const AGGREGATIONS = [
  { value: "sum", label: "Sum" },
  { value: "avg", label: "Average" },
  { value: "count", label: "Count" },
  { value: "none", label: "None (raw rows)" },
];

export const CHART_COLORS = [
  "var(--color-primary)",
  "var(--color-accent)",
  "#E4A63A",
  "#3FCB8B",
  "#F0685D",
  "#8B7CFF",
];
