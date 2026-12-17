import { describe, it, expect } from "vitest";
import { totalBusiness, emi, dscr, growth } from "../lib/calc";
describe("calc", () => {
  it("total business", () => expect(totalBusiness(100, 60)).toBe(160));
  it("growth", () => expect(growth(110, 100)).toBeCloseTo(10));
  it("emi", () => expect(emi(1000000, 12, 12)).toBeCloseTo(88848.79, 1));
  it("dscr", () => expect(dscr(10, 5, 5, 10)).toBeCloseTo(1.333, 2));
});
import { mpbfMethod2, drawingPower, breakEvenUnits, schedule } from "../lib/calc";
describe("credit lab", () => {
  it("mpbf", () => expect(mpbfMethod2(150, 40)).toEqual({ gap: 110, mpbf: 72.5 }));
  it("dp", () => expect(drawingPower(100, 50, 20, 25)).toBeCloseTo(92.5));
  it("break-even", () => expect(breakEvenUnits(1000, 50, 30)).toBe(50));
  it("schedule ends at zero", () => expect(schedule(100000, 10, 12)[11].balance).toBeCloseTo(0, 4));
});
