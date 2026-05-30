export const TRIAL_DAYS = 15;

export const PLAN_CODES = ["starter", "business", "enterprise"] as const;
export type PlanCode = (typeof PLAN_CODES)[number];

export type FeatureKey =
  | "invoice.create"
  | "invoice.export"
  | "inventory.manage"
  | "reports.basic"
  | "reports.nfrs"
  | "ird.sync"
  | "multi.branch"
  | "audit.logs"
  | "ai.insights"
  | "bank.reconciliation"
  | "budgeting"
  | "vat.tds"
  | "api.access"
  | "custom.reports";

export const ALL_FEATURES: FeatureKey[] = [
  "invoice.create",
  "invoice.export",
  "inventory.manage",
  "reports.basic",
  "reports.nfrs",
  "ird.sync",
  "multi.branch",
  "audit.logs",
  "ai.insights",
  "bank.reconciliation",
  "budgeting",
  "vat.tds",
  "api.access",
  "custom.reports",
];

export const FEATURE_LABELS: Record<FeatureKey, string> = {
  "invoice.create": "Invoice Creation",
  "invoice.export": "Export PDF/Excel",
  "inventory.manage": "Inventory Management",
  "reports.basic": "Basic Reports",
  "reports.nfrs": "NFRS-Based Reports",
  "ird.sync": "IRD API Integration",
  "multi.branch": "Multi-Branch Support",
  "audit.logs": "Audit Logs",
  "ai.insights": "AI Financial Insights",
  "bank.reconciliation": "Bank Reconciliation",
  "budgeting": "Budgeting System",
  "vat.tds": "VAT/TDS Calculation",
  "api.access": "API Access",
  "custom.reports": "Custom Report Builder",
};

export const PLAN_FEATURES: Record<PlanCode, { features: FeatureKey[]; wildcard: boolean }> = {
  starter: {
    features: ["invoice.create", "reports.basic"],
    wildcard: false,
  },
  business: {
    features: [
      "invoice.create",
      "invoice.export",
      "inventory.manage",
      "reports.nfrs",
      "reports.basic",
      "audit.logs",
      "bank.reconciliation",
      "budgeting",
      "vat.tds",
    ],
    wildcard: false,
  },
  enterprise: {
    features: [],
    wildcard: true,
  },
};

export interface PlanDefinition {
  code: PlanCode;
  name: string;
  nameNe: string;
  description: string;
  priceMonthly: number;
  priceAnnual: number;
  maxUsers: number;
  maxInvoices: number;
  maxBranches: number;
  maxStorageMb: number;
  maxExports: number;
  sortOrder: number;
  popular: boolean;
}

export const PLANS: PlanDefinition[] = [
  {
    code: "starter",
    name: "Starter",
    nameNe: "स्टार्टर",
    description: "Basic accounting for small businesses",
    priceMonthly: 999,
    priceAnnual: 9999,
    maxUsers: 1,
    maxInvoices: 500,
    maxBranches: 1,
    maxStorageMb: 1024,
    maxExports: 10,
    sortOrder: 1,
    popular: false,
  },
  {
    code: "business",
    name: "Business",
    nameNe: "व्यवसाय",
    description: "Full-featured for growing businesses",
    priceMonthly: 2499,
    priceAnnual: 24999,
    maxUsers: 5,
    maxInvoices: 10000,
    maxBranches: 3,
    maxStorageMb: 10240,
    maxExports: 100,
    sortOrder: 2,
    popular: true,
  },
  {
    code: "enterprise",
    name: "Enterprise",
    nameNe: "उद्यम",
    description: "Advanced features with IRD integration",
    priceMonthly: 9999,
    priceAnnual: 99999,
    maxUsers: 999,
    maxInvoices: 999999,
    maxBranches: 999,
    maxStorageMb: 102400,
    maxExports: 99999,
    sortOrder: 3,
    popular: false,
  },
];

export const TRIAL_LIMITS = {
  maxUsers: 2,
  maxInvoices: 50,
  maxStorageMb: 200,
  maxExports: 5,
  maxBranches: 1,
};

export type SubscriptionStatus =
  | "trial_active"
  | "trial_expired"
  | "active"
  | "past_due"
  | "cancelled"
  | "suspended";

export const USAGE_KEYS = {
  INVOICES: "invoices.count",
  STORAGE: "storage.mb",
  EXPORTS: "exports.count",
} as const;

export function getPlanByCode(code: string): PlanDefinition | undefined {
  return PLANS.find((p) => p.code === code);
}

export function getMonthlyPrice(code: PlanCode): number {
  return PLANS.find((p) => p.code === code)?.priceMonthly ?? 0;
}

export function getAnnualPrice(code: PlanCode): number {
  return PLANS.find((p) => p.code === code)?.priceAnnual ?? 0;
}
