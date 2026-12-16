import BusinessChart from "@/components/BusinessChart";
import DataStatus from "@/components/DataStatus";
import { getBankData } from "@/lib/store";
export const dynamic = "force-dynamic";
const lc = (x: number) => (x / 1e5).toFixed(2);
export default async function Dashboard() {
  const r = await getBankData();
  // Aggregate only banks that share the most common reporting period; never mix periods.
  const withTotals = r.banks.filter(b => b.total !== undefined);
  const counts = new Map<string, number>(); withTotals.forEach(b => counts.set(b.periodEnd ?? "demo", (counts.get(b.periodEnd ?? "demo") ?? 0) + 1));
  const top = [...counts.entries()].sort((a, z) => z[1] - a[1] || z[0].localeCompare(a[0]))[0]?.[0];
  const set = withTotals.filter(b => (b.periodEnd ?? "demo") === top);
  const dep = set.reduce((s, b) => s + b.deposits!, 0), adv = set.reduce((s, b) => s + b.advances!, 0);
  const label = r.mode === "live" ? `${set[0]?.period ?? ""} (to ${top}), ${set.length} of ${r.banks.length} banks` : "demo";
  const kpis: [string, string][] = set.length ? [["Total business (Deposits + Advances)", `₹${lc(dep + adv)} L Cr`], ["Aggregate deposits", `₹${lc(dep)} L Cr`], ["Aggregate advances", `₹${lc(adv)} L Cr`], ["Credit-deposit ratio (calculated)", `${((adv / dep) * 100).toFixed(1)}%`]]
    : [["Total business", "–"], ["Aggregate deposits", "–"], ["Aggregate advances", "–"], ["Credit-deposit ratio", "–"]];
  return (
    <>
      <h1 className="text-2xl font-extrabold mb-1">Executive Dashboard</h1>
      <p className="text-sm opacity-70 mb-4">Banking Intelligence. Financial Clarity.</p>
      <DataStatus r={r} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {kpis.map(([l, v]) => (<div key={l} className="card p-4"><div className="text-xs opacity-70">{l}</div><div className="text-2xl font-bold mt-1">{v}</div><div className="text-xs mt-2 opacity-60">Period: {set.length ? label : "n/a"}</div></div>))}
      </div>
      {set.length > 0 && <BusinessChart data={set.map(b => ({ short: b.short, deposits: +lc(b.deposits!), advances: +lc(b.advances!) }))} />}
    </>
  );
}
