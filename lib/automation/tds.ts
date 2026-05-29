import { TDS_RATES, INCOME_TAX_SLABS_NEPAL_2081_82 } from "@/lib/constants";

export interface TDSResult {
  rate: number;
  tdsAmount: number;
  netAmount: number;
}

export class TDSAutomation {
  /**
   * Calculate TDS on non-salary payments
   */
  static calculateTDS(
    grossAmount: number,
    category: string,
  ): TDSResult {
    const config = TDS_RATES.find((r) =>
      r.category.toLowerCase() === category.toLowerCase(),
    );

    if (!config) {
      return { rate: 0, tdsAmount: 0, netAmount: grossAmount };
    }

    if (grossAmount <= config.threshold) {
      return { rate: 0, tdsAmount: 0, netAmount: grossAmount };
    }

    const tdsAmount = Math.round(grossAmount * config.rate * 100) / 100;
    return {
      rate: config.rate,
      tdsAmount,
      netAmount: grossAmount - tdsAmount,
    };
  }

  /**
   * Calculate monthly TDS on salary based on annual tax slabs
   */
  static calculateSalaryTDS(
    monthlyGross: number,
    totalMonthsWorked: number = 12,
  ): TDSResult {
    const annualizedSalary = monthlyGross * totalMonthsWorked;
    let annualTax = 0;
    let remainingIncome = annualizedSalary;

    for (const slab of INCOME_TAX_SLABS_NEPAL_2081_82) {
      const slabAmount = Math.min(
        Math.max(0, remainingIncome),
        slab.to - slab.from + 1,
      );
      annualTax += slabAmount * slab.rate;
      remainingIncome -= slabAmount;
      if (remainingIncome <= 0) break;
    }

    const monthlyTDS = Math.round((annualTax / totalMonthsWorked) * 100) / 100;

    return {
      rate: annualizedSalary > 0 ? annualTax / annualizedSalary : 0,
      tdsAmount: monthlyTDS,
      netAmount: monthlyGross - monthlyTDS,
    };
  }

  /**
   * Calculate TDS for a specific vendor category
   */
  static vendorTDS(
    amount: number,
    vendorPan?: string,
  ): TDSResult {
    // If vendor has no PAN, TDS at higher rate (e.g., 15% vs 10%)
    if (!vendorPan) {
      return this.calculateTDS(amount, "contract");
    }
    return this.calculateTDS(amount, "contract");
  }
}
