import { describe, it, expect } from "vitest";
import { buildView, parseCsv, validate } from "../lib/datapoints";
const H = "bank,metric,value,period,period_end,publication_date,source_name,source_url,status\n";
const row = (o: Partial<Record<string, string>> = {}) => { const d = { bank: "SBI", metric: "deposits", value: "1000", period: "Q1", period_end: "2025-06-30", publication_date: "", source_name: "Results", source_url: "https://sbi.co.in/r", status: "verified", ...o }; return Object.values(d).join(",") + "\n"; };
describe("ingestion", () => {
  it("parses quoted CSV", () => expect(parseCsv(H + '"State Bank of India",deposits,"1,000",Q1,2025-06-30,,"Name, Inc",https://a.in,verified')[0].source_name).toBe("Name, Inc"));
  it("accepts a valid row and normalises bank", () => { const v = validate(parseCsv(H + row())); expect(v.errors).toEqual([]); expect(v.valid[0].bank).toBe("State Bank of India"); });
  it("rejects bad rows instead of guessing", () => {
    const v = validate(parseCsv(H + row({ bank: "Nope" }) + row({ value: "" }) + row({ metric: "gnpa_pct", value: "250" }) + row({ source_url: "ftp://x" })));
    expect(v.valid.length).toBe(0); expect(v.errors.length).toBe(4);
  });
  it("detects duplicates and in-batch conflicts", () => {
    const v = validate(parseCsv(H + row() + row() + row({ value: "999" }))); expect(v.valid.length).toBe(1); expect(v.errors.map(e => e.error)).toEqual([expect.stringContaining("Duplicate"), expect.stringContaining("Conflicts")]);
  });
  it("does not total business across different periods", () => {
    const pts = validate(parseCsv(H + row() + row({ metric: "advances", value: "600", period_end: "2025-03-31" }))).valid;
    const s = buildView(pts)[0]; expect(s.total).toBeUndefined(); expect(s.note).toMatch(/different periods/);
  });
  it("totals same-period figures, flags disagreement and staleness", () => {
    const pts = validate(parseCsv(H + row() + row({ metric: "advances", value: "600" }) + row({ value: "1100", source_url: "https://other.in/x", status: "unverified" }))).valid.map(p => ({ ...p, retrieved_at: "2020-01-01T00:00:00Z" }));
    const s = buildView(pts, Date.parse("2026-01-01"))[0]; expect(s.total).toBe(1600); expect(s.discrepancy).toMatch(/disagree/); expect(s.stale).toBe(true);
  });
});
