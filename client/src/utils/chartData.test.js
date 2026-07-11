import { describe, it, expect } from "vitest";
import { buildChartData, chartDataToCSV } from "./chartData";

const rows = [
  { Region: "North", Revenue: 100, Month: "Jan" },
  { Region: "North", Revenue: 50, Month: "Feb" },
  { Region: "South", Revenue: 200, Month: "Jan" },
];

describe("buildChartData", () => {
  it("sums values per group when aggregation is sum", () => {
    const chart = { chartType: "bar", xKey: "Region", yKey: "Revenue", aggregation: "sum" };
    expect(buildChartData(chart, rows)).toEqual([
      { name: "North", value: 150 },
      { name: "South", value: 200 },
    ]);
  });

  it("averages values per group when aggregation is avg", () => {
    const chart = { chartType: "bar", xKey: "Region", yKey: "Revenue", aggregation: "avg" };
    expect(buildChartData(chart, rows)).toEqual([
      { name: "North", value: 75 },
      { name: "South", value: 200 },
    ]);
  });

  it("counts rows per group when aggregation is count", () => {
    const chart = { chartType: "bar", xKey: "Region", yKey: "Revenue", aggregation: "count" };
    expect(buildChartData(chart, rows)).toEqual([
      { name: "North", value: 2 },
      { name: "South", value: 1 },
    ]);
  });

  it("returns one point per row, unaggregated, when aggregation is none", () => {
    const chart = { chartType: "bar", xKey: "Region", yKey: "Revenue", aggregation: "none" };
    expect(buildChartData(chart, rows)).toEqual([
      { name: "North", value: 100 },
      { name: "North", value: 50 },
      { name: "South", value: 200 },
    ]);
  });

  it("applies an equality filter before aggregating", () => {
    const chart = {
      chartType: "bar",
      xKey: "Region",
      yKey: "Revenue",
      aggregation: "sum",
      filterColumn: "Month",
      filterValue: "Jan",
    };
    expect(buildChartData(chart, rows)).toEqual([
      { name: "North", value: 100 },
      { name: "South", value: 200 },
    ]);
  });

  it("sorts ascending or descending by value", () => {
    const base = { chartType: "bar", xKey: "Region", yKey: "Revenue", aggregation: "sum" };
    expect(buildChartData({ ...base, sortDirection: "asc" }, rows).map((d) => d.name)).toEqual([
      "North",
      "South",
    ]);
    expect(buildChartData({ ...base, sortDirection: "desc" }, rows).map((d) => d.name)).toEqual([
      "South",
      "North",
    ]);
  });

  it("returns {x, y} numeric pairs for scatter, dropping non-numeric rows", () => {
    const scatterRows = [
      { A: 1, B: 2 },
      { A: "not a number", B: 5 },
      { A: 3, B: 4 },
    ];
    const chart = { chartType: "scatter", xKey: "A", yKey: "B" };
    expect(buildChartData(chart, scatterRows)).toEqual([
      { x: 1, y: 2 },
      { x: 3, y: 4 },
    ]);
  });

  it("treats non-numeric y values as 0 rather than throwing", () => {
    const chart = { chartType: "bar", xKey: "Region", yKey: "Revenue", aggregation: "sum" };
    const dirtyRows = [{ Region: "North", Revenue: "not-a-number" }];
    expect(buildChartData(chart, dirtyRows)).toEqual([{ name: "North", value: 0 }]);
  });
});

describe("chartDataToCSV", () => {
  it("renders name/value rows as CSV with a header", () => {
    const chart = { chartType: "bar", xKey: "Region", yKey: "Revenue" };
    const data = [
      { name: "North", value: 150 },
      { name: "South", value: 200 },
    ];
    expect(chartDataToCSV(chart, data)).toBe("Region,Revenue\nNorth,150\nSouth,200");
  });

  it("quotes names containing commas", () => {
    const chart = { chartType: "bar", xKey: "Region", yKey: "Revenue" };
    const data = [{ name: "North, East", value: 10 }];
    expect(chartDataToCSV(chart, data)).toBe('Region,Revenue\n"North, East",10');
  });

  it("renders x/y pairs as CSV for scatter charts", () => {
    const chart = { chartType: "scatter", xKey: "A", yKey: "B" };
    const data = [{ x: 1, y: 2 }, { x: 3, y: 4 }];
    expect(chartDataToCSV(chart, data)).toBe("A,B\n1,2\n3,4");
  });
});
