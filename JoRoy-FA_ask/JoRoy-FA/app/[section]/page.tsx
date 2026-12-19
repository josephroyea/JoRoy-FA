import IntelligenceModule from "@/components/IntelligenceModule";
import { notFound } from "next/navigation";

const titles: Record<string, string> = {
  performance: "Banking Business Performance",
  "lending-rates": "Lending Rates",
  rbi: "RBI & Monetary Policy",
  forex: "Forex Intelligence",
  news: "Financial News"
};

export function generateStaticParams() {
  return Object.keys(titles).map(section => ({ section }));
}

export default function Section({ params }: { params: { section: string } }) {
  const title = titles[params.section];
  if (!title) notFound();
  return <IntelligenceModule section={params.section} title={title} />;
}
