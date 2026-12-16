import { PSBS } from "./data";
export const METRICS: Record<string, { unit: string; min: number; max: number }> = {
  deposits: { unit: "INR crore", min: 0, max: 1e8 }, advances: { unit: "INR crore", min: 0, max: 1e8 },
  gnpa_pct: { unit: "%", min: 0, max: 100 }, nnpa_pct: { unit: "%", min: 0, max: 100 }, casa_pct: { unit: "%", min: 0, max: 100 },
  pcr_pct: { unit: "%", min: 0, max: 100 }, car_pct: { unit: "%", min: 0, max: 100 },
  roa_pct: { unit: "%", min: -20, max: 20 }, roe_pct: { unit: "%", min: -100, max: 100 }, nim_pct: { unit: "%", min: -20, max: 20 }, cost_income_pct: { unit: "%", min: 0, max: 200 },
};
export type DataPoint = { bank: string; metric: string; value: number; unit: string; period: string; period_end: string; publication_date?: string | null;
  source_name: string; source_url: string; status: "verified" | "unverified"; retrieved_at?: string };
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = []; let cur: string[] = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true; else if (c === ",") { cur.push(f); f = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; cur.push(f); f = ""; if (cur.some(x => x.trim())) rows.push(cur); cur = []; }
    else f += c; }
  cur.push(f); if (cur.some(x => x.trim())) rows.push(cur);
  const [head, ...body] = rows; if (!head) return [];
  const h = head.map(x => x.trim().toLowerCase());
  return body.map(r => Object.fromEntries(h.map((k, i) => [k, (r[i] ?? "").trim()])));
}
export const canonicalBank = (s: string) => PSBS.find(b => [b.name, b.short].some(x => x.toLowerCase() === s.trim().toLowerCase()))?.name;
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
/** Validate rows. Rejects (never guesses): unknown bank/metric, non-numeric or out-of-range values, bad dates/URLs, in-batch conflicts. */
export function validate(raw: Record<string, string>[]) {
  const valid: DataPoint[] = []; const errors: { row: number; error: string }[] = []; const seen = new Map<string, number>();
  raw.forEach((r, i) => {
    const row = i + 2, bad = (e: string) => errors.push({ row, error: e });
    const bank = canonicalBank(r.bank ?? ""); if (!bank) return bad(`Unknown bank "${r.bank}"`);
    const m = METRICS[r.metric]; if (!m) return bad(`Unknown metric "${r.metric}"`);
    const value = r.value === "" ? NaN : Number(r.value.replace(/,/g, "")); if (!Number.isFinite(value)) return bad("Value is missing or not a number");
    if (value < m.min || value > m.max) return bad(`Value ${value} outside plausible range for ${r.metric}`);
    if (!r.period) return bad("Missing period label"); if (!isDate(r.period_end)) return bad("period_end must be YYYY-MM-DD");
    if (r.publication_date && !isDate(r.publication_date)) return bad("publication_date must be YYYY-MM-DD");
    if (!r.source_name) return bad("Missing source_name");
    try { if (!/^https?:$/.test(new URL(r.source_url).protocol)) throw 0; } catch { return bad("source_url must be a valid http(s) URL"); }
    const key = [bank, r.metric, r.period_end, r.source_url].join("|"), prev = seen.get(key);
    if (prev !== undefined) { if (valid[prev].value === value) return bad("Duplicate of an earlier row (skipped)"); return bad("Conflicts with an earlier row for the same bank, metric, period and source"); }
    seen.set(key, valid.length);
    valid.push({ bank, metric: r.metric, value, unit: m.unit, period: r.period, period_end: r.period_end, publication_date: r.publication_date || null, source_name: r.source_name, source_url: r.source_url, status: r.status === "verified" ? "verified" : "unverified" });
  });
  return { valid, errors };
}
export type BankView = { name: string; short: string; deposits?: number; advances?: number; gnpa?: number; periodEnd?: string; period?: string; total?: number;
  note?: string; stale: boolean; discrepancy?: string; sources: { name: string; url: string }[]; retrievedAt?: string };
export const STALE_DAYS = 120;
/** Pick one value per bank/metric: latest period_end, verified before unverified. Flags source disagreement and mismatched periods. */
export function buildView(points: DataPoint[], now = Date.now()): BankView[] {
  return PSBS.map(b => {
    const mine = points.filter(p => p.bank === b.name);
    const pick = (metric: string) => {
      const c = mine.filter(p => p.metric === metric).sort((a, z) => z.period_end.localeCompare(a.period_end) || Number(z.status === "verified") - Number(a.status === "verified"));
      if (!c.length) return undefined; const same = c.filter(p => p.period_end === c[0].period_end);
      return { p: same.sort((a, z) => Number(z.status === "verified") - Number(a.status === "verified"))[0], conflict: new Set(same.map(x => x.value)).size > 1 ? same : undefined };
    };
    const dep = pick("deposits"), adv = pick("advances"), g = pick("gnpa_pct"), all = [dep, adv, g].filter(Boolean) as NonNullable<ReturnType<typeof pick>>[];
    const periodsMatch = dep && adv && dep.p.period_end === adv.p.period_end;
    const lastRetrieved = all.map(x => x.p.retrieved_at ?? "").sort().pop();
    const disc = all.find(x => x.conflict);
    return { name: b.name, short: b.short, deposits: dep?.p.value, advances: adv?.p.value, gnpa: g?.p.value, periodEnd: dep?.p.period_end, period: dep?.p.period,
      total: periodsMatch ? dep!.p.value + adv!.p.value : undefined,
      note: dep && adv && !periodsMatch ? "Deposits and advances are for different periods; total business not calculated." : undefined,
      stale: all.some(x => x.p.retrieved_at && now - Date.parse(x.p.retrieved_at) > STALE_DAYS * 864e5),
      discrepancy: disc ? `Sources disagree: ${disc.conflict!.map(c => `${c.value} (${c.source_name})`).join(" vs ")}` : undefined,
      sources: [...new Map(all.map(x => [x.p.source_url, { name: x.p.source_name, url: x.p.source_url }])).values()], retrievedAt: lastRetrieved };
  });
}
