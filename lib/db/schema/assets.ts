import { pgTable, text, uuid, timestamp, boolean, numeric, date } from "drizzle-orm/pg-core";

export const fixedAssets = pgTable("fixed_assets", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  branchId: uuid("branch_id"),
  fiscalYearId: uuid("fiscal_year_id"),
  assetName: text("asset_name").notNull(),
  assetNameNe: text("asset_name_ne"),
  assetCode: text("asset_code").notNull(),
  category: text("category").notNull(), // building, computer, vehicle, furniture, intangible, other
  pool: text("pool").notNull(), // A,B,C,D,E
  depreciationRate: numeric("depreciation_rate").notNull(),
  purchaseDate: date("purchase_date").notNull(),
  purchaseDateAd: timestamp("purchase_date_ad"),
  costPrice: numeric("cost_price").notNull(),
  salvageValue: numeric("salvage_value").default("0"),
  openingWdv: numeric("opening_wdv").default("0"), // carried forward
  currentWdv: numeric("current_wdv").notNull(), // updated annually
  accumulatedDepreciation: numeric("accumulated_depreciation").default("0"),
  supplierId: uuid("supplier_id"),
  purchaseInvoiceRef: text("purchase_invoice_ref"),
  warrantyExpiry: date("warranty_expiry"),
  location: text("location"),
  responsiblePerson: text("responsible_person"),
  status: text("status").default("active"), // active, disposed, scrapped, sold
  disposalDate: date("disposal_date"),
  disposalAmount: numeric("disposal_amount"),
  disposalGainLoss: numeric("disposal_gain_loss"),
  isActive: boolean("is_active").default(true),
  createdById: uuid("created_by_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const depreciationEntries = pgTable("depreciation_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  fiscalYearId: uuid("fiscal_year_id").notNull(),
  assetId: uuid("asset_id").references(() => fixedAssets.id),
  pool: text("pool").notNull(),
  openingWdv: numeric("opening_wdv").notNull(),
  additions: numeric("additions").default("0"),
  disposals: numeric("disposals").default("0"),
  disposalWdv: numeric("disposal_wdv").default("0"),
  depreciationRate: numeric("depreciation_rate").notNull(),
  depreciationAmount: numeric("depreciation_amount").notNull(),
  closingWdv: numeric("closing_wdv").notNull(),
  journalEntryId: uuid("journal_entry_id"),
  isPosted: boolean("is_posted").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
