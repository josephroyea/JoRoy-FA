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
