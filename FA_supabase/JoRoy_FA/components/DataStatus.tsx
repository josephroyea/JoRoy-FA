import type { Result } from "@/lib/store";
export default function DataStatus({ r }: { r: Result }) {
  if (r.mode === "live") return <p className="mb-4 text-xs opacity-70">Source: figures imported with the source links shown. Last retrieved: {r.banks.map(b => b.retrievedAt).filter(Boolean).sort().pop()?.slice(0, 10) ?? "n/a"}. Quarterly data is not real-time.</p>;
  const m = r.mode === "demo" ? "Demo data. Figures are illustrative placeholders, not reported values. Connect Supabase and import official figures to replace them."
    : r.mode === "empty" ? "Supabase is connected but has no data yet. Import official figures with /api/ingest; see README." : `Could not read the database (${r.error}). No figures are shown rather than substituting other data.`;
  return <div role="alert" className="mb-4 border border-gold bg-gold/10 px-3 py-2 text-sm"><strong>{r.mode === "demo" ? "Demo data." : r.mode === "empty" ? "No data yet." : "Data unavailable."}</strong> {m.replace(/^Demo data\. /, "")}</div>;
}
