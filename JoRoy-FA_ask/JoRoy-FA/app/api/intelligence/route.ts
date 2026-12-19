import { NextResponse } from "next/server";
import { runLiveResearch } from "@/lib/openai-research";
import { clean, rateLimited } from "@/lib/ai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODULES: Record<string, { title: string; question: string; domains: string[] }> = {
  performance: {
    title: "Banking Business Performance",
    question: "Research the latest reported business performance of Indian public sector banks. Compare deposits, advances, total business, year-on-year growth, credit-deposit ratio and asset quality where published. Use the latest available quarterly or annual results, state each reporting period, and present a compact bank-wise comparison. Never combine figures from different reporting dates without labelling them.",
    domains: ["rbi.org.in","sbi.co.in","pnbindia.in","bankofbaroda.in","canarabank.com","unionbankofindia.co.in","bankofindia.co.in","indianbank.in","centralbankofindia.co.in","iob.in","ucobank.com","bankofmaharashtra.in","punjabandsindbank.co.in","bseindia.com","nseindia.com"]
  },
  "lending-rates": {
    title: "Lending Rates",
    question: "Research current published lending rates for Indian banks. Focus on home loans, personal loans, vehicle loans, education loans, agriculture and MSME lending. Compare rates only where the bank's official page publishes them; explain benchmark, spread, borrower/profile conditions, effective date and fees where available. Do not imply a single rate applies to every borrower.",
    domains: ["rbi.org.in","sbi.co.in","pnbindia.in","bankofbaroda.in","canarabank.com","unionbankofindia.co.in","bankofindia.co.in","indianbank.in","centralbankofindia.co.in","iob.in","ucobank.com","bankofmaharashtra.in","punjabandsindbank.co.in"]
  },
  rbi: {
    title: "RBI & Monetary Policy",
    question: "Provide the latest verified Indian monetary policy and banking regulatory snapshot: policy repo rate, standing deposit facility, marginal standing facility, bank rate, CRR, SLR, policy stance, latest MPC decision and important RBI circulars. State effective dates and distinguish current settings from historical changes. Prioritise RBI publications.",
    domains: ["rbi.org.in","fbil.org.in","finmin.gov.in"]
  },
  forex: {
    title: "Forex Intelligence",
    question: "Research the latest available USD/INR, EUR/INR, GBP/INR and JPY/INR exchange-rate information relevant to India. Clearly identify whether values are RBI/FBIL reference rates, interbank indications, or retail bank card/remittance rates. State timestamp/date, quote convention and source. Do not call a delayed/reference rate a real-time tradable quote.",
    domains: ["rbi.org.in","fbil.org.in","msei.in","nseindia.com","bseindia.com"]
  },
  news: {
    title: "Financial News",
    question: "Summarise the most important recent Indian banking, financial services, RBI, public sector bank, credit, markets and macroeconomic news. Include publication dates, concise factual summaries, why each item matters to bankers/financial analysts, and direct source links. Prioritise the last 7 days; clearly label older items if relevant.",
    domains: ["rbi.org.in","pib.gov.in","finmin.gov.in","business-standard.com","livemint.com","thehindubusinessline.com","economictimes.indiatimes.com","moneycontrol.com","reuters.com"]
  }
};

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  if (rateLimited(ip, 8, 60_000)) return NextResponse.json({ error: "Too many requests. Please wait a minute." }, { status: 429 });
  let body: { section?: unknown; question?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const section = typeof body.section === "string" ? body.section : "";
  const module = MODULES[section];
  if (!module) return NextResponse.json({ error: "Unknown intelligence module." }, { status: 400 });
  const question = typeof body.question === "string" ? clean(body.question, 500) : "";
  const query = [module.question, question ? `Additional focus from user: ${question}` : "", "Use the current date at the time of research. Include a clear 'as of' date. Provide a concise executive summary followed by useful detail and a comparison table when the data supports one. Cite sources in the response and do not fabricate missing data."].filter(Boolean).join("\n\n");
  try {
    const result = await runLiveResearch({ query, allowedDomains: module.domains });
    return NextResponse.json({ ...result, title: module.title, section, mode: "live_web_research" }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Research request failed.";
    const status = message.includes("OPENAI_API_KEY") ? 503 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
