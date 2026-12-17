"use client";
import { useMemo, useState } from "react";
import { Upload, Trash2 } from "lucide-react";
import { Entries, FIELDS, RATIO_ROWS, extract, metrics, riskFlags, rowsFromLines, Row, parseNum } from "@/lib/analyzer";
const DISCLAIMER = "This output is an analytical aid, not a statutory audit or a credit sanction decision.";
const n = (x?: number, dp = 2) => (x === undefined ? "–" : x.toLocaleString("en-IN", { maximumFractionDigits: dp }));
export default function Analyzer() {
  const [e, setE] = useState<Entries>({}); const [name, setName] = useState(""); const [msg, setMsg] = useState("");
  const mc = useMemo(() => metrics(e, "cur"), [e]), mp = useMemo(() => metrics(e, "prev"), [e]), flags = useMemo(() => riskFlags(e), [e]);
  async function onFile(f?: File) {
    if (!f) return; setMsg("");
    const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
    if (!["pdf", "xlsx", "csv"].includes(ext)) return setMsg("Unsupported type. Upload .pdf, .xlsx or .csv.");
    if (f.size > 4 * 1024 * 1024) return setMsg("File is larger than 4 MB.");
    try {
      let rows: Row[] = [];
      if (ext === "pdf") {
        const fd = new FormData(); fd.append("file", f);
        const r = await fetch("/api/extract-pdf", { method: "POST", body: fd }); const j = await r.json();
        if (!r.ok) return setMsg(j.error); rows = rowsFromLines(j.lines);
      } else {
        const X = await import("xlsx"); const wb = X.read(await f.arrayBuffer(), { type: "array" });
        for (const s of wb.SheetNames) (X.utils.sheet_to_json(wb.Sheets[s], { header: 1, defval: "" }) as unknown[][]).forEach((cells, i) => {
          const label = cells.find(c => typeof c === "string" && /[A-Za-z]{3}/.test(c)) as string | undefined; if (!label) return;
          const nums = cells.slice(cells.indexOf(label) + 1).map(c => (typeof c === "number" ? c : parseNum(String(c)))).filter((x): x is number => x !== undefined);
          rows.push({ label: label.trim(), nums, ref: `${s}!row ${i + 1}` });
        });
      }
      const got = extract(rows); setE(got); setName(f.name);
      setMsg(Object.keys(got).length ? `Extracted ${Object.keys(got).length} of ${FIELDS.length} items. Review every value.` : "No recognisable line items found. Enter values manually below.");
    } catch { setMsg("Could not read this file."); }
  }
  const edit = (k: string, p: "cur" | "prev", v: string) => setE(s => ({ ...s, [k]: { ...s[k], ref: s[k]?.ref ?? "manual entry", [p]: v === "" ? undefined : parseFloat(v), origin: "manual", lowConf: false } }));
  const summary = `Items found: ${Object.values(e).filter(x => x.cur !== undefined).length} of ${FIELDS.length}. ${flags.length ? `${flags.length} risk indicator(s) need review.` : "No automated risk indicators fired on the data available; absence of a flag is not assurance."}`;
  async function xlsxOut() {
    const X = await import("xlsx"), wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([["Item", "Current", "Previous", "Source", "Status"], ...FIELDS.map(f => [f.label, e[f.key]?.cur ?? "", e[f.key]?.prev ?? "", e[f.key]?.ref ?? "", e[f.key]?.origin ?? "missing"])]), "Figures");
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([["Ratio", "Current", "Previous", "Formula (calculated)"], ...RATIO_ROWS.map(([k, l, fm]) => [l, mc[k] ?? "", mp[k] ?? "", fm])]), "Ratios");
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([["Risk indicator", "Question for borrower"], ...flags.map(x => [x.flag, x.question]), [], [DISCLAIMER]]), "Risks");
    X.writeFile(wb, "JoRoy-FA-analysis.xlsx");
  }
  async function pdfOut() {
    const { jsPDF } = await import("jspdf"), doc = new jsPDF(); let y = 15;
    const line = (t: string, b = false) => { doc.setFont("helvetica", b ? "bold" : "normal"); doc.splitTextToSize(t, 180).forEach((s: string) => { if (y > 280) { doc.addPage(); y = 15; } doc.text(s, 15, y); y += 6; }); };
    line("JoRoy-FA Balance Sheet Analysis", true); line(`File: ${name || "manual entry"}`); line(summary); y += 3;
    line("Figures (current / previous)", true); FIELDS.forEach(f => line(`${f.label}: ${n(e[f.key]?.cur)} / ${n(e[f.key]?.prev)}  [${e[f.key]?.ref ?? "missing"}]`)); y += 3;
    line("Ratios (calculated)", true); RATIO_ROWS.forEach(([k, l]) => line(`${l}: ${n(mc[k])} / ${n(mp[k])}`)); y += 3;
    line("Risk indicators and questions for the borrower", true); flags.forEach(x => { line(`- ${x.flag}`); line(`  Q: ${x.question}`); }); y += 3;
    line(DISCLAIMER); doc.save("JoRoy-FA-analysis.pdf");
  }
  return (
    <>
      <h1 className="text-2xl font-extrabold mb-2">Balance Sheet Analyzer</h1>
      <p className="text-sm opacity-70 mb-4">{DISCLAIMER} Files are processed in memory and not stored or used for model training. Never treat a blank as zero.</p>
      <div className="card p-4 mb-4 flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 bg-navy text-white px-4 py-2 cursor-pointer"><Upload size={16} /> Upload PDF, Excel or CSV
          <input type="file" accept=".pdf,.xlsx,.csv" className="sr-only" onChange={ev => onFile(ev.target.files?.[0])} /></label>
        {name && <button className="inline-flex items-center gap-1 text-sm border px-3 py-2" onClick={() => { setE({}); setName(""); setMsg("Uploaded data deleted from this session."); }}><Trash2 size={14} /> Delete uploaded data</button>}
        <button className="text-sm border px-3 py-2" onClick={xlsxOut}>Export Excel</button><button className="text-sm border px-3 py-2" onClick={pdfOut}>Export PDF</button>
        <span role="status" className="text-sm">{msg}</span>
      </div>
      <section className="card p-4 mb-4 overflow-x-auto"><h2 className="font-bold mb-2">Extracted figures (edit to correct)</h2>
        <table className="w-full text-sm"><thead><tr className="text-left border-b"><th className="p-1">Item</th><th>Current year</th><th>Previous year</th><th>Source</th><th>Status</th></tr></thead>
          <tbody>{FIELDS.map(f => { const x = e[f.key]; return (
            <tr key={f.key} className="border-b"><td className="p-1">{f.label}</td>
              {(["cur", "prev"] as const).map(p => <td key={p}><input aria-label={`${f.label} ${p}`} type="number" className="w-28 border p-1 bg-transparent" value={x?.[p] ?? ""} onChange={ev => edit(f.key, p, ev.target.value)} /></td>)}
              <td className="text-xs">{x?.ref ?? "–"}</td>
              <td className="text-xs">{!x ? "Missing" : x.origin === "manual" ? "Manual" : x.lowConf ? "Extracted from PDF: verify" : "Extracted"}</td></tr>); })}</tbody></table>
        <p className="text-xs opacity-70 mt-2">EBIT = PBT + Interest and EBITDA = EBIT + Depreciation are calculated, not reported. PDF extraction is text-based and approximate; scanned PDFs (OCR) are not supported.</p>
      </section>
      <section className="card p-4 mb-4 overflow-x-auto"><h2 className="font-bold mb-2">Ratio analysis (calculated)</h2>
        <table className="w-full text-sm"><thead><tr className="text-left border-b"><th className="p-1">Ratio</th><th>Current</th><th>Previous</th><th>Formula</th></tr></thead>
          <tbody><tr className="border-b"><td className="p-1">EBITDA / EBIT</td><td>{n(mc.ebitda)} / {n(mc.ebit)}</td><td>{n(mp.ebitda)} / {n(mp.ebit)}</td><td className="text-xs">Derived as above</td></tr>
            {RATIO_ROWS.map(([k, l, fm]) => <tr key={k} className="border-b"><td className="p-1">{l}</td><td>{n(mc[k])}</td><td>{n(mp[k])}</td><td className="text-xs">{fm}</td></tr>)}</tbody></table></section>
      <section className="card p-4"><h2 className="font-bold mb-2">Report: risk indicators and questions for the borrower</h2>
        <p className="text-sm mb-2">{summary}</p>
        {flags.length === 0 ? <p className="text-sm opacity-70">Nothing flagged yet. Rules need both years for trend checks.</p> :
          <ul className="text-sm space-y-2">{flags.map(x => <li key={x.flag}><strong>{x.flag}</strong><br />Ask: {x.question}</li>)}</ul>}
      </section>
    </>
  );
}
