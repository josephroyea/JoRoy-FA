import { notFound } from "next/navigation";
import { SECTIONS } from "@/lib/data";
export function generateStaticParams() {
  return SECTIONS.filter(([h]) => h !== "/" && h !== "/banks" && h !== "/ratio-academy" && h !== "/credit-lab" && h !== "/balance-sheet" && h !== "/assistant").map(([h]) => ({ section: h.slice(1) }));
}
export default function Section({ params }: { params: { section: string } }) {
  const s = SECTIONS.find(([h]) => h === `/${params.section}`);
  if (!s) notFound();
  return (
    <>
      <h1 className="text-2xl font-extrabold mb-4">{s[1]}</h1>
      <div className="card p-6 text-sm">
        This module is not built yet. It is planned for a later phase; no data is shown rather than placeholder figures.
      </div>
    </>
  );
}
