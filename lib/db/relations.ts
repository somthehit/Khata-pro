import { relations } from "drizzle-orm";
import { users } from "./schema/auth";
import {
  organizations, branches, fiscalYears, orgMembers, orgSettings,
} from "./schema/organization";
import {
  chartOfAccounts, journalEntries, journalItems,
} from "./schema/accounting";
import {
  customers, invoices, invoiceItems, payments, creditNotes,
} from "./schema/invoice";
import {
  products, productCategories, productVariants, warehouses, stockMovements,
  batches, serials,   billOfMaterials, bomItems,
} from "./schema/inventory";
import {
  employees, payrollRuns, payslips,
} from "./schema/payroll";
import {
  coopMembers, savingAccounts, savingTransactions, loans, loanRepayments,
} from "./schema/cooperative";
import {
  budgets, budgetLines, budgetVersions, budgetApprovals,
} from "./schema/budget";
import {
  fixedAssets, depreciationEntries,
} from "./schema/assets";
import {
  subscriptions, billingHistory,
} from "./schema/subscriptions";

// ─── ORGANIZATION RELATIONS ───────────────────────────────────────────────────

export const organizationsRelations = relations(organizations, ({ many }) => ({
  branches: many(branches),
  fiscalYears: many(fiscalYears),
  members: many(orgMembers),
  settings: many(orgSettings),
}));

export const branchesRelations = relations(branches, ({ one }) => ({
  organization: one(organizations, {
    fields: [branches.organizationId],
    references: [organizations.id],
  }),
}));

export const orgMembersRelations = relations(orgMembers, ({ one }) => ({
  organization: one(organizations, {
    fields: [orgMembers.organizationId],
    references: [organizations.id],
  }),
  user: one(users, {
    fields: [orgMembers.userId],
    references: [users.id],
  }),
  branch: one(branches, {
    fields: [orgMembers.branchId],
    references: [branches.id],
  }),
}));

// ─── ACCOUNTING RELATIONS ────────────────────────────────────────────────────

export const chartOfAccountsRelations = relations(chartOfAccounts, ({ one, many }) => ({
  parent: one(chartOfAccounts, {
    fields: [chartOfAccounts.parentId],
    references: [chartOfAccounts.id],
  }),
  children: many(chartOfAccounts),
  journalItems: many(journalItems),
}));

export const journalEntriesRelations = relations(journalEntries, ({ one, many }) => ({
  items: many(journalItems),
  createdBy: one(users, {
    fields: [journalEntries.createdById],
    references: [users.id],
  }),
  approvedBy: one(users, {
    fields: [journalEntries.approvedById],
    references: [users.id],
  }),
  fiscalYear: one(fiscalYears, {
    fields: [journalEntries.fiscalYearId],
    references: [fiscalYears.id],
  }),
}));

export const journalItemsRelations = relations(journalItems, ({ one }) => ({
  journalEntry: one(journalEntries, {
    fields: [journalItems.journalEntryId],
    references: [journalEntries.id],
  }),
  account: one(chartOfAccounts, {
    fields: [journalItems.accountId],
    references: [chartOfAccounts.id],
  }),
}));

// ─── INVOICE RELATIONS ───────────────────────────────────────────────────────

export const invoicesRelations = relations(invoices, ({ one, many }) => ({
  customer: one(customers, {
    fields: [invoices.customerId],
    references: [customers.id],
  }),
  items: many(invoiceItems),
  payments: many(payments),
  creditNotes: many(creditNotes),
}));

export const invoiceItemsRelations = relations(invoiceItems, ({ one }) => ({
  invoice: one(invoices, {
    fields: [invoiceItems.invoiceId],
    references: [invoices.id],
  }),
  product: one(products, {
    fields: [invoiceItems.productId],
    references: [products.id],
  }),
}));

// ─── INVENTORY RELATIONS ────────────────────────────────────────────────────

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(productCategories, {
    fields: [products.categoryId],
    references: [productCategories.id],
  }),
  variants: many(productVariants),
  batches: many(batches),
  serials: many(serials),
  stockMovements: many(stockMovements),
}));

export const warehousesRelations = relations(warehouses, ({ many }) => ({
  stockMovements: many(stockMovements),
}));

export const stockMovementsRelations = relations(stockMovements, ({ one }) => ({
  product: one(products, {
    fields: [stockMovements.productId],
    references: [products.id],
  }),
  warehouse: one(warehouses, {
    fields: [stockMovements.warehouseId],
    references: [warehouses.id],
  }),
}));

export const billOfMaterialsRelations = relations(billOfMaterials, ({ one, many }) => ({
  product: one(products, {
    fields: [billOfMaterials.productId],
    references: [products.id],
  }),
  items: many(bomItems),
}));

export const bomItemsRelations = relations(bomItems, ({ one }) => ({
  bom: one(billOfMaterials, {
    fields: [bomItems.bomId],
    references: [billOfMaterials.id],
  }),
  rawMaterial: one(products, {
    fields: [bomItems.rawMaterialId],
    references: [products.id],
  }),
}));

// ─── COOPERATIVE RELATIONS ───────────────────────────────────────────────────

export const coopMembersRelations = relations(coopMembers, ({ many }) => ({
  savingAccounts: many(savingAccounts),
  loans: many(loans),
}));

export const loansRelations = relations(loans, ({ one, many }) => ({
  member: one(coopMembers, {
    fields: [loans.memberId],
    references: [coopMembers.id],
  }),
  repayments: many(loanRepayments),
}));

export const savingAccountsRelations = relations(savingAccounts, ({ one, many }) => ({
  member: one(coopMembers, {
    fields: [savingAccounts.memberId],
    references: [coopMembers.id],
  }),
  transactions: many(savingTransactions),
}));

// ─── BUDGET RELATIONS ────────────────────────────────────────────────────────

export const budgetsRelations = relations(budgets, ({ many }) => ({
  lines: many(budgetLines),
  versions: many(budgetVersions),
  approvals: many(budgetApprovals),
}));

export const budgetLinesRelations = relations(budgetLines, ({ one }) => ({
  budget: one(budgets, {
    fields: [budgetLines.budgetId],
    references: [budgets.id],
  }),
  account: one(chartOfAccounts, {
    fields: [budgetLines.accountId],
    references: [chartOfAccounts.id],
  }),
}));

// ─── PAYROLL RELATIONS ───────────────────────────────────────────────────────

export const payrollRunsRelations = relations(payrollRuns, ({ many }) => ({
  payslips: many(payslips),
}));

export const payslipsRelations = relations(payslips, ({ one }) => ({
  payrollRun: one(payrollRuns, {
    fields: [payslips.payrollRunId],
    references: [payrollRuns.id],
  }),
  employee: one(employees, {
    fields: [payslips.employeeId],
    references: [employees.id],
  }),
}));

// ─── ASSETS RELATIONS ────────────────────────────────────────────────────────

export const fixedAssetsRelations = relations(fixedAssets, ({ many }) => ({
  depreciationEntries: many(depreciationEntries),
}));

// ─── SUBSCRIPTIONS RELATIONS ─────────────────────────────────────────────────

export const subscriptionsRelations = relations(subscriptions, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [subscriptions.organizationId],
    references: [organizations.id],
  }),
  plan: one(subscriptions, {
    fields: [subscriptions.planId],
    references: [subscriptions.id],
  }),
  billingHistory: many(billingHistory),
}));
