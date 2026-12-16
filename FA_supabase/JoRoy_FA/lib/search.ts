export type Source = { id: number; title: string; url: string; snippet: string; domain: string; date?: string; primary: boolean };
export interface SearchProvider { name: string; search(q: string): Promise<Omit<Source, "id" | "primary" | "domain">[]> }
const PRIMARY = [/(^|\.)gov\.in$/, /(^|\.)rbi\.org\.in$/, /(^|\.)fbil\.org\.in$/, /(^|\.)nseindia\.com$/, /(^|\.)bseindia\.com$/, /(^|\.)sbi\.co\.in$/,
  /(^|\.)pnbindia\.in$/, /(^|\.)bankofbaroda\.in$/, /(^|\.)canarabank\.com$/, /(^|\.)unionbankofindia\.co\.in$/, /(^|\.)bankofindia\.co\.in$/, /(^|\.)indianbank\.in$/,
  /(^|\.)centralbankofindia\.co\.in$/, /(^|\.)iob\.in$/, /(^|\.)ucobank\.com$/, /(^|\.)bankofmaharashtra\.in$/, /(^|\.)punjabandsindbank\.co\.in$/,
  /(^|\.)imf\.org$/, /(^|\.)worldbank\.org$/, /(^|\.)federalreserve\.gov$/];
export const isPrimary = (host: string) => PRIMARY.some(r => r.test(host));
/** Dedupe, keep only http(s), rank primary sources first, assign ids. */
export function rank(items: Omit<Source, "id" | "primary" | "domain">[]): Source[] {
  const seen = new Set<string>(); const out: Omit<Source, "id">[] = [];
  for (const it of items) {
    try { const u = new URL(it.url); if (!/^https?:$/.test(u.protocol) || seen.has(u.href)) continue; seen.add(u.href);
      out.push({ ...it, domain: u.hostname.replace(/^www\./, ""), primary: isPrimary(u.hostname) }); } catch { /* skip malformed */ }
  }
  return out.sort((a, b) => Number(b.primary) - Number(a.primary)).slice(0, 6).map((s, i) => ({ ...s, id: i + 1 }));
}
export function getProvider(): SearchProvider | null {
  const key = process.env.SEARCH_API_KEY, cx = process.env.SEARCH_ENGINE_ID;
  if (!key || !cx) return null;
  const base = process.env.SEARCH_BASE_URL ?? "https://www.googleapis.com/customsearch/v1";
  return { name: "Google Programmable Search", async search(q) {
    const r = await fetch(`${base}?${new URLSearchParams({ key, cx, q, num: "8" })}`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`Search provider returned ${r.status}`);
    const j = await r.json();
    return (j.items ?? []).map((i: { title: string; link: string; snippet?: string; pagemap?: { metatags?: Record<string, string>[] } }) => ({
      title: i.title, url: i.link, snippet: i.snippet ?? "", date: i.pagemap?.metatags?.[0]?.["article:published_time"]?.slice(0, 10) }));
  } };
}
