/**
 * DEMO DATA ONLY. Illustrative placeholder values, NOT real reported figures.
 * Replace with the ingestion layer (RBI / bank results) before any real use.
 * Amounts in ₹ lakh crore.
 */
export const DEMO = true;
export const PSBS = [
  { name: "State Bank of India", short: "SBI", deposits: 50, advances: 40, gnpa: 2.0 },
  { name: "Punjab National Bank", short: "PNB", deposits: 17, advances: 11, gnpa: 4.0 },
  { name: "Bank of Baroda", short: "BoB", deposits: 14, advances: 11, gnpa: 2.5 },
  { name: "Canara Bank", short: "Canara", deposits: 15, advances: 11, gnpa: 3.0 },
  { name: "Union Bank of India", short: "Union", deposits: 12, advances: 9, gnpa: 3.5 },
  { name: "Bank of India", short: "BoI", deposits: 8, advances: 6, gnpa: 3.5 },
  { name: "Indian Bank", short: "Indian", deposits: 7, advances: 5.5, gnpa: 3.0 },
  { name: "Central Bank of India", short: "Central", deposits: 4, advances: 2.5, gnpa: 4.5 },
  { name: "Indian Overseas Bank", short: "IOB", deposits: 3, advances: 2, gnpa: 3.0 },
  { name: "UCO Bank", short: "UCO", deposits: 3, advances: 2, gnpa: 3.0 },
  { name: "Bank of Maharashtra", short: "BoM", deposits: 3, advances: 2.5, gnpa: 2.0 },
  { name: "Punjab & Sind Bank", short: "P&S", deposits: 1.2, advances: 0.9, gnpa: 4.0 },
];
export const SECTIONS = [
  ["/", "Executive Dashboard"], ["/banks", "Public Sector Banks"],
  ["/performance", "Banking Business Performance"], ["/lending-rates", "Lending Rates"],
  ["/rbi", "RBI & Monetary Policy"], ["/forex", "Forex Intelligence"],
  ["/news", "Financial News"], ["/ratio-academy", "Financial Ratio Academy"],
  ["/credit-lab", "Credit Appraisal Lab"], ["/balance-sheet", "Balance Sheet Analyzer"],
  ["/assistant", "AI Financial Assistant"], ["/reports", "Reports & Downloads"],
] as const;
