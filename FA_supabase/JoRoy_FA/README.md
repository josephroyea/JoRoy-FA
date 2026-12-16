# JoRoy-FA — Banking Intelligence. Financial Clarity.

Phase 1 foundation of a banking and financial intelligence platform (Next.js 14, TypeScript, Tailwind, Recharts).

## Implemented
- Branding, SVG logo and favicon, light/dark theme, collapsible sidebar with all 12 sections
- Executive Dashboard and PSB ranking table (clearly labelled **demo data**)
- Ratio Academy (11 ratios, worked examples, live calculator) and Credit Appraisal Lab (EMI + amortisation, DSCR, ICR, D/E, MPBF, drawing power, break-even), formulas shown
- Balance Sheet Analyzer: PDF (text-based), .xlsx and .csv upload, editable extraction with source references, ratios, YoY, risk flags, Excel and PDF export, delete-data button
- Ask JoRoy AI: server-side chat route, Google Programmable Search provider (swappable interface), OpenAI synthesis with JSON output, dated citations with primary sources ranked first, prompt-injection fencing, rate limiting, clear notice when live data is unavailable
- Data layer: Supabase schema, validated CSV ingestion API (/api/ingest) with duplicate, conflict, range and missing-data checks, source links, staleness and discrepancy flags; dashboard and PSB table read live data and fall back to labelled demo data
- Tested calculation library (`lib/calc.ts`)

## Not yet implemented
authentication, lending/deposit rates, forex, news, reports/export. These sections show a "not built yet" page. No external integration is wired or tested.

## Run locally
```
npm install
cp .env.example .env.local
npm run dev
npm test
```

## GitHub
```
git init && git add . && git commit -m "JoRoy-FA phase 1"
git branch -M main
git remote add origin <your-repo-url> && git push -u origin main
```

## Vercel
Import the GitHub repo at vercel.com/new, keep the Next.js defaults, add variables from `.env.example` (only when features need them), and deploy.

## Data note
All figures in `lib/data.ts` are placeholders, not real. Replace via an ingestion layer using official sources.

*JoRoy-FA is an informational and analytical platform. Financial figures are sourced from third-party publications and official sources. Data may be subject to reporting delays or revisions. The application does not constitute investment advice, credit approval, legal advice or a substitute for independent professional judgement.*

## Supabase and data import
1. Create a Supabase project, run `supabase/schema.sql` in the SQL editor.
2. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `INGEST_SECRET` (any long random string) in `.env.local` / Vercel. The service role key stays server-side only.
3. Fill `data/template.csv` with figures copied from official publications (one row per bank, metric and period, with source name and URL). Metrics: deposits, advances (INR crore), gnpa_pct, nnpa_pct, casa_pct, pcr_pct, car_pct, roa_pct, roe_pct, nim_pct, cost_income_pct.
4. Validate, then import:
```
curl -X POST "$APP/api/ingest?dryRun=1" -H "x-ingest-secret: $INGEST_SECRET" --data-binary @data/template.csv
curl -X POST "$APP/api/ingest"          -H "x-ingest-secret: $INGEST_SECRET" --data-binary @data/template.csv
```
Rows are rejected, not guessed, when the bank, metric, value, dates or source URL are invalid. No automatic scrapers are included: none could be verified against the live RBI/bank sites. Add connectors behind the same `validate` + `insertPoints` path.
