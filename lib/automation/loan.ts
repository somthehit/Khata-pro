export interface EMISchedule {
  installmentNo: number;
  dueDate: Date;
  principalAmount: number;
  interestAmount: number;
  totalAmount: number;
  outstandingBalance: number;
}

export class LoanAutomation {
  /**
   * Calculate EMI using Reducing Balance Method
   * Standard formula: EMI = P × r × (1+r)^n / ((1+r)^n - 1)
   */
  static calculateEMI(
    principal: number,
    annualRate: number,
    tenureMonths: number,
  ): { emiAmount: number; totalInterest: number; totalPayment: number } {
    const monthlyRate = annualRate / 12 / 100;
    let emi: number;

    if (monthlyRate === 0) {
      emi = principal / tenureMonths;
    } else {
      const factor = Math.pow(1 + monthlyRate, tenureMonths);
      emi = (principal * monthlyRate * factor) / (factor - 1);
    }

    const totalPayment = emi * tenureMonths;
    const totalInterest = totalPayment - principal;

    return {
      emiAmount: Math.round(emi * 100) / 100,
      totalInterest: Math.round(totalInterest * 100) / 100,
      totalPayment: Math.round(totalPayment * 100) / 100,
    };
  }

  /**
   * Generate full amortization schedule
   */
  static generateAmortizationSchedule(
    principal: number,
    annualRate: number,
    tenureMonths: number,
    disbursementDate: Date = new Date(),
  ): EMISchedule[] {
    const { emiAmount } = this.calculateEMI(principal, annualRate, tenureMonths);
    const monthlyRate = annualRate / 12 / 100;
    const schedule: EMISchedule[] = [];
    let balance = principal;

    for (let i = 1; i <= tenureMonths; i++) {
      const interestAmount = balance * monthlyRate;
      const principalAmount = emiAmount - interestAmount;
      balance = Math.max(0, balance - principalAmount);

      const dueDate = new Date(disbursementDate);
      dueDate.setMonth(dueDate.getMonth() + i);

      schedule.push({
        installmentNo: i,
        dueDate,
        principalAmount: Math.round(principalAmount * 100) / 100,
        interestAmount: Math.round(interestAmount * 100) / 100,
        totalAmount: Math.round(emiAmount * 100) / 100,
        outstandingBalance: Math.round(balance * 100) / 100,
      });
    }

    return schedule;
  }

  /**
   * Calculate flat rate interest (simpler method)
   */
  static calculateFlatInterest(
    principal: number,
    annualRate: number,
    tenureMonths: number,
  ): { totalInterest: number; monthlyPrincipal: number; monthlyInterest: number } {
    const totalInterest = (principal * annualRate * tenureMonths) / (12 * 100);
    return {
      totalInterest: Math.round(totalInterest * 100) / 100,
      monthlyPrincipal: Math.round((principal / tenureMonths) * 100) / 100,
      monthlyInterest: Math.round((totalInterest / tenureMonths) * 100) / 100,
    };
  }

  /**
   * Calculate daily simple interest (for flexible/overdraft loans)
   */
  static calculateDailyInterest(
    principal: number,
    annualRate: number,
    days: number,
  ): number {
    const interest = (principal * annualRate * days) / (365 * 100);
    return Math.round(interest * 100) / 100;
  }

  /**
   * Calculate penal interest on overdue loans
   */
  static calculatePenalInterest(
    overdueAmount: number,
    penalRate: number,
    overdueDays: number,
  ): number {
    const interest = (overdueAmount * penalRate * overdueDays) / (365 * 100);
    return Math.round(interest * 100) / 100;
  }
}
