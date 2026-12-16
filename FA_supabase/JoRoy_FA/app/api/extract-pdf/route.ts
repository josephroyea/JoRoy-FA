import { NextResponse } from "next/server";
import pdf from "pdf-parse/lib/pdf-parse.js";
export const runtime = "nodejs";
const MAX = 4 * 1024 * 1024;
export async function POST(req: Request) {
  try {
    const file = (await req.formData()).get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });
    if (file.size > MAX) return NextResponse.json({ error: "File exceeds 4 MB" }, { status: 413 });
    const buf = Buffer.from(await file.arrayBuffer());
    if (buf.subarray(0, 4).toString() !== "%PDF") return NextResponse.json({ error: "Not a PDF" }, { status: 415 });
    const data = await pdf(buf); // processed in memory only; nothing is stored
    const lines = String(data.text).split("\n").map((l: string) => l.trim()).filter(Boolean);
    if (lines.length < 5) return NextResponse.json({ error: "No selectable text found. Scanned PDFs need OCR, which is not implemented." }, { status: 422 });
    return NextResponse.json({ lines });
  } catch { return NextResponse.json({ error: "Could not read this PDF" }, { status: 500 }); }
}
