import { describe, it, expect } from "vitest";
import { totalBusiness, emi, dscr, growth } from "../lib/calc";
describe("calc", () => {
  it("total business", () => expect(totalBusiness(100, 60)).toBe(160));
  it("growth", () => expect(growth(110, 100)).toBeCloseTo(10));
  it("emi", () => expect(emi(1000000, 12, 12)).toBeCloseTo(88848.79, 1));
  it("dscr", () => expect(dscr(10, 5, 5, 10)).toBeCloseTo(1.333, 2));
});
