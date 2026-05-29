import { db } from "@/lib/db";
import { vatTransactions, vatReturns } from "@/lib/db/schema";
import { and, eq, sql } from "drizzle-orm";
import { VAT_RATE } from "@/lib/constants";

export class VATAutomation {
  /**
   * Calculate VAT for a single invoice item
   */
  static calculateItemVAT(amount: number, taxCode: string): {
    vatAmount: number;
    taxableAmount: number;
  } {
    switch (taxCode) {
      case "S":
        return {
          taxableAmount: amount,
          vatAmount: Math.round(amount * VAT_RATE * 100) / 100,
        };
      case "Z":
      case "E":
        return { taxableAmount: amount, vatAmount: 0 };
      default:
        return { taxableAmount: amount, vatAmount: 0 };
    }
  }

  /**
   * Calculate total VAT for an invoice
   */
  static calculateInvoiceVAT(items: { amount: number; taxCode: string }[]): {
    taxableAmount: number;
    vatAmount: number;
    exemptAmount: number;
  } {
    let taxableAmount = 0;
    let vatAmount = 0;
    let exemptAmount = 0;

    for (const item of items) {
      if (item.taxCode === "S") {
        taxableAmount += item.amount;
        vatAmount += Math.round(item.amount * VAT_RATE * 100) / 100;
      } else if (item.taxCode === "E") {
        exemptAmount += item.amount;
      }
      // Zero-rated: tracked but no VAT
    }

    return { taxableAmount, vatAmount, exemptAmount };
  }

  /**
   * Record VAT transaction from invoice
   */
  static async recordVATTransaction(params: {
    organizationId: string;
    transactionType: "sales" | "purchase";
    transactionId: string;
    vatCode: string;
    taxableAmount: number;
    vatAmount: number;
    period: string;
    fiscalYearId: string;
  }) {
    await db.insert(vatTransactions).values({
      organizationId: params.organizationId,
      transactionType: params.transactionType,
      transactionId: params.transactionId,
      vatCode: params.vatCode,
      taxableAmount: params.taxableAmount.toString(),
      vatRate: VAT_RATE.toString(),
      vatAmount: params.vatAmount.toString(),
      period: params.period,
      fiscalYearId: params.fiscalYearId,
    });
  }

  /**
   * Generate VAT-09 return data
   */
  static async generateVAT09Return(
    organizationId: string,
    period: string,
  ) {
    const result = await db
      .select({
        totalSales: sql<number>`COALESCE(SUM(CASE WHEN transaction_type = 'sales' THEN taxable_amount ELSE 0 END), 0)`,
        totalSalesVat: sql<number>`COALESCE(SUM(CASE WHEN transaction_type = 'sales' THEN vat_amount ELSE 0 END), 0)`,
        totalPurchases: sql<number>`COALESCE(SUM(CASE WHEN transaction_type = 'purchase' THEN taxable_amount ELSE 0 END), 0)`,
        totalPurchaseVat: sql<number>`COALESCE(SUM(CASE WHEN transaction_type = 'purchase' THEN vat_amount ELSE 0 END), 0)`,
      })
      .from(vatTransactions)
      .where(
        and(
          eq(vatTransactions.organizationId, organizationId),
          eq(vatTransactions.period, period),
        ),
      );

    const row = result[0];
    return {
      ...row,
      netVatPayable: (row?.totalSalesVat ?? 0) - (row?.totalPurchaseVat ?? 0),
    };
  }

  /**
   * Post monthly VAT return
   */
  static async postVATReturn(
    organizationId: string,
    period: string,
    fiscalYearId: string,
  ): Promise<string> {
    const data = await this.generateVAT09Return(organizationId, period);

    const [result] = await db
      .insert(vatReturns)
      .values({
        organizationId,
        period,
        fiscalYearId,
        totalSales: data.totalSales.toString(),
        totalSalesVat: data.totalSalesVat.toString(),
        totalPurchases: data.totalPurchases.toString(),
        totalPurchaseVat: data.totalPurchaseVat.toString(),
        netVatPayable: data.netVatPayable.toString(),
        status: "draft",
      })
      .returning({ id: vatReturns.id });

    return result.id;
  }
}
