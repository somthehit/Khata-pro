/**
 * Khata Pro Automation Engine
 *
 * Master orchestrator that coordinates all automated accounting workflows.
 * Each sub-module handles a specific domain with TypeScript-first business logic
 * backed by PostgreSQL triggers for data integrity.
 *
 * Architecture:
 * ┌─────────────────────────────────────────────────────┐
 * │                   Orchestrator                      │
 * ├──────────┬──────────┬──────────┬──────────┬─────────┤
 * │ VAT      │ TDS      │ Deprec.  │ Inventory│ Payroll │
 * │ AutoCalc │ AutoCalc │ Pool     │ FIFO/AVG │ Process │
 * ├──────────┴──────────┴──────────┴──────────┴─────────┤
 * │              Accounting Engine (JE Posting)          │
 * ├─────────────────────────────────────────────────────┤
 * │           Database Triggers (Integrity Layer)        │
 * └─────────────────────────────────────────────────────┘
 *
 * Usage:
 *   import { AutomationEngine } from "@/lib/automation";
 *   await AutomationEngine.processInvoice(invoiceData);
 */

import { VATAutomation } from "./vat";
import { TDSAutomation } from "./tds";
import { DepreciationAutomation } from "./depreciation";
import { InventoryAutomation } from "./inventory";
import { LoanAutomation } from "./loan";
import { PayrollAutomation } from "./payroll";
import { AccountingAutomation } from "./accounting";
import { BudgetAutomation } from "./budget";
import { ReportAutomation } from "./reports";

export class AutomationEngine {
  static vat = VATAutomation;
  static tds = TDSAutomation;
  static depreciation = DepreciationAutomation;
  static inventory = InventoryAutomation;
  static loans = LoanAutomation;
  static payroll = PayrollAutomation;
  static accounting = AccountingAutomation;
  static budget = BudgetAutomation;
  static reports = ReportAutomation;

  /**
   * Process a confirmed invoice end-to-end:
   * 1. Calculate VAT
   * 2. Record VAT transaction
   * 3. Post accounting entries
   * 4. Update inventory (if applicable)
   */
  static async processInvoice(params: {
    organizationId: string;
    invoiceId: string;
    items: { productId?: string; amount: number; taxCode: string; quantity: number }[];
    period: string;
    fiscalYearId: string;
    createdById: string;
  }) {
    // Step 1: Calculate VAT
    const vatCalc = VATAutomation.calculateInvoiceVAT(params.items);

    // Step 2: Record VAT transactions
    for (const item of params.items) {
      const itemVat = VATAutomation.calculateItemVAT(item.amount, item.taxCode);
      if (itemVat.vatAmount > 0) {
        await VATAutomation.recordVATTransaction({
          organizationId: params.organizationId,
          transactionType: "sales",
          transactionId: params.invoiceId,
          vatCode: item.taxCode,
          taxableAmount: itemVat.taxableAmount,
          vatAmount: itemVat.vatAmount,
          period: params.period,
          fiscalYearId: params.fiscalYearId,
        });
      }
    }

    // Step 3: Update inventory (FIFO COGS)
    for (const item of params.items) {
      if (item.productId && item.quantity > 0) {
        // TODO: Get warehouse from invoice
        // await InventoryAutomation.calculateFIFOCOGS(...)
      }
    }

    return vatCalc;
  }

  /**
   * Process a vendor payment with TDS:
   * 1. Calculate TDS
   * 2. Split payment into net + TDS
   * 3. Post accounting entries
   */
  static processPayment(params: {
    grossAmount: number;
    tdsCategory: string;
    vendorPan?: string;
  }) {
    return TDSAutomation.vendorTDS(params.grossAmount, params.vendorPan);
  }

  /**
   * End-of-year closing:
   * 1. Calculate depreciation for all pools
   * 2. Post depreciation entries
   * 3. Generate annual reports
   */
  static async runYearEndClosing(
    organizationId: string,
    fiscalYearId: string,
  ) {
    const pools = await DepreciationAutomation.calculateAllPools(
      organizationId,
      fiscalYearId,
    );

    for (const pool of pools) {
      await DepreciationAutomation.postDepreciation(
        organizationId,
        fiscalYearId,
        pool,
      );
    }

    return pools;
  }
}

export {
  VATAutomation,
  TDSAutomation,
  DepreciationAutomation,
  InventoryAutomation,
  LoanAutomation,
  PayrollAutomation,
  AccountingAutomation,
  BudgetAutomation,
  ReportAutomation,
};
