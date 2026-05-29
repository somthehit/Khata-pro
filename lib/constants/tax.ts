export const VAT_RATE = 0.13;
export const VAT_RATE_PERCENT = 13;

export const VAT_CODE = {
  STANDARD: "S",
  ZERO_RATED: "Z",
  EXEMPT: "E",
} as const;

export type VATCode = (typeof VAT_CODE)[keyof typeof VAT_CODE];

export const VAT_CODE_LABELS: Record<VATCode, string> = {
  [VAT_CODE.STANDARD]: "Standard (13%)",
  [VAT_CODE.ZERO_RATED]: "Zero Rated (0%)",
  [VAT_CODE.EXEMPT]: "Exempt",
};

export interface TDSRate {
  category: string;
  rate: number;
  threshold: number;
  form: string;
  notes: string;
}

export const TDS_RATES: TDSRate[] = [
  { category: "Salary", rate: 0, threshold: 0, form: "Form 29", notes: "Slab based, annualized monthly deduction" },
  { category: "Rent", rate: 0.1, threshold: 2500, form: "Form 26", notes: "Residential/commercial property" },
  { category: "Contract/Service", rate: 0.015, threshold: 0, form: "Form 26", notes: "Construction, service contracts" },
  { category: "Commission", rate: 0.1, threshold: 0, form: "Form 26", notes: "Agent commissions (10% or 15%)" },
  { category: "Dividend", rate: 0.05, threshold: 0, form: "Form 29", notes: "Depends on residency (5% or 10%)" },
  { category: "Interest", rate: 0.05, threshold: 0, form: "Form 26", notes: "Bank interest, loan interest (5% or 15%)" },
  { category: "Royalty", rate: 0.15, threshold: 0, form: "Form 26", notes: "IP, license fees" },
  { category: "Meeting Allowance", rate: 0.15, threshold: 3000, form: "Form 26", notes: "Board meeting sitting fees" },
];

export const INCOME_TAX_SLABS_NEPAL_2081_82 = [
  { from: 0, to: 500000, rate: 0.01 },
  { from: 500001, to: 700000, rate: 0.1 },
  { from: 700001, to: 1000000, rate: 0.2 },
  { from: 1000001, to: 2000000, rate: 0.3 },
  { from: 2000001, to: Infinity, rate: 0.36 },
];
