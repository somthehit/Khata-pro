import { pgTable, text, uuid, timestamp, boolean, numeric, integer, jsonb } from "drizzle-orm/pg-core";

export const plans = pgTable("plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  priceAnnual: numeric("price_annual").notNull(),
  maxOrganizations: integer("max_organizations").default(1),
  maxUsers: integer("max_users").default(2),
  maxInvoices: integer("max_invoices").default(50),
  maxBranches: integer("max_branches").default(1),
  features: jsonb("features").default({}), // { inventory: 'basic', budget: false, cooperative: false }
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull().unique(),
  planId: uuid("plan_id").references(() => plans.id).notNull(),
  status: text("status").default("active"), // active, paused, cancelled, expired
  startDate: timestamp("start_date").defaultNow().notNull(),
  endDate: timestamp("end_date"),
  autoRenew: boolean("auto_renew").default(true),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const billingHistory = pgTable("billing_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  subscriptionId: uuid("subscription_id").references(() => subscriptions.id),
  amount: numeric("amount").notNull(),
  currency: text("currency").default("NPR"),
  status: text("status").default("pending"), // pending, completed, failed, refunded
  paymentMethod: text("payment_method"), // esewa, khalti, bank, card
  transactionId: text("transaction_id"),
  invoiceUrl: text("invoice_url"),
  periodStart: timestamp("period_start"),
  periodEnd: timestamp("period_end"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
