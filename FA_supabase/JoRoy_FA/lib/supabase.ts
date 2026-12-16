import type { DataPoint } from "./datapoints";
const url = () => process.env.SUPABASE_URL?.replace(/\/$/, ""), key = () => process.env.SUPABASE_SERVICE_ROLE_KEY;
export const configured = () => Boolean(url() && key());
const h = () => ({ apikey: key()!, Authorization: `Bearer ${key()!}`, "Content-Type": "application/json" });
export async function selectPoints(): Promise<DataPoint[]> {
  const r = await fetch(`${url()}/rest/v1/data_points?select=*&order=period_end.desc&limit=5000`, { headers: h(), cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`Supabase read failed (${r.status})`); return r.json();
}
export async function insertPoints(rows: DataPoint[]): Promise<number> {
  if (!rows.length) return 0;
  const r = await fetch(`${url()}/rest/v1/data_points?on_conflict=bank,metric,period_end,source_url`, { method: "POST", cache: "no-store",
    headers: { ...h(), Prefer: "resolution=ignore-duplicates,return=representation" }, body: JSON.stringify(rows.map(x => ({ ...x, retrieved_at: new Date().toISOString() }))), signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`Supabase write failed (${r.status})`); return (await r.json()).length;
}
export async function logRun(entry: Record<string, unknown>) {
  try { await fetch(`${url()}/rest/v1/ingestion_log`, { method: "POST", headers: h(), body: JSON.stringify(entry), cache: "no-store" }); } catch { /* logging must not break ingestion */ }
}
