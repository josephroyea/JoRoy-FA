import { NextResponse } from "next/server";
import { clean, fence, needsLive, parse, rateLimited, systemPrompt } from "@/lib/ai";
import { getProvider, rank, Source } from "@/lib/search";
export const runtime = "nodejs";
type Msg = { role: "user" | "assistant"; content: string };
export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (rateLimited(ip)) return NextResponse.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  let body: { message?: unknown; history?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message || message.length > 1000) return NextResponse.json({ error: "Question must be 1–1000 characters." }, { status: 400 });
  const history: Msg[] = (Array.isArray(body.history) ? body.history : []).slice(-6).filter((m: Msg) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string").map((m: Msg) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "OPENAI_API_KEY is not configured on the server." }, { status: 503 });

  const live = needsLive(message); let sources: Source[] = []; let status: "retrieved" | "not_needed" | "not_configured" | "failed" = "not_needed";
  const provider = getProvider();
  if (live) {
    if (!provider) status = "not_configured";
    else try { sources = rank(await provider.search(message)); status = sources.length ? "retrieved" : "failed"; } catch { status = "failed"; }
  }
  const retrievedAt = new Date().toISOString();
  try {
    const r = await fetch(`${process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1"}/chat/completions`, {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` }, signal: AbortSignal.timeout(30000),
      body: JSON.stringify({ model: process.env.OPENAI_MODEL ?? "gpt-4o-mini", temperature: 0.2, response_format: { type: "json_object" },
        messages: [{ role: "system", content: systemPrompt(retrievedAt.slice(0, 10), sources.length ? "retrieved" : "none") }, ...history,
          { role: "user", content: `${sources.length ? fence(sources) + "\n\n" : ""}Question: ${clean(message, 1000)}` }] }) });
    if (!r.ok) return NextResponse.json({ error: `AI service error (${r.status}).` }, { status: 502 });
    const out = parse((await r.json()).choices?.[0]?.message?.content ?? "", sources.length);
    return NextResponse.json({ ...out, sources: sources.filter(s => out.citations.includes(s.id)), liveNeeded: live, status, retrievedAt, provider: provider?.name ?? null });
  } catch { return NextResponse.json({ error: "Could not get a valid answer. Please try again." }, { status: 502 }); }
}
