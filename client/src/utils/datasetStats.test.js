import { describe, it, expect } from "vitest";
import { computeColumnStats, computeDatasetStats } from "./datasetStats";

describe("computeColumnStats", () => {
  it("computes min/max/avg/sum for a numeric column", () => {
    const rows = [{ Revenue: 10 }, { Revenue: 20 }, { Revenue: 30 }];
    expect(computeColumnStats("Revenue", rows)).toEqual({
      column: "Revenue",
      type: "number",
      count: 3,
      min: 10,
      max: 30,
      avg: 20,
      sum: 60,
    });
  });

  it("computes unique count and top values for a categorical column", () => {
    const rows = [
      { Region: "North" },
      { Region: "North" },
      { Region: "South" },
      { Region: "East" },
    ];
    const stats = computeColumnStats("Region", rows);
    expect(stats.type).toBe("string");
    expect(stats.count).toBe(4);
    expect(stats.uniqueCount).toBe(3);
    expect(stats.topValues[0]).toEqual({ value: "North", count: 2 });
  });

  it("ignores null, undefined, and empty-string cells when computing stats", () => {
    const rows = [{ Revenue: 10 }, { Revenue: null }, { Revenue: undefined }, { Revenue: "" }, { Revenue: 20 }];
    const stats = computeColumnStats("Revenue", rows);
    expect(stats.count).toBe(2);
    expect(stats.sum).toBe(30);
  });

  it("reports type 'empty' when a column has no usable values at all", () => {
    const rows = [{ Revenue: null }, { Revenue: "" }];
    expect(computeColumnStats("Revenue", rows)).toEqual({ column: "Revenue", type: "empty", count: 0 });
  });

  it("treats a column as categorical if even one value isn't numeric", () => {
    const rows = [{ Mixed: 10 }, { Mixed: "twenty" }];
    expect(computeColumnStats("Mixed", rows).type).toBe("string");
  });
});

describe("computeDatasetStats", () => {
  it("computes stats for every column in order", () => {
    const rows = [{ A: 1, B: "x" }, { A: 2, B: "y" }];
    const stats = computeDatasetStats(["A", "B"], rows);
    expect(stats.map((s) => s.column)).toEqual(["A", "B"]);
    expect(stats[0].type).toBe("number");
    expect(stats[1].type).toBe("string");
  });
});
