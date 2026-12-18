"use client";
import { useState } from "react";
import { Copy, Send } from "lucide-react";
type Src = { id: number; title: string; url: string; domain: string; date?: string; primary: boolean };
type Msg = { role: "user" | "assistant"; content: string; sources?: Src[]; followUps?: string[]; note?: string; at?: string };
const SUGGEST = ["What is the current RBI repo rate?", "Explain the difference between GNPA and NNPA.", "What is the significance of DSCR in credit appraisal?", "Explain the impact of an increase in CRR.", "What are the latest developments in Indian banking?"];
export default function Assistant() {
  const [msgs, setMsgs] = useState<Msg[]>([]); const [q, setQ] = useState(""); const [busy, setBusy] = useState(false);
  async function ask(text: string) {
    if (!text.trim() || busy) return; const next: Msg[] = [...msgs, { role: "user", content: text }]; setMsgs(next); setQ(""); setBusy(true);
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text, history: msgs.map(m => ({ role: m.role, content: m.content })) }) });
      const j = await r.json();
      if (!r.ok) setMsgs([...next, { role: "assistant", content: j.error ?? "Something went wrong." }]);
      else setMsgs([...next, { role: "assistant", content: j.answer, sources: j.sources, followUps: j.followUps, at: j.retrievedAt,
        note: j.liveNeeded && j.status !== "retrieved" ? (j.status === "not_configured" ? "Live search is not configured, so current figures could not be verified. Check the official source." : "Live information could not be retrieved, so current figures are not verified. Check the official source.") : undefined }]);
    } catch { setMsgs([...next, { role: "assistant", content: "Network error. Please try again." }]); }
    setBusy(false);
  }
  return (
    <>
      <h1 className="text-2xl font-extrabold mb-1">Ask JoRoy AI</h1>
      <p className="text-sm opacity-70 mb-4">Answers about current facts cite sources with dates. If live data can&apos;t be retrieved, it says so. Informational only; not investment, legal or credit advice.</p>
      <div className="card p-4 mb-3 min-h-[40vh] space-y-4" aria-live="polite">
        {msgs.length === 0 && <div><p className="text-sm mb-2">Try a question:</p><div className="flex flex-wrap gap-2">{SUGGEST.map(s => <button key={s} className="border px-2 py-1 text-sm" onClick={() => ask(s)}>{s}</button>)}</div></div>}
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : ""}>
            <div className={`inline-block max-w-[85%] text-left p-3 text-sm ${m.role === "user" ? "bg-royal text-white" : "border"}`}>
              <p className="whitespace-pre-wrap">{m.content}</p>
              {m.note && <p className="mt-2 text-xs border border-gold bg-gold/10 p-1">{m.note}</p>}
              {m.sources && m.sources.length > 0 && <ol className="mt-2 text-xs space-y-1">{m.sources.map(s => <li key={s.id}>[{s.id}] <a className="underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> · {s.domain}{s.primary ? " (primary source)" : ""} · {s.date ?? "date unknown"}</li>)}</ol>}
              {m.at && <p className="mt-1 text-xs opacity-60">Retrieved {new Date(m.at).toLocaleString()}</p>}
              {m.role === "assistant" && <button className="mt-2 text-xs inline-flex items-center gap-1 opacity-70" onClick={() => navigator.clipboard.writeText(m.content)}><Copy size={12} /> Copy answer</button>}
            </div>
            {m.followUps && m.followUps.length > 0 && i === msgs.length - 1 && <div className="flex flex-wrap gap-2 mt-2">{m.followUps.map(f => <button key={f} className="border px-2 py-1 text-xs" onClick={() => ask(f)}>{f}</button>)}</div>}
          </div>))}
        {busy && <p className="text-sm opacity-70">Working on it…</p>}
      </div>
      <div className="flex gap-2"><input aria-label="Your question" maxLength={1000} className="flex-1 border p-2 bg-transparent" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === "Enter" && ask(q)} placeholder="Ask about banking, rates or credit appraisal" />
        <button className="bg-navy text-white px-4 inline-flex items-center gap-1" onClick={() => ask(q)} disabled={busy}><Send size={16} /> Ask</button></div>
    </>
  );
}
