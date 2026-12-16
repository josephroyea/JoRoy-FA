import DataStatus from "@/components/DataStatus";
import { getBankData } from "@/lib/store";
export const dynamic = "force-dynamic";
const cr = (x?: number) => (x === undefined ? "–" : x.toLocaleString("en-IN", { maximumFractionDigits: 0 }));
export default async function Banks() {
  const r = await getBankData();
  const rows = [...r.banks].sort((a, b) => (b.total ?? -1) - (a.total ?? -1));
  const missing = r.banks.filter(b => b.total === undefined).length;
  return (
    <>
      <h1 className="text-2xl font-extrabold mb-4">Public Sector Banks</h1>
      <DataStatus r={r} />
      {r.mode !== "error" && missing > 0 && r.mode !== "demo" && <p className="text-sm mb-2">Missing or incomplete data for {missing} of {r.banks.length} banks. Blank cells are never filled in.</p>}
      <div className="card overflow-x-auto"><table className="w-full text-sm">
        <caption className="sr-only">PSBs ranked by total business. Amounts in ₹ crore. Calculated columns are marked (calc).</caption>
        <thead><tr className="text-left border-b">{["Bank", "Period", "Deposits (₹ cr)", "Advances (₹ cr)", "Total business (calc)", "GNPA %", "Source / status"].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
        <tbody>{rows.map(b => (
          <tr key={b.name} className="border-b last:border-0 align-top"><td className="p-2">{b.name}</td><td className="p-2">{b.period ?? "–"}</td><td className="p-2">{cr(b.deposits)}</td><td className="p-2">{cr(b.advances)}</td>
            <td className="p-2">{cr(b.total)}{b.note && <div className="text-xs text-neg">{b.note}</div>}</td><td className="p-2">{b.gnpa ?? "–"}</td>
            <td className="p-2 text-xs">{b.sources.map(s => <div key={s.url}><a className="underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a></div>)}
              {b.stale && <div className="text-neg">Stale: older than 120 days</div>}{b.discrepancy && <div className="text-neg">{b.discrepancy}</div>}{r.mode === "demo" && "Demo"}</td></tr>))}</tbody></table></div>
    </>
  );
}
