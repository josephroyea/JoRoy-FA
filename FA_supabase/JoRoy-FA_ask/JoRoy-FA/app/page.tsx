import BusinessChart from "@/components/BusinessChart";
import DemoBanner from "@/components/DemoBanner";
import { PSBS } from "@/lib/data";
import { cdRatio, totalBusiness } from "@/lib/calc";
export default function Dashboard() {
  const dep = PSBS.reduce((s, b) => s + b.deposits, 0);
  const adv = PSBS.reduce((s, b) => s + b.advances, 0);
  const kpis = [
    ["Total business (Deposits + Advances)", `₹${totalBusiness(dep, adv).toFixed(1)} L Cr`],
    ["Aggregate deposits", `₹${dep.toFixed(1)} L Cr`],
    ["Aggregate advances", `₹${adv.toFixed(1)} L Cr`],
    ["Credit-deposit ratio (calculated)", `${cdRatio(adv, dep).toFixed(1)}%`],
  ];
  return (
    <>
      <h1 className="text-2xl font-extrabold mb-1">Executive Dashboard</h1>
      <p className="text-sm opacity-70 mb-4">Banking Intelligence. Financial Clarity.</p>
      <DemoBanner />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {kpis.map(([l, v]) => (
          <div key={l} className="card p-4">
            <div className="text-xs opacity-70">{l}</div>
            <div className="text-2xl font-bold mt-1">{v}</div>
            <div className="text-xs mt-2 opacity-60">Source: demo · Period: n/a</div>
          </div>
        ))}
      </div>
      <BusinessChart />
    </>
  );
}
