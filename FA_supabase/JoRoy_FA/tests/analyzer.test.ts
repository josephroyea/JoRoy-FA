import { describe, it, expect } from "vitest";
import { extract, metrics, parseNum, riskFlags, rowsFromLines } from "../lib/analyzer";
describe("analyzer", () => {
  it("parses brackets and commas", () => { expect(parseNum("(1,234.5)")).toBe(-1234.5); expect(parseNum("n/a")).toBeUndefined(); });
  it("extracts and never zero-fills", () => {
    const e = extract([{ label: "Total Assets", nums: [200, 180], ref: "S!row 1" }]);
    expect(e.totalAssets.cur).toBe(200); expect(e.netWorth).toBeUndefined(); expect(metrics(e, "cur").roa).toBeUndefined();
  });
  it("reads PDF lines as low confidence", () => {
    const e = extract(rowsFromLines(["Total current assets 12 1,500.00 1,200.00"])); expect(e.currentAssets).toMatchObject({ cur: 1500, prev: 1200, lowConf: true });
  });
  it("flags leverage and receivables", () => {
    const e = extract([{ label: "Borrowings", nums: [150, 100], ref: "a" }, { label: "Revenue from operations", nums: [100, 100], ref: "b" }, { label: "Trade receivables", nums: [60, 30], ref: "c" }]);
    expect(riskFlags(e).length).toBe(2);
  });
});
