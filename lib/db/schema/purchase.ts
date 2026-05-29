import { pgTable, text, uuid, timestamp, boolean, numeric, integer, date } from "drizzle-orm/pg-core";

export const vendors = pgTable("vendors", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  name: text("name").notNull(),
  nameNe: text("name_ne"),
  email: text("email"),
  phone: text("phone"),
  pan: text("pan"),
  address: text("address"),
  paymentTerms: integer("payment_terms").default(30),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const purchaseOrders = pgTable("purchase_orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  branchId: uuid("branch_id"),
  fiscalYearId: uuid("fiscal_year_id").notNull(),
  poNumber: text("po_number").notNull(),
  vendorId: uuid("vendor_id").references(() => vendors.id).notNull(),
  orderDate: timestamp("order_date").defaultNow().notNull(),
  expectedDate: date("expected_date"),
  status: text("status").default("draft"), // draft, sent, confirmed, received, cancelled
  subtotal: numeric("subtotal").notNull(),
  discountAmount: numeric("discount_amount").default("0"),
  taxAmount: numeric("tax_amount").default("0"),
  totalAmount: numeric("total_amount").notNull(),
  notes: text("notes"),
  createdById: uuid("created_by_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const purchaseOrderItems = pgTable("purchase_order_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  purchaseOrderId: uuid("purchase_order_id").references(() => purchaseOrders.id).notNull(),
  productId: uuid("product_id"),
  description: text("description").notNull(),
  quantity: numeric("quantity").notNull(),
  rate: numeric("rate").notNull(),
  amount: numeric("amount").notNull(),
});

export const goodsReceipts = pgTable("goods_receipts", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  purchaseOrderId: uuid("purchase_order_id"),
  grnNumber: text("grn_number").notNull(),
  receivedDate: timestamp("received_date").defaultNow().notNull(),
  warehouseId: uuid("warehouse_id").notNull(),
  status: text("status").default("draft"),
  notes: text("notes"),
  createdById: uuid("created_by_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const vendorBills = pgTable("vendor_bills", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  vendorId: uuid("vendor_id").notNull(),
  purchaseOrderId: uuid("purchase_order_id"),
  billNumber: text("bill_number").notNull(),
  billDate: timestamp("bill_date").notNull(),
  dueDate: date("due_date").notNull(),
  subtotal: numeric("subtotal").notNull(),
  discountAmount: numeric("discount_amount").default("0"),
  taxAmount: numeric("tax_amount").default("0"),
  totalAmount: numeric("total_amount").notNull(),
  paymentStatus: text("payment_status").default("unpaid"),
  createdById: uuid("created_by_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
