import { PSBS } from "./data";
import { buildView, BankView } from "./datapoints";
import { configured, selectPoints } from "./supabase";
export type Result = { mode: "live" | "demo" | "empty" | "error"; banks: BankView[]; error?: string };
/** Live data from Supabase when configured and populated; otherwise clearly-labelled demo data. Never mixes the two. */
export async function getBankData(): Promise<Result> {
  if (configured()) {
    try { const pts = await selectPoints(); if (pts.length) return { mode: "live", banks: buildView(pts) }; return { mode: "empty", banks: buildView([]) }; }
    catch (e) { return { mode: "error", banks: buildView([]), error: (e as Error).message }; }
  }
  return { mode: "demo", banks: PSBS.map(b => ({ name: b.name, short: b.short, deposits: b.deposits * 1e5, advances: b.advances * 1e5, gnpa: b.gnpa, total: (b.deposits + b.advances) * 1e5, stale: false, sources: [] })) };
}
