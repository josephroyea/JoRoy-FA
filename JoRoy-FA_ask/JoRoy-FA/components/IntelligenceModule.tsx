"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { RefreshCw, Search, ExternalLink } from "lucide-react";

type Source = { title: string; url: string };
type Result = { answer: string; sources: Source[]; retrievedAt: string; model: string; title: string; error?: string };

export default function IntelligenceModule({ section, title }: { section: string; title: string }) {
  const [result, setResult] = useState<Result | null>(null);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const load = useCallback(async (extra = "") => {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/intelligence", {
        method: "POST", headers: { "Content-Type": "application/json" },
        cache: "no-store", body: JSON.stringify({ section, question: extra })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load live research.");
      setResult(data);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load live research."); }
    finally { setBusy(false); }
  }, [section]);

  useEffect(() => { void load(); }, [load]);

  function submit(e: FormEvent) { e.preventDefault(); void load(question); }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div><h1 className="text-2xl font-extrabold mb-1">{title}</h1>
          <p className="text-sm opacity-70">AI-powered live web research · Sources linked below · Not a tick-by-tick market feed</p></div>
        <button onClick={() => load(question)} disabled={busy} className="border px-3 py-2 text-sm inline-flex items-center gap-2 disabled:opacity-50">
          <RefreshCw size={15} className={busy ? "animate-spin" : ""} /> Refresh research
        </button>
      </div>
      <form onSubmit={submit} className="card p-3 mb-4 flex flex-col sm:flex-row gap-2">
        <input value={question} onChange={e => setQuestion(e.target.value)} maxLength={500}
          placeholder="Add a focus, e.g. compare SBI and PNB home loan rates"
          className="min-w-0 flex-1 bg-transparent border p-2 text-sm" />
        <button disabled={busy} className="bg-navy text-white px-4 py-2 text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50"><Search size={15} /> Research</button>
      </form>
      {busy && <div className="card p-6 mb-4 text-sm"><span className="inline-flex items-center gap-2"><RefreshCw size={16} className="animate-spin" /> Searching current sources and preparing analysis…</span></div>}
      {error && <div role="alert" className="card p-4 mb-4 border border-red-500/50 text-sm"><strong>Live research unavailable.</strong><p className="mt-1">{error}</p><p className="mt-2 opacity-70">Check that OPENAI_API_KEY is configured in Vercel and that the selected API model has Responses API web-search access.</p><button onClick={() => load(question)} className="underline mt-2">Try again</button></div>}
      {result && !busy && <>
        <div className="card p-5 mb-4">
          <div className="flex flex-wrap justify-between gap-2 text-xs opacity-60 mb-3">
            <span><strong className="text-emerald-600">Live web research</strong> · Model: {result.model}</span>
            <span>Retrieved: {new Date(result.retrievedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
          </div>
          <article className="prose prose-sm max-w-none dark:prose-invert whitespace-pre-wrap">{result.answer}</article>
        </div>
        <div className="card p-4 mb-4">
          <h2 className="font-bold mb-2">Research sources ({result.sources?.length || 0})</h2>
          {result.sources?.length ? <ol className="space-y-2 text-sm">{result.sources.map((s, i) => <li key={s.url} className="flex gap-2"><span className="opacity-60">{i + 1}.</span><a className="underline break-all" href={s.url} target="_blank" rel="noopener noreferrer">{s.title} <ExternalLink size={12} className="inline" /></a></li>)}</ol> : <p className="text-sm opacity-70">No source links were returned. Treat the answer as unverified.</p>}
        </div>
        <p className="text-xs opacity-60">Important: Search results can be delayed or incomplete. Verify material banking decisions against the linked official publication. This platform is informational and does not provide investment, legal or credit approval advice.</p>
      </>}
      {!result && !busy && !error && <div className="card p-5 text-sm">No research loaded yet.</div>}
    </>
  );
}
