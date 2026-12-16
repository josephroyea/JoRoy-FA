import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { parseCsv, validate } from "@/lib/datapoints";
import { configured, insertPoints, logRun } from "@/lib/supabase";
export const runtime = "nodejs";
const ok = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
/** POST CSV text (columns in data/template.csv). Header x-ingest-secret required. ?dryRun=1 validates only. */
export async function POST(req: Request) {
  const secret = process.env.INGEST_SECRET;
  if (!secret) return NextResponse.json({ error: "INGEST_SECRET is not configured." }, { status: 503 });
  if (!ok(req.headers.get("x-ingest-secret") ?? "", secret)) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const text = await req.text(); if (text.length > 1_000_000) return NextResponse.json({ error: "Payload over 1 MB" }, { status: 413 });
  const raw = parseCsv(text); const { valid, errors } = validate(raw);
  if (new URL(req.url).searchParams.get("dryRun")) return NextResponse.json({ dryRun: true, received: raw.length, valid: valid.length, errors });
  if (!configured()) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  try {
    const inserted = await insertPoints(valid);
    await logRun({ source: "csv", received: raw.length, inserted, rejected: errors.length, errors });
    return NextResponse.json({ received: raw.length, inserted, alreadyPresent: valid.length - inserted, rejected: errors.length, errors });
  } catch (e) { await logRun({ source: "csv", received: raw.length, inserted: 0, rejected: raw.length, errors: [{ error: (e as Error).message }] }); return NextResponse.json({ error: "Database write failed." }, { status: 502 }); }
}
