import { pgTable, text, uuid, timestamp, numeric, jsonb } from "drizzle-orm/pg-core";

export const budgets = pgTable("budgets", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  fiscalYearId: uuid("fiscal_year_id").notNull(),
  name: text("name").notNull(),
  budgetType: text("budget_type").notNull(), // operating, department, project, capex, cashflow, cooperative, grant
  departmentId: uuid("department_id"),
  projectId: uuid("project_id"),
  version: text("version").default("1"),
  totalAmount: numeric("total_amount").default("0"),
  status: text("status").default("draft"), // draft, submitted, reviewed, approved, locked
  notes: text("notes"),
  createdById: uuid("created_by_id"),
  approvedById: uuid("approved_by_id"),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const budgetLines = pgTable("budget_lines", {
  id: uuid("id").primaryKey().defaultRandom(),
  budgetId: uuid("budget_id").references(() => budgets.id).notNull(),
  accountId: uuid("account_id").notNull(),
  annualAmount: numeric("annual_amount").notNull(),
  monthlyDistributions: jsonb("monthly_distributions").default({}), // { "1": amount, "2": amount, ... }
  notes: text("notes"),
});

export const budgetVersions = pgTable("budget_versions", {
  id: uuid("id").primaryKey().defaultRandom(),
  budgetId: uuid("budget_id").references(() => budgets.id).notNull(),
  version: text("version").notNull(),
  scenario: text("scenario").default("base"), // base, optimistic, pessimistic
  data: jsonb("data").notNull(),
  notes: text("notes"),
  createdById: uuid("created_by_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const budgetApprovals = pgTable("budget_approvals", {
  id: uuid("id").primaryKey().defaultRandom(),
  budgetId: uuid("budget_id").references(() => budgets.id).notNull(),
  approverId: uuid("approver_id").notNull(),
  status: text("status").notNull(), // approved, rejected
  comments: text("comments"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const forecasts = pgTable("forecasts", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  forecastType: text("forecast_type").notNull(), // revenue, expense, cashflow, profit
  period: text("period").notNull(),
  accountId: uuid("account_id"),
  predictedAmount: numeric("predicted_amount").notNull(),
  confidence: numeric("confidence"),
  modelVersion: text("model_version"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
