/** Financial calculations. Every function documents its formula. */
export const totalBusiness = (deposits: number, advances: number) => deposits + advances; // Deposits + Advances
export const pct = (num: number, den: number) => (den === 0 ? NaN : (num / den) * 100);
export const growth = (current: number, previous: number) => pct(current - previous, previous);
export const cdRatio = (advances: number, deposits: number) => pct(advances, deposits); // Advances / Deposits
export const dscr = (pat: number, dep: number, interest: number, principal: number) =>
  (pat + dep + interest) / (interest + principal); // (PAT + Dep + Interest) / (Interest + Principal)
export const currentRatio = (ca: number, cl: number) => ca / cl;
export function emi(principal: number, annualRatePct: number, months: number) {
  const r = annualRatePct / 12 / 100;
  if (r === 0) return principal / months;
  const f = Math.pow(1 + r, months);
  return (principal * r * f) / (f - 1); // P r (1+r)^n / ((1+r)^n - 1)
}
export const icr = (ebit: number, interest: number) => ebit / interest; // EBIT / Interest
export const debtEquity = (debt: number, equity: number) => debt / equity;
export const mpbfMethod2 = (ca: number, ocl: number) => ({ gap: ca - ocl, mpbf: 0.75 * ca - ocl }); // Tandon II: 0.75*CA - OCL
export const drawingPower = (stock: number, debtors: number, creditors: number, marginPct: number) =>
  (stock + debtors) * (1 - marginPct / 100) - creditors;
export const breakEvenUnits = (fixed: number, price: number, variable: number) => fixed / (price - variable);
export function schedule(principal: number, ratePct: number, months: number) {
  const e = emi(principal, ratePct, months); let bal = principal; const r = ratePct / 1200;
  return Array.from({ length: months }, (_, i) => {
    const interest = bal * r, princ = e - interest; bal -= princ;
    return { month: i + 1, emi: e, interest, principal: princ, balance: Math.max(bal, 0) };
  });
}
