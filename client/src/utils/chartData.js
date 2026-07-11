// Turns a chart config (see components/dashboard/ChartEditorModal) plus a
// dataset's raw rows into the [{name, value}] / [{x, y}] shape Recharts
// expects. Pure function — no fetching, no state — so ChartRenderer and any
// future "preview while editing" view can share it.
export function buildChartData(chart, rows) {
  const { xKey, yKey, aggregation = "none", filterColumn, filterValue, sortDirection = "none" } = chart;

  let filtered = rows;
  if (filterColumn && filterValue) {
    filtered = rows.filter((row) => String(row[filterColumn]) === filterValue);
  }

  if (chart.chartType === "scatter") {
    const points = filtered
      .map((row) => ({ x: row[xKey], y: row[yKey] }))
      .filter((p) => typeof p.x === "number" && typeof p.y === "number");
    return points;
  }

  let result;
  if (aggregation === "none") {
    result = filtered.map((row) => ({ name: String(row[xKey] ?? "—"), value: toNumber(row[yKey]) }));
  } else {
    const groups = new Map();
    for (const row of filtered) {
      const key = String(row[xKey] ?? "—");
      const value = toNumber(row[yKey]);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(value);
    }
    result = Array.from(groups.entries()).map(([name, values]) => ({
      name,
      value: aggregate(values, aggregation),
    }));
  }

  if (sortDirection === "asc") result = [...result].sort((a, b) => a.value - b.value);
  if (sortDirection === "desc") result = [...result].sort((a, b) => b.value - a.value);

  return result;
}

function toNumber(value) {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

function aggregate(values, mode) {
  if (mode === "count") return values.length;
  const sum = values.reduce((acc, v) => acc + v, 0);
  if (mode === "sum") return sum;
  if (mode === "avg") return values.length ? sum / values.length : 0;
  return sum;
}

export function chartDataToCSV(chart, data) {
  if (chart.chartType === "scatter") {
    const header = `${chart.xKey},${chart.yKey}`;
    const lines = data.map((p) => `${p.x},${p.y}`);
    return [header, ...lines].join("\n");
  }
  const header = `${chart.xKey},${chart.yKey}`;
  const lines = data.map((d) => `${escapeCsv(d.name)},${d.value}`);
  return [header, ...lines].join("\n");
}

function escapeCsv(value) {
  const str = String(value);
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}
