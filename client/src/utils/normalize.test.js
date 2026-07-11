import { describe, it, expect } from "vitest";
import { normalizeDataset } from "./normalize";

describe("normalizeDataset", () => {
  it("maps the backend's inconsistently-cased fields to camelCase", () => {
    const raw = {
      _id: "abc123",
      name: "sample.csv",
      workspaceId: "ws1",
      OriginalfileName: "sample.csv",
      filetype: "csv",
      filePath: "https://cdn.example.com/sample.csv",
      columns: ["Region", "Revenue"],
      ParsedData: [{ Region: "North", Revenue: 100 }],
      rowCount: 1,
      uploadedAt: "2026-01-01T00:00:00.000Z",
    };

    expect(normalizeDataset(raw)).toEqual({
      id: "abc123",
      name: "sample.csv",
      workspaceId: "ws1",
      originalFileName: "sample.csv",
      fileType: "csv",
      filePath: "https://cdn.example.com/sample.csv",
      columns: ["Region", "Revenue"],
      parsedData: [{ Region: "North", Revenue: 100 }],
      rowCount: 1,
      uploadedAt: "2026-01-01T00:00:00.000Z",
    });
  });

  it("defaults columns and parsedData to empty arrays when missing", () => {
    const result = normalizeDataset({ _id: "x", name: "empty.csv" });
    expect(result.columns).toEqual([]);
    expect(result.parsedData).toEqual([]);
    expect(result.rowCount).toBe(0);
  });

  it("passes through falsy input unchanged instead of throwing", () => {
    expect(normalizeDataset(null)).toBe(null);
    expect(normalizeDataset(undefined)).toBe(undefined);
  });
});
