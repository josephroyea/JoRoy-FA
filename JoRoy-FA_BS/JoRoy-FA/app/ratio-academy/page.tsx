"use client";
import { useState } from "react";
import { RATIOS } from "@/lib/ratios";
const fmt = (n: number, u: string) => (Number.isFinite(n) ? `${n.toFixed(2)}${u === "%" ? "%" : "x"}` : "n/a");
export default function RatioAcademy() {
  const [id, setId] = useState(RATIOS[0].id);
  const [vals, setVals] = useState<Record<string, string>>({});
  const r = RATIOS.find(x => x.id === id)!;
  const nums = Object.fromEntries(r.vars.map(([k]) => [k, parseFloat(vals[`${id}.${k}`] ?? "")]));
  const missing = r.vars.some(([k]) => Number.isNaN(nums[k]));
  const rows: [string, string][] = [["Definition", r.definition], ["Formula", r.formula], ["Interpretation", r.interpretation],
    ["Favourable / unfavourable", r.favourable], ["Relevance to banks", r.bankRelevance], ["Relevance to credit sanction", r.sanction], ["Warning signs", r.warning]];
  return (
    <>
      <h1 className="text-2xl font-extrabold mb-2">Financial Ratio Academy</h1>
      <p className="text-sm opacity-70 mb-4">Acceptable benchmarks vary by industry, borrower profile, business model and regulation. Treat ranges as reference points, not pass/fail tests.</p>
      <div className="grid md:grid-cols-[220px_1fr] gap-4">
        <nav aria-label="Ratios" className="card p-2 text-sm max-h-[70vh] overflow-auto">
          {RATIOS.map(x => (
            <button key={x.id} onClick={() => setId(x.id)} className={`block w-full text-left px-2 py-1 ${x.id === id ? "bg-royal text-white" : ""}`}>
              {x.name}<span className="block text-xs opacity-60">{x.category}</span></button>))}
        </nav>
        <section className="card p-4">
          <h2 className="text-xl font-bold mb-3">{r.name}</h2>
          <dl className="text-sm space-y-2 mb-4">{rows.map(([k, v]) => <div key={k}><dt className="font-semibold">{k}</dt><dd className="opacity-90">{v}</dd></div>)}
            <div><dt className="font-semibold">Worked example (illustrative)</dt>
              <dd>{r.vars.map(([k, l]) => `${l} = ${r.example[k]}`).join(", ")} → <strong>{fmt(r.calc(r.example), r.unit)}</strong></dd></div></dl>
          <h3 className="font-semibold mb-2">Calculator</h3>
          <div className="grid sm:grid-cols-2 gap-2">
            {r.vars.map(([k, l]) => (
              <label key={k} className="text-sm">{l}
                <input type="number" className="block w-full border p-1 bg-transparent" value={vals[`${id}.${k}`] ?? ""}
                  onChange={e => setVals({ ...vals, [`${id}.${k}`]: e.target.value })} /></label>))}
          </div>
          <p className="mt-3 text-lg font-bold">{missing ? "Enter all values" : fmt(r.calc(nums), r.unit)} <span className="text-xs font-normal opacity-60">(calculated)</span></p>
        </section>
      </div>
    </>
  );
}
