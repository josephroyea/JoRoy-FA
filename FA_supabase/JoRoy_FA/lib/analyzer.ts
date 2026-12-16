/** Extraction, ratio and risk logic for the Balance Sheet Analyzer. Pure functions. */
export type Row = { label: string; nums: number[]; ref: string; lowConf?: boolean };
export type Entry = { cur?: number; prev?: number; ref: string; origin: "extracted" | "manual"; lowConf?: boolean };
export type Entries = Record<string, Entry>;
export const FIELDS: { key: string; label: string; re: RegExp }[] = [
  { key: "totalAssets", label: "Total assets", re: /^total assets/i },
  { key: "fixedAssets", label: "Fixed assets", re: /(fixed assets|property,? plant)/i },
  { key: "currentAssets", label: "Current assets", re: /^total current assets/i },
  { key: "currentLiabilities", label: "Current liabilities", re: /^total current liabilities/i },
  { key: "ltLiabilities", label: "Long-term liabilities", re: /^total (non[- ]?current|long[- ]?term) liabilities/i },
  { key: "netWorth", label: "Net worth", re: /(net worth|shareholders'? (funds|equity)|total equity)/i },
  { key: "borrowings", label: "Total borrowings", re: /^(total )?borrowings/i },
  { key: "revenue", label: "Revenue", re: /(revenue from operations|total revenue|net sales|turnover)/i },
  { key: "pbt", label: "Profit before tax", re: /profit before tax/i },
  { key: "pat", label: "Profit after tax", re: /(profit after tax|profit for the (year|period)|net profit)/i },
  { key: "depreciation", label: "Depreciation", re: /depreciation/i },
  { key: "interest", label: "Interest expense", re: /(finance costs?|interest expenses?)/i },
  { key: "cfo", label: "Cash flow from operations", re: /(net cash (flows? )?(from|generated from) operating|cash flows? from operating)/i },
  { key: "inventory", label: "Inventory", re: /^inventor/i },
  { key: "receivables", label: "Trade receivables", re: /(trade receivables|sundry debtors|^debtors)/i },
];
export function parseNum(s: string): number | undefined {
  const t = s.trim(); if (!/\d/.test(t)) return undefined;
  const neg = /^\(.*\)$/.test(t) || t.startsWith("-");
  const n = parseFloat(t.replace(/[(),\s-]/g, "")); return Number.isNaN(n) ? undefined : neg ? -n : n;
}
/** Turn PDF text lines into rows. PDF values are always flagged low-confidence. */
export function rowsFromLines(lines: string[]): Row[] {
  const out: Row[] = [];
  lines.forEach((ln, i) => {
    const m = ln.match(/^([A-Za-z][^\d(]{2,}?)\s*((?:\(?-?\d[\d,]*\.?\d*\)?\s*)+)$/); if (!m) return;
    const nums = m[2].trim().split(/\s+/).map(parseNum).filter((x): x is number => x !== undefined);
    out.push({ label: m[1].trim(), nums: nums.length > 2 ? nums.slice(-2) : nums, ref: `PDF text line ${i + 1}`, lowConf: true });
  });
  return out;
}
export function extract(rows: Row[]): Entries {
  const e: Entries = {};
  for (const r of rows) {
    if (!r.nums.length) continue;
    const f = FIELDS.find(x => !e[x.key] && x.re.test(r.label));
    if (f) e[f.key] = { cur: r.nums[0], prev: r.nums[1], ref: r.ref, origin: "extracted", lowConf: r.lowConf };
  }
  return e;
}
export type Metrics = Record<string, number | undefined>;
const d = (a?: number, b?: number) => (a === undefined || b === undefined || b === 0 ? undefined : a / b);
const add = (a?: number, b?: number) => (a === undefined || b === undefined ? undefined : a + b);
export function metrics(e: Entries, p: "cur" | "prev"): Metrics {
  const g = (k: string) => e[k]?.[p];
  const ebit = add(g("pbt"), g("interest")), ebitda = add(ebit, g("depreciation"));
  const pct = (x?: number) => (x === undefined ? undefined : x * 100);
  const ta = g("totalAssets"), nw = g("netWorth");
  return { ebit, ebitda, currentRatio: d(g("currentAssets"), g("currentLiabilities")), debtEquity: d(g("borrowings"), nw),
    tolTnw: ta !== undefined && nw !== undefined ? d(ta - nw, nw) : undefined, icr: d(ebit, g("interest")),
    netMargin: pct(d(g("pat"), g("revenue"))), roa: pct(d(g("pat"), ta)), roe: pct(d(g("pat"), nw)),
    debtorTurnover: d(g("revenue"), g("receivables")), assetTurnover: d(g("revenue"), ta) };
}
export const RATIO_ROWS: [string, string, string][] = [
  ["currentRatio", "Current ratio (x)", "Current assets / Current liabilities"], ["debtEquity", "Debt equity (x)", "Borrowings / Net worth"],
  ["tolTnw", "TOL/TNW (x)", "(Total assets − Net worth) / Net worth; net worth not adjusted for intangibles"],
  ["icr", "Interest coverage (x)", "EBIT / Interest"], ["netMargin", "Net profit margin (%)", "PAT / Revenue"],
  ["roa", "ROA (%)", "PAT / Total assets (closing)"], ["roe", "ROE (%)", "PAT / Net worth (closing)"],
  ["debtorTurnover", "Debtors turnover (x)", "Revenue / Trade receivables"], ["assetTurnover", "Asset turnover (x)", "Revenue / Total assets"],
];
const gr = (e: Entries, k: string) => { const c = e[k]?.cur, p = e[k]?.prev; return c === undefined || p === undefined || p === 0 ? undefined : ((c - p) / Math.abs(p)) * 100; };
export function riskFlags(e: Entries) {
  const m = metrics(e, "cur"), pm = metrics(e, "prev"), out: { flag: string; question: string }[] = [];
  const F = (flag: string, question: string) => out.push({ flag, question });
  const b = gr(e, "borrowings"); if (b !== undefined && b > 10) F(`Borrowings rose ${b.toFixed(1)}%.`, "What drove the increase in borrowings and how is it being serviced?");
  const pat = gr(e, "pat"); if (pat !== undefined && pat < 0) F(`Profit after tax fell ${Math.abs(pat).toFixed(1)}%.`, "What caused the decline in profitability and is it recurring?");
  if ((e.cfo?.cur ?? 0) < 0 && e.cfo?.cur !== undefined) F("Operating cash flow is negative.", "How is the operating cash shortfall being funded?");
  const rev = gr(e, "revenue"), rec = gr(e, "receivables"), inv = gr(e, "inventory");
  if (rev !== undefined && rec !== undefined && rec > rev + 10) F(`Receivables grew ${rec.toFixed(1)}% against revenue growth of ${rev.toFixed(1)}%.`, "Please provide a debtor ageing and details of recoveries.");
  if (rev !== undefined && inv !== undefined && inv > rev + 10) F(`Inventory grew ${inv.toFixed(1)}% against revenue growth of ${rev.toFixed(1)}%.`, "Please provide stock ageing and any slow-moving or obsolete stock.");
  if (m.currentRatio !== undefined && (m.currentRatio < 1 || (pm.currentRatio !== undefined && m.currentRatio < pm.currentRatio * 0.9))) F(`Current ratio is ${m.currentRatio.toFixed(2)}x${pm.currentRatio ? ` (previous ${pm.currentRatio.toFixed(2)}x)` : ""}.`, "How will short-term obligations be met?");
  if (m.debtEquity !== undefined && pm.debtEquity !== undefined && m.debtEquity > pm.debtEquity * 1.1) F(`Debt equity rose from ${pm.debtEquity.toFixed(2)}x to ${m.debtEquity.toFixed(2)}x.`, "What is the plan to restore leverage?");
  if (m.icr !== undefined && m.icr < 1.5) F(`Interest coverage is ${m.icr.toFixed(2)}x.`, "What cushion exists to service interest if earnings fall?");
  const { totalAssets: ta, netWorth: nw, ltLiabilities: lt, currentLiabilities: cl } = Object.fromEntries(Object.entries(e).map(([k, v]) => [k, v.cur]));
  if ([ta, nw, lt, cl].every(x => x !== undefined) && Math.abs(ta! - (nw! + lt! + cl!)) / Math.abs(ta!) > 0.02)
    F("Total assets do not equal net worth + long-term + current liabilities (over 2% difference). Possible extraction error or missing items.", "Please confirm the extracted balance sheet figures and any omitted liabilities.");
  return out;
}
