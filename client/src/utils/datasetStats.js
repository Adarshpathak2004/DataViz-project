function isNumeric(value) {
  return typeof value === "number" && Number.isFinite(value);
}

// PapaParse's dynamicTyping already turns numeric-looking CSV cells into
// real numbers, so "is this column numeric" just means "are all its
// non-empty values already numbers" — no string parsing needed here.
export function computeColumnStats(column, rows) {
  const values = rows
    .map((row) => row[column])
    .filter((v) => v !== null && v !== undefined && v !== "");

  if (values.length === 0) {
    return { column, type: "empty", count: 0 };
  }

  const allNumeric = values.every(isNumeric);

  if (allNumeric) {
    const sum = values.reduce((acc, v) => acc + v, 0);
    return {
      column,
      type: "number",
      count: values.length,
      min: Math.min(...values),
      max: Math.max(...values),
      avg: sum / values.length,
      sum,
    };
  }

  const counts = new Map();
  for (const v of values) {
    const key = String(v);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const topValues = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([value, count]) => ({ value, count }));

  return {
    column,
    type: "string",
    count: values.length,
    uniqueCount: counts.size,
    topValues,
  };
}

export function computeDatasetStats(columns, rows) {
  return columns.map((column) => computeColumnStats(column, rows));
}
