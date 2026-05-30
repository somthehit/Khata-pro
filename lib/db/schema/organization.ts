import { pgTable, text, uuid, timestamp, boolean, jsonb, integer, date } from "drizzle-orm/pg-core";
import { users } from "./auth";

export const organizations = pgTable("organizations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").unique(),
  nameNe: text("name_ne"),
  pan: text("pan").unique(),
  vatRegNo: text("vat_reg_no"),
  registrationNo: text("registration_no"),
  email: text("email"),
  phone: text("phone"),
  address: text("address"),
  logoUrl: text("logo_url"),
  fiscalYearStart: date("fiscal_year_start"),
  fiscalYearEnd: date("fiscal_year_end"),
  currentFiscalYear: text("current_fiscal_year"),
  plan: text("plan").default("free"),
  isActive: boolean("is_active").default(true),
  organizationType: text("organization_type").default("proprietorship"),
  settings: jsonb("settings").default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const branches = pgTable("branches", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").references(() => organizations.id).notNull(),
  name: text("name").notNull(),
  nameNe: text("name_ne"),
  code: text("code").notNull(),
  address: text("address"),
  phone: text("phone"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const fiscalYears = pgTable("fiscal_years", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").references(() => organizations.id).notNull(),
  label: text("label").notNull(), // e.g., "2081/82"
  bsYear: integer("bs_year").notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  isLocked: boolean("is_locked").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const orgMembers = pgTable("org_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").references(() => organizations.id).notNull(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  role: text("role").notNull().default("viewer"),
  branchId: uuid("branch_id").references(() => branches.id),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const orgSettings = pgTable("org_settings", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").references(() => organizations.id).notNull().unique(),
  language: text("language").default("np"),
  timezone: text("timezone").default("Asia/Kathmandu"),
  dateFormat: text("date_format").default("BS"),
  currency: text("currency").default("NPR"),
  enableApprovalWorkflow: boolean("enable_approval_workflow").default(false),
  enableMultiBranch: boolean("enable_multi_branch").default(false),
  inventoryMethod: text("inventory_method").default("fifo"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
