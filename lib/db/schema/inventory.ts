import { pgTable, text, uuid, timestamp, boolean, numeric, jsonb, date } from "drizzle-orm/pg-core";

export const products = pgTable("products", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  name: text("name").notNull(),
  nameNe: text("name_ne"),
  sku: text("sku").notNull(),
  barcode: text("barcode"),
  categoryId: uuid("category_id"),
  unit: text("unit"),
  productType: text("product_type").default("physical"), // physical, service, digital
  hasVariants: boolean("has_variants").default(false),
  hasBatchTracking: boolean("has_batch_tracking").default(false),
  hasSerialTracking: boolean("has_serial_tracking").default(false),
  hasExpiry: boolean("has_expiry").default(false),
  costPrice: numeric("cost_price").default("0"),
  salePrice: numeric("sale_price").default("0"),
  wholesalePrice: numeric("wholesale_price"),
  reorderLevel: numeric("reorder_level").default("0"),
  reorderQuantity: numeric("reorder_quantity"),
  inventoryAccountId: uuid("inventory_account_id"),
  cogsAccountId: uuid("cogs_account_id"),
  revenueAccountId: uuid("revenue_account_id"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const productCategories = pgTable("product_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  name: text("name").notNull(),
  nameNe: text("name_ne"),
  parentId: uuid("parent_id"),
  defaultTaxCode: text("default_tax_code").default("S"),
  inventoryAccountId: uuid("inventory_account_id"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const productVariants = pgTable("product_variants", {
  id: uuid("id").primaryKey().defaultRandom(),
  productId: uuid("product_id").references(() => products.id).notNull(),
  name: text("name").notNull(),
  sku: text("sku").notNull(),
  attributes: jsonb("attributes").default({}),
  costPrice: numeric("cost_price"),
  salePrice: numeric("sale_price"),
  isActive: boolean("is_active").default(true),
});

export const warehouses = pgTable("warehouses", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  branchId: uuid("branch_id"),
  name: text("name").notNull(),
  nameNe: text("name_ne"),
  code: text("code").notNull(),
  address: text("address"),
  managerId: uuid("manager_id"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const stockMovements = pgTable("stock_movements", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  productId: uuid("product_id").notNull(),
  warehouseId: uuid("warehouse_id").notNull(),
  batchId: uuid("batch_id"),
  serialId: uuid("serial_id"),
  movementType: text("movement_type").notNull(), // receipt, sale, transfer_out, transfer_in, adjustment, return, write_off
  referenceType: text("reference_type"), // purchase_order, sales_invoice, transfer_order, adjustment
  referenceId: uuid("reference_id"),
  quantity: numeric("quantity").notNull(),
  unitCost: numeric("unit_cost"),
  totalCost: numeric("total_cost"),
  notes: text("notes"),
  createdById: uuid("created_by_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const batches = pgTable("batches", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  productId: uuid("product_id").notNull(),
  batchNo: text("batch_no").notNull(),
  manufactureDate: date("manufacture_date"),
  expiryDate: date("expiry_date"),
  quantity: numeric("quantity").default("0"),
  costPrice: numeric("cost_price"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const serials = pgTable("serials", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  productId: uuid("product_id").notNull(),
  serialNo: text("serial_no").notNull(),
  status: text("status").default("available"), // available, sold, returned, damaged
  warehouseId: uuid("warehouse_id"),
  soldAt: timestamp("sold_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const billOfMaterials = pgTable("bill_of_materials", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  productId: uuid("product_id").notNull(),
  name: text("name").notNull(),
  quantity: numeric("quantity").notNull(),
  wastePercent: numeric("waste_percent").default("0"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const bomItems = pgTable("bom_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  bomId: uuid("bom_id").references(() => billOfMaterials.id).notNull(),
  rawMaterialId: uuid("raw_material_id").notNull(),
  quantity: numeric("quantity").notNull(),
  unitCost: numeric("unit_cost"),
});

export const reorderAlerts = pgTable("reorder_alerts", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  productId: uuid("product_id").notNull(),
  warehouseId: uuid("warehouse_id").notNull(),
  currentStock: numeric("current_stock").notNull(),
  reorderLevel: numeric("reorder_level").notNull(),
  suggestedQty: numeric("suggested_qty"),
  isResolved: boolean("is_resolved").default(false),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const productionOrders = pgTable("production_orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  bomId: uuid("bom_id").notNull(),
  productId: uuid("product_id").notNull(),
  orderNumber: text("order_number").notNull(),
  quantity: numeric("quantity").notNull(),
  quantityProduced: numeric("quantity_produced").default("0"),
  status: text("status").default("planned"), // planned, in_progress, completed, cancelled
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  createdById: uuid("created_by_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
