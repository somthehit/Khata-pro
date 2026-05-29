import { pgTable, text, uuid, timestamp, boolean, numeric, integer } from "drizzle-orm/pg-core";

export const chartOfAccounts = pgTable("chart_of_accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  nameNe: text("name_ne"),
  type: text("type").notNull(), // asset, liability, equity, income, expense
  normalBalance: text("normal_balance").notNull(), // debit, credit
  parentId: uuid("parent_id"),
  level: integer("level").default(1),
  isActive: boolean("is_active").default(true),
  isSystem: boolean("is_system").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const journalEntries = pgTable("journal_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  branchId: uuid("branch_id"),
  fiscalYearId: uuid("fiscal_year_id").notNull(),
  entryNumber: text("entry_number"),
  entryDate: text("entry_date").notNull(), // BS date
  entryDateAd: timestamp("entry_date_ad").notNull(),
  transactionType: text("transaction_type").notNull(), // journal, payment, receipt, contra, sales, purchase
  reference: text("reference"),
  narration: text("narration"),
  narrationNe: text("narration_ne"),
  chequeNo: text("cheque_no"),
  costCenterId: uuid("cost_center_id"),
  isPosted: boolean("is_posted").default(false),
  isReversal: boolean("is_reversal").default(false),
  reversalOfId: uuid("reversal_of_id"),
  status: text("status").default("draft"), // draft, pending, approved, rejected
  createdById: uuid("created_by_id").notNull(),
  approvedById: uuid("approved_by_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const journalItems = pgTable("journal_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  journalEntryId: uuid("journal_entry_id").references(() => journalEntries.id).notNull(),
  accountId: uuid("account_id").references(() => chartOfAccounts.id).notNull(),
  debit: numeric("debit").default("0"),
  credit: numeric("credit").default("0"),
  narration: text("narration"),
});

export const costCenters = pgTable("cost_centers", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  name: text("name").notNull(),
  nameNe: text("name_ne"),
  code: text("code").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
