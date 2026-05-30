import { pgTable, text, uuid, timestamp, boolean, numeric, integer, jsonb, uniqueIndex } from "drizzle-orm/pg-core";
import { organizations } from "./organization";

// ─── Plans ────────────────────────────────────────────────────────
export const plans = pgTable("plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  description: text("description"),
  priceMonthly: numeric("price_monthly").notNull().default("0"),
  priceAnnual: numeric("price_annual").notNull().default("0"),
  maxOrganizations: integer("max_organizations").default(1),
  maxUsers: integer("max_users").default(1),
  maxInvoices: integer("max_invoices").default(0),
  maxBranches: integer("max_branches").default(1),
  maxStorageMb: integer("max_storage_mb").default(200),
  maxExports: integer("max_exports").default(5),
  features: jsonb("features").default({}),
  sortOrder: integer("sort_order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ─── Subscriptions ────────────────────────────────────────────────
export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull().unique().references(() => organizations.id),
  planId: uuid("plan_id").references(() => plans.id),
  status: text("status").notNull().default("trial_active"),
  // trial_active, trial_expired, active, past_due, cancelled, suspended
  billingCycle: text("billing_cycle").default("monthly"), // monthly, yearly
  startDate: timestamp("start_date").defaultNow().notNull(),
  endDate: timestamp("end_date"),
  trialEndDate: timestamp("trial_end_date"),
  cancelledAt: timestamp("cancelled_at"),
  autoRenew: boolean("auto_renew").default(true),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ─── Usage Tracking ───────────────────────────────────────────────
export const usage = pgTable("usage", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id),
  key: text("key").notNull(), // e.g. "invoices.count", "storage.mb", "exports.count"
  value: integer("value").notNull().default(0),
  month: text("month").notNull(), // "YYYY-MM" format for monthly aggregation
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  orgKeyMonthIdx: uniqueIndex("usage_org_key_month_idx").on(table.organizationId, table.key, table.month),
}));

// ─── Billing History ──────────────────────────────────────────────
export const billingHistory = pgTable("billing_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id),
  subscriptionId: uuid("subscription_id").references(() => subscriptions.id),
  planCode: text("plan_code"),
  amount: numeric("amount").notNull(),
  currency: text("currency").default("NPR"),
  status: text("status").notNull().default("pending"), // pending, completed, failed, refunded
  paymentMethod: text("payment_method"), // esewa, khalti, bank, card
  transactionId: text("transaction_id"),
  invoiceUrl: text("invoice_url"),
  periodStart: timestamp("period_start"),
  periodEnd: timestamp("period_end"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
