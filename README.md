# JoRoy-FA — Banking Intelligence. Financial Clarity.

Phase 1 foundation of a banking and financial intelligence platform (Next.js 14, TypeScript, Tailwind, Recharts).

## Implemented
- Branding, SVG logo and favicon, light/dark theme, collapsible sidebar with all 12 sections
- Executive Dashboard and PSB ranking table (clearly labelled **demo data**)
- Tested calculation library (`lib/calc.ts`: total business, growth, CD ratio, DSCR, EMI)

## Not yet implemented
Live data ingestion (RBI, FBIL, bank results), Supabase storage, authentication, lending/deposit rates, forex, news, Ratio Academy, Credit Appraisal Lab, Balance Sheet Analyzer, Ask JoRoy AI, reports/export. These sections show a "not built yet" page. No external integration is wired or tested.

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
