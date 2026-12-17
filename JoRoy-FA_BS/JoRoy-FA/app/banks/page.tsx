import DemoBanner from "@/components/DemoBanner";
import { PSBS } from "@/lib/data";
import { cdRatio, totalBusiness } from "@/lib/calc";
export default function Banks() {
  const rows = [...PSBS].sort((a, b) => totalBusiness(b.deposits, b.advances) - totalBusiness(a.deposits, a.advances));
  return (
    <>
      <h1 className="text-2xl font-extrabold mb-4">Public Sector Banks</h1>
      <DemoBanner />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">PSBs ranked by total business (demo data). Calculated columns are marked (calc).</caption>
          <thead><tr className="text-left border-b">
            {["Bank", "Deposits", "Advances", "Total business (calc)", "CD ratio (calc)", "GNPA %"].map(h => <th key={h} className="p-2">{h}</th>)}
          </tr></thead>
          <tbody>{rows.map(b => (
            <tr key={b.name} className="border-b last:border-0">
              <td className="p-2">{b.name}</td><td className="p-2">{b.deposits}</td><td className="p-2">{b.advances}</td>
              <td className="p-2">{totalBusiness(b.deposits, b.advances).toFixed(1)}</td>
              <td className="p-2">{cdRatio(b.advances, b.deposits).toFixed(1)}%</td><td className="p-2">{b.gnpa}</td>
            </tr>))}</tbody>
        </table>
      </div>
    </>
  );
}
