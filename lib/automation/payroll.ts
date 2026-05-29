import { db } from "@/lib/db";
import { employees, salaryStructures, payslips, payrollRuns } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { TDSAutomation } from "./tds";

export interface SalaryBreakdown {
  basic: number;
  gradeAllowance: number;
  dearnessAllowance: number;
  houseRentAllowance: number;
  medicalAllowance: number;
  transportAllowance: number;
  festivalExpenses: number;
  overtimeAmount: number;
  grossPay: number;
}

export interface DeductionBreakdown {
  tds: number;
  ssf: number;
  cit: number;
  loan: number;
  other: number;
  totalDeductions: number;
}

export class PayrollAutomation {
  /**
   * Calculate salary breakdown for an employee
   */
  static calculateSalary(
    structure: {
      basicAmount: number;
      gradeAllowance: number;
      dearnessAllowance: number;
      houseRentAllowance: number;
      medicalAllowance: number;
      transportAllowance: number;
      festivalExpenses: number;
      overtimeRate: number;
    },
    overtimeHours: number = 0,
    presentDays: number = 30,
    totalDays: number = 30,
  ): SalaryBreakdown {
    const dayRatio = presentDays / totalDays;
    const hourlyRate = structure.basicAmount / (totalDays * 8); // 8-hour day

    const overtimeAmount = overtimeHours * hourlyRate * structure.overtimeRate;

    const basic = Math.round(structure.basicAmount * dayRatio * 100) / 100;
    const gradeAllowance = Math.round(structure.gradeAllowance * dayRatio * 100) / 100;
    const dearnessAllowance = Math.round(structure.dearnessAllowance * dayRatio * 100) / 100;
    const houseRentAllowance = Math.min(structure.houseRentAllowance, 3000); // Tax exemption cap
    const medicalAllowance = Math.min(structure.medicalAllowance, 750); // Tax exemption cap

    const grossPay =
      basic +
      gradeAllowance +
      dearnessAllowance +
      houseRentAllowance +
      medicalAllowance +
      structure.transportAllowance +
      (structure.festivalExpenses / 12) + // Monthly spread
      overtimeAmount;

    return {
      basic,
      gradeAllowance,
      dearnessAllowance,
      houseRentAllowance,
      medicalAllowance,
      transportAllowance: structure.transportAllowance,
      festivalExpenses: structure.festivalExpenses / 12,
      overtimeAmount,
      grossPay: Math.round(grossPay * 100) / 100,
    };
  }

  /**
   * Calculate all deductions for an employee
   */
  static calculateDeductions(
    grossPay: number,
    ssfEmployeeRate: number = 0.11,
    citRate: number = 0.10,
  ): DeductionBreakdown {
    const tdsResult = TDSAutomation.calculateSalaryTDS(grossPay);

    const ssf = Math.round(grossPay * ssfEmployeeRate * 100) / 100;
    const cit = Math.round(grossPay * citRate * 100) / 100;

    const totalDeductions = tdsResult.tdsAmount + ssf + cit;

    return {
      tds: tdsResult.tdsAmount,
      ssf,
      cit,
      loan: 0, // Set externally based on active loan deductions
      other: 0,
      totalDeductions: Math.round(totalDeductions * 100) / 100,
    };
  }

  /**
   * Process monthly payroll for all employees in an organization
   */
  static async runPayroll(
    organizationId: string,
    fiscalYearId: string,
    period: string,
    attendanceData: Map<string, { present: number; overtime: number }>,
  ) {
    const allEmployees = await db
      .select()
      .from(employees)
      .where(
        and(
          eq(employees.organizationId, organizationId),
          eq(employees.isActive, true),
        ),
      );

    // Create payroll run
    const [run] = await db
      .insert(payrollRuns)
      .values({
        organizationId,
        fiscalYearId,
        period,
        status: "processing",
        totalEmployees: allEmployees.length,
      })
      .returning({ id: payrollRuns.id });

    let totalGross = 0;
    let totalDeductions = 0;
    let totalNet = 0;

    for (const emp of allEmployees) {
      const attendance = attendanceData.get(emp.id) || { present: 30, overtime: 0 };

      // Get salary structure for this employee
      const salary = await db
        .select()
        .from(salaryStructures)
        .where(eq(salaryStructures.id, emp.id)) // Simplified: actual impl links via assignments table
        .then((r) => r[0]);

      if (!salary) continue;

      const salaryBreakdown = this.calculateSalary(
        {
          basicAmount: Number(salary.basicAmount),
          gradeAllowance: Number(salary.gradeAllowance),
          dearnessAllowance: Number(salary.dearnessAllowance),
          houseRentAllowance: Number(salary.houseRentAllowance),
          medicalAllowance: Number(salary.medicalAllowance),
          transportAllowance: Number(salary.transportAllowance),
          festivalExpenses: Number(salary.festivalExpenses),
          overtimeRate: Number(salary.overtimeRate),
        },
        attendance.overtime,
        attendance.present,
      );

      const deductions = this.calculateDeductions(
        salaryBreakdown.grossPay,
        Number(salary.ssfEmployee),
      );

      const netPay = salaryBreakdown.grossPay - deductions.totalDeductions;

      await db.insert(payslips).values({
        payrollRunId: run.id,
        employeeId: emp.id,
        basicAmount: salaryBreakdown.basic.toString(),
        gradeAllowance: salaryBreakdown.gradeAllowance.toString(),
        dearnessAllowance: salaryBreakdown.dearnessAllowance.toString(),
        houseRentAllowance: salaryBreakdown.houseRentAllowance.toString(),
        medicalAllowance: salaryBreakdown.medicalAllowance.toString(),
        transportAllowance: salaryBreakdown.transportAllowance.toString(),
        festivalExpenses: salaryBreakdown.festivalExpenses.toString(),
        overtimeAmount: salaryBreakdown.overtimeAmount.toString(),
        grossPay: salaryBreakdown.grossPay.toString(),
        tdsDeduction: deductions.tds.toString(),
        ssfDeduction: deductions.ssf.toString(),
        citDeduction: deductions.cit.toString(),
        totalDeductions: deductions.totalDeductions.toString(),
        netPay: netPay.toString(),
        bankAccount: emp.bankAccount,
      });

      totalGross += salaryBreakdown.grossPay;
      totalDeductions += deductions.totalDeductions;
      totalNet += netPay;
    }

    // Update payroll run totals
    await db
      .update(payrollRuns)
      .set({
        totalGross: totalGross.toString(),
        totalDeductions: totalDeductions.toString(),
        totalNet: totalNet.toString(),
        status: "completed",
      })
      .where(eq(payrollRuns.id, run.id));

    return run.id;
  }
}
