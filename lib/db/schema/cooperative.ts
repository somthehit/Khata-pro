import { pgTable, text, uuid, timestamp, boolean, numeric, integer, date } from "drizzle-orm/pg-core";

export const coopMembers = pgTable("coop_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  memberCode: text("member_code").notNull(),
  name: text("name").notNull(),
  nameNe: text("name_ne"),
  address: text("address"),
  phone: text("phone"),
  email: text("email"),
  citizenshipNo: text("citizenship_no"),
  pan: text("pan"),
  photoUrl: text("photo_url"),
  kycVerified: boolean("kyc_verified").default(false),
  isActive: boolean("is_active").default(true),
  joinedDate: date("joined_date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const shareAccounts = pgTable("share_accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  memberId: uuid("member_id").references(() => coopMembers.id).notNull(),
  totalShares: integer("total_shares").default(0),
  faceValue: numeric("face_value").default("100"),
  totalValue: numeric("total_value").default("0"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const savingAccounts = pgTable("saving_accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  memberId: uuid("member_id").references(() => coopMembers.id).notNull(),
  accountType: text("account_type").notNull(),
  accountNumber: text("account_number").notNull(),
  balance: numeric("balance").default("0"),
  interestRate: numeric("interest_rate").default("0"),
  isActive: boolean("is_active").default(true),
  openedDate: date("opened_date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const savingTransactions = pgTable("saving_transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  savingAccountId: uuid("saving_account_id").references(() => savingAccounts.id).notNull(),
  transactionType: text("transaction_type").notNull(),
  amount: numeric("amount").notNull(),
  balanceAfter: numeric("balance_after").notNull(),
  reference: text("reference"),
  transactionDate: timestamp("transaction_date").defaultNow().notNull(),
  createdById: uuid("created_by_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const loans = pgTable("loans", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  memberId: uuid("member_id").references(() => coopMembers.id).notNull(),
  loanNumber: text("loan_number").notNull(),
  amount: numeric("amount").notNull(),
  interestRate: numeric("interest_rate").notNull(),
  interestMethod: text("interest_method").default("reducing"),
  tenureMonths: integer("tenure_months").notNull(),
  emiAmount: numeric("emi_amount"),
  disbursedAmount: numeric("disbursed_amount"),
  outstandingBalance: numeric("outstanding_balance").default("0"),
  purpose: text("purpose"),
  collateral: text("collateral"),
  status: text("status").default("applied"),
  appliedDate: date("applied_date").notNull(),
  approvedDate: date("approved_date"),
  disbursedDate: date("disbursed_date"),
  closedDate: date("closed_date"),
  createdById: uuid("created_by_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const loanRepayments = pgTable("loan_repayments", {
  id: uuid("id").primaryKey().defaultRandom(),
  loanId: uuid("loan_id").references(() => loans.id).notNull(),
  installmentNo: integer("installment_no").notNull(),
  dueDate: date("due_date").notNull(),
  principalAmount: numeric("principal_amount").notNull(),
  interestAmount: numeric("interest_amount").notNull(),
  totalAmount: numeric("total_amount").notNull(),
  paidAmount: numeric("paid_amount").default("0"),
  paidDate: date("paid_date"),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
