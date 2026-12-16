"use client";
import { useState } from "react";
import { breakEvenUnits, debtEquity, drawingPower, dscr, emi, icr, mpbfMethod2, schedule } from "@/lib/calc";
type Tool = { id: string; name: string; fields: [string, string][]; run: (v: number[]) => [string, string][]; formula: string };
const f = (n: number) => (Number.isFinite(n) ? n.toLocaleString("en-IN", { maximumFractionDigits: 2 }) : "n/a");
const TOOLS: Tool[] = [
  { id: "emi", name: "EMI", fields: [["Principal", ""], ["Annual rate %", ""], ["Tenure (months)", ""]],
    formula: "EMI = P·r·(1+r)^n / ((1+r)^n − 1), r = annual rate / 12 / 100",
    run: ([p, r, n]) => [["EMI", f(emi(p, r, n))], ["Total interest", f(emi(p, r, n) * n - p)]] },
  { id: "dscr", name: "DSCR", fields: [["PAT", ""], ["Depreciation", ""], ["Interest", ""], ["Principal due", ""]],
    formula: "DSCR = (PAT + Depreciation + Interest) / (Interest + Principal)",
    run: ([a, b, c, d]) => [["DSCR", f(dscr(a, b, c, d))]] },
  { id: "icr", name: "Interest coverage", fields: [["EBIT", ""], ["Interest", ""]], formula: "ICR = EBIT / Interest", run: ([a, b]) => [["ICR", f(icr(a, b))]] },
  { id: "de", name: "Debt equity", fields: [["Total debt", ""], ["Net worth", ""]], formula: "D/E = Total debt / Net worth", run: ([a, b]) => [["D/E", f(debtEquity(a, b))]] },
  { id: "mpbf", name: "MPBF / working capital gap", fields: [["Current assets", ""], ["Other current liabilities (excl. bank borrowings)", ""]],
    formula: "WC gap = CA − OCL;  MPBF (Tandon Method II) = 0.75 × CA − OCL. Confirm the method your bank's policy applies.",
    run: ([ca, ocl]) => { const m = mpbfMethod2(ca, ocl); return [["Working capital gap", f(m.gap)], ["MPBF (Method II)", f(m.mpbf)], ["Margin (25% of CA)", f(0.25 * ca)]]; } },
  { id: "dp", name: "Drawing power", fields: [["Stock", ""], ["Eligible debtors (within norm)", ""], ["Creditors for stock", ""], ["Margin %", ""]],
    formula: "DP = (Stock + Eligible debtors) × (1 − margin) − Creditors. Cap at the sanctioned limit.",
    run: ([s, d, c, m]) => [["Drawing power", f(drawingPower(s, d, c, m))]] },
  { id: "be", name: "Break-even", fields: [["Fixed cost", ""], ["Price per unit", ""], ["Variable cost per unit", ""]],
    formula: "Break-even units = Fixed cost / (Price − Variable cost)",
    run: ([a, p, v]) => [["Break-even units", f(breakEvenUnits(a, p, v))], ["Break-even sales", f(breakEvenUnits(a, p, v) * p)]] },
];
export default function CreditLab() {
  const [id, setId] = useState("emi");
  const [vals, setVals] = useState<Record<string, string>>({});
  const t = TOOLS.find(x => x.id === id)!;
  const nums = t.fields.map((_, i) => parseFloat(vals[`${id}.${i}`] ?? ""));
  const ready = nums.every(n => !Number.isNaN(n));
  const sched = id === "emi" && ready && nums[2] > 0 && nums[2] <= 360 ? schedule(nums[0], nums[1], nums[2]) : [];
  return (
    <>
      <h1 className="text-2xl font-extrabold mb-2">Credit Appraisal Lab</h1>
      <p className="text-sm opacity-70 mb-4">Analytical aid for professional review. It does not approve or reject a proposal. Every result shows its formula; you supply the assumptions.</p>
      <div className="flex flex-wrap gap-2 mb-4" role="tablist">
        {TOOLS.map(x => <button key={x.id} role="tab" aria-selected={x.id === id} onClick={() => setId(x.id)}
          className={`px-3 py-1 text-sm border ${x.id === id ? "bg-navy text-white" : ""}`}>{x.name}</button>)}
      </div>
      <section className="card p-4">
        <p className="text-sm mb-3"><strong>Formula:</strong> {t.formula}</p>
        <div className="grid sm:grid-cols-2 gap-2">
          {t.fields.map(([l], i) => (
            <label key={l} className="text-sm">{l}
              <input type="number" className="block w-full border p-1 bg-transparent" value={vals[`${id}.${i}`] ?? ""}
                onChange={e => setVals({ ...vals, [`${id}.${i}`]: e.target.value })} /></label>))}
        </div>
        <div className="mt-4">{ready ? t.run(nums).map(([k, v]) => <p key={k}><span className="opacity-70">{k}:</span> <strong>{v}</strong> <span className="text-xs opacity-60">(calculated)</span></p>) : <p className="text-sm opacity-70">Enter all values. Blank fields are never treated as zero.</p>}</div>
        {sched.length > 0 && (
          <div className="overflow-x-auto mt-4 max-h-80 overflow-y-auto"><table className="w-full text-sm">
            <caption className="sr-only">Loan amortisation schedule</caption>
            <thead><tr className="text-left border-b">{["Month", "EMI", "Interest", "Principal", "Balance"].map(h => <th key={h} className="p-1">{h}</th>)}</tr></thead>
            <tbody>{sched.map(s => <tr key={s.month} className="border-b"><td className="p-1">{s.month}</td><td className="p-1">{f(s.emi)}</td><td className="p-1">{f(s.interest)}</td><td className="p-1">{f(s.principal)}</td><td className="p-1">{f(s.balance)}</td></tr>)}</tbody></table></div>)}
      </section>
    </>
  );
}
