import { pgTable, text, uuid, timestamp, boolean, numeric, integer, date } from "drizzle-orm/pg-core";

export const employees = pgTable("employees", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  branchId: uuid("branch_id"),
  employeeCode: text("employee_code").notNull(),
  name: text("name").notNull(),
  nameNe: text("name_ne"),
  email: text("email"),
  phone: text("phone"),
  pan: text("pan"),
  ssfNumber: text("ssf_number"),
  bankAccount: text("bank_account"),
  bankName: text("bank_name"),
  department: text("department"),
  designation: text("designation"),
  joinDate: date("join_date"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const salaryStructures = pgTable("salary_structures", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  name: text("name").notNull(),
  basicAmount: numeric("basic_amount").notNull(),
  gradeAllowance: numeric("grade_allowance").default("0"),
  dearnessAllowance: numeric("dearness_allowance").default("0"),
  houseRentAllowance: numeric("house_rent_allowance").default("0"),
  medicalAllowance: numeric("medical_allowance").default("0"),
  transportAllowance: numeric("transport_allowance").default("0"),
  festivalExpenses: numeric("festival_expenses").default("0"),
  overtimeRate: numeric("overtime_rate").default("1.5"),
  ssfEmployee: numeric("ssf_employee").default("0.11"),
  ssfEmployer: numeric("ssf_employer").default("0.20"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const employeeSalaryAssignments = pgTable("employee_salary_assignments", {
  id: uuid("id").primaryKey().defaultRandom(),
  employeeId: uuid("employee_id").references(() => employees.id).notNull(),
  salaryStructureId: uuid("salary_structure_id").references(() => salaryStructures.id).notNull(),
  effectiveFrom: date("effective_from").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const payrollRuns = pgTable("payroll_runs", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  fiscalYearId: uuid("fiscal_year_id").notNull(),
  period: text("period").notNull(), // e.g., "2081/82-04" for Shrawan
  runDate: timestamp("run_date").defaultNow().notNull(),
  status: text("status").default("draft"), // draft, processing, completed, posted
  totalEmployees: integer("total_employees").default(0),
  totalGross: numeric("total_gross").default("0"),
  totalDeductions: numeric("total_deductions").default("0"),
  totalNet: numeric("total_net").default("0"),
  createdById: uuid("created_by_id"),
  processedAt: timestamp("processed_at"),
  postedAt: timestamp("posted_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const payslips = pgTable("payslips", {
  id: uuid("id").primaryKey().defaultRandom(),
  payrollRunId: uuid("payroll_run_id").references(() => payrollRuns.id).notNull(),
  employeeId: uuid("employee_id").references(() => employees.id).notNull(),
  basicAmount: numeric("basic_amount").notNull(),
  gradeAllowance: numeric("grade_allowance").default("0"),
  dearnessAllowance: numeric("dearness_allowance").default("0"),
  houseRentAllowance: numeric("house_rent_allowance").default("0"),
  medicalAllowance: numeric("medical_allowance").default("0"),
  transportAllowance: numeric("transport_allowance").default("0"),
  festivalExpenses: numeric("festival_expenses").default("0"),
  overtimeAmount: numeric("overtime_amount").default("0"),
  grossPay: numeric("gross_pay").notNull(),
  tdsDeduction: numeric("tds_deduction").default("0"),
  ssfDeduction: numeric("ssf_deduction").default("0"),
  citDeduction: numeric("cit_deduction").default("0"),
  loanDeduction: numeric("loan_deduction").default("0"),
  otherDeductions: numeric("other_deductions").default("0"),
  totalDeductions: numeric("total_deductions").notNull(),
  netPay: numeric("net_pay").notNull(),
  bankAccount: text("bank_account"),
  isPaid: boolean("is_paid").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const attendance = pgTable("attendance", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  employeeId: uuid("employee_id").references(() => employees.id).notNull(),
  date: date("date").notNull(),
  present: boolean("present").default(false),
  halfDay: boolean("half_day").default(false),
  overtimeHours: numeric("overtime_hours").default("0"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
