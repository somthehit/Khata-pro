export type Language = "en" | "np";
export type Theme = "light" | "dark" | "system";

export type UserRole =
  | "super_admin"
  | "owner"
  | "accountant"
  | "cashier"
  | "auditor"
  | "viewer";

export type TransactionType =
  | "journal"
  | "payment"
  | "receipt"
  | "contra"
  | "sales"
  | "purchase";

export type InvoiceStatus = "draft" | "confirmed" | "cancelled";
export type PaymentStatus = "unpaid" | "partial" | "paid";
export type PaymentMethod = "cash" | "cheque" | "bank" | "esewa" | "khalti" | "credit";

export type InventoryMethod = "fifo" | "weighted_average" | "moving_average" | "specific_identification";

export type AccountType = "asset" | "liability" | "equity" | "income" | "expense";
export type NormalBalance = "debit" | "credit";

export type VATCode = "S" | "Z" | "E";
export type TDSCategory =
  | "salary"
  | "rent"
  | "contract"
  | "commission"
  | "dividend"
  | "interest"
  | "royalty"
  | "meeting_allowance";

export type BudgetType =
  | "operating"
  | "department"
  | "project"
  | "capex"
  | "cashflow"
  | "cooperative"
  | "grant";

export type BudgetStatus =
  | "draft"
  | "submitted"
  | "reviewed"
  | "approved"
  | "locked";

export type CooperativeMemberType = "saving_credit" | "agriculture" | "multipurpose" | "consumer" | "housing";
export type LoanStatus = "applied" | "approved" | "disbursed" | "active" | "closed" | "defaulted";
export type InterestMethod = "flat" | "reducing" | "daily";

export interface SelectOption {
  label: string;
  value: string;
}
