import { pgTable, text, uuid, timestamp, boolean, numeric, integer, date } from "drizzle-orm/pg-core";

export const customers = pgTable("customers", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  name: text("name").notNull(),
  nameNe: text("name_ne"),
  email: text("email"),
  phone: text("phone"),
  pan: text("pan"),
  vatNumber: text("vat_number"),
  address: text("address"),
  creditLimit: numeric("credit_limit").default("0"),
  paymentTerms: integer("payment_terms").default(30),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const invoices = pgTable("invoices", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  branchId: uuid("branch_id"),
  fiscalYearId: uuid("fiscal_year_id").notNull(),
  invoiceNumber: text("invoice_number").notNull(),
  invoiceDate: text("invoice_date").notNull(), // BS date
  invoiceDateAd: timestamp("invoice_date_ad").notNull(),
  customerId: uuid("customer_id").references(() => customers.id).notNull(),
  customerName: text("customer_name"),
  customerPan: text("customer_pan"),
  customerVatNumber: text("customer_vat_number"),
  subtotal: numeric("subtotal").notNull(),
  discountAmount: numeric("discount_amount").default("0"),
  taxableAmount: numeric("taxable_amount").default("0"),
  vatAmount: numeric("vat_amount").default("0"),
  totalAmount: numeric("total_amount").notNull(),
  paymentStatus: text("payment_status").default("unpaid"), // unpaid, partial, paid
  paymentMethod: text("payment_method"), // cash, cheque, bank, esewa, khalti, credit
  dueDate: date("due_date"),
  notes: text("notes"),
  terms: text("terms"),
  status: text("status").default("draft"), // draft, confirmed, cancelled
  createdById: uuid("created_by_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const invoiceItems = pgTable("invoice_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  invoiceId: uuid("invoice_id").references(() => invoices.id).notNull(),
  productId: uuid("product_id"),
  description: text("description").notNull(),
  quantity: numeric("quantity").notNull(),
  rate: numeric("rate").notNull(),
  discount: numeric("discount").default("0"),
  taxCode: text("tax_code").default("S"), // S=13%, Z=0%, E=exempt
  taxAmount: numeric("tax_amount").default("0"),
  amount: numeric("amount").notNull(),
});

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  invoiceId: uuid("invoice_id").references(() => invoices.id).notNull(),
  amount: numeric("amount").notNull(),
  paymentMethod: text("payment_method").notNull().default("cash"),
  paymentDate: timestamp("payment_date").defaultNow().notNull(),
  reference: text("reference"),
  notes: text("notes"),
  createdById: uuid("created_by_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const creditNotes = pgTable("credit_notes", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  invoiceId: uuid("invoice_id").references(() => invoices.id),
  creditNoteNumber: text("credit_note_number").notNull(),
  date: timestamp("date").defaultNow().notNull(),
  totalAmount: numeric("total_amount").notNull(),
  reason: text("reason"),
  status: text("status").default("draft"),
  createdById: uuid("created_by_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
