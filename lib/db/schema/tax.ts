import { pgTable, text, uuid, timestamp, boolean, numeric } from "drizzle-orm/pg-core";

export const vatTransactions = pgTable("vat_transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  transactionType: text("transaction_type").notNull(), // sales, purchase
  transactionId: uuid("transaction_id").notNull(),
  vatCode: text("vat_code").notNull(), // S, Z, E
  taxableAmount: numeric("taxable_amount").notNull(),
  vatRate: numeric("vat_rate").notNull(),
  vatAmount: numeric("vat_amount").notNull(),
  period: text("period").notNull(), // e.g., "2081/82-04" for Shrawan
  fiscalYearId: uuid("fiscal_year_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const tdsTransactions = pgTable("tds_transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  vendorId: uuid("vendor_id"),
  employeeId: uuid("employee_id"),
  tdsCategory: text("tds_category").notNull(), // rent, contract, commission, etc.
  grossAmount: numeric("gross_amount").notNull(),
  tdsRate: numeric("tds_rate").notNull(),
  tdsAmount: numeric("tds_amount").notNull(),
  netAmount: numeric("net_amount").notNull(),
  pan: text("pan"),
  period: text("period").notNull(),
  fiscalYearId: uuid("fiscal_year_id"),
  paymentDate: timestamp("payment_date"),
  certificateGenerated: boolean("certificate_generated").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const taxPeriods = pgTable("tax_periods", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  fiscalYearId: uuid("fiscal_year_id").notNull(),
  period: text("period").notNull(), // "01" through "12" for Nepali months
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  isClosed: boolean("is_closed").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const vatReturns = pgTable("vat_returns", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  period: text("period").notNull(),
  fiscalYearId: uuid("fiscal_year_id").notNull(),
  totalSales: numeric("total_sales").notNull(),
  totalSalesVat: numeric("total_sales_vat").notNull(),
  totalPurchases: numeric("total_purchases").notNull(),
  totalPurchaseVat: numeric("total_purchase_vat").notNull(),
  netVatPayable: numeric("net_vat_payable").notNull(),
  status: text("status").default("draft"),
  submittedAt: timestamp("submitted_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
