import { db } from "@/lib/db";
import { journalItems, journalEntries, depreciationEntries, chartOfAccounts } from "@/lib/db/schema";
import { and, eq, sql } from "drizzle-orm";

export interface TrialBalanceRow {
  accountCode: string;
  accountName: string;
  type: string;
  debit: number;
  credit: number;
  balance: number;
}

export interface BalanceSheetSection {
  label: string;
  accounts: { name: string; amount: number }[];
  total: number;
}

export class ReportAutomation {
  /**
   * Generate Trial Balance
   */
  static async getTrialBalance(
    organizationId: string,
    fiscalYearId?: string,
  ): Promise<TrialBalanceRow[]> {
    const conditions = and(
      eq(journalEntries.organizationId, organizationId),
      eq(journalEntries.isPosted, true),
      ...(fiscalYearId ? [eq(journalEntries.fiscalYearId, fiscalYearId)] : []),
    );

    const rows = await db
      .select({
        accountId: chartOfAccounts.id,
        accountCode: chartOfAccounts.code,
        accountName: chartOfAccounts.name,
        type: chartOfAccounts.type,
        normalBalance: chartOfAccounts.normalBalance,
        debit: sql<number>`COALESCE(SUM(CAST(ji.debit AS NUMERIC)), 0)`,
        credit: sql<number>`COALESCE(SUM(CAST(ji.credit AS NUMERIC)), 0)`,
      })
      .from(chartOfAccounts)
      .leftJoin(journalItems, eq(journalItems.accountId, chartOfAccounts.id))
      .leftJoin(
        journalEntries,
        and(eq(journalItems.journalEntryId, journalEntries.id), conditions),
      )
      .groupBy(chartOfAccounts.id, chartOfAccounts.code, chartOfAccounts.name, chartOfAccounts.type, chartOfAccounts.normalBalance)
      .orderBy(chartOfAccounts.code);

    return rows.map((row) => ({
      accountCode: row.accountCode,
      accountName: row.accountName,
      type: row.type,
      debit: row.debit,
      credit: row.credit,
      balance:
        row.normalBalance === "debit"
          ? row.debit - row.credit
          : row.credit - row.debit,
    }));
  }

  /**
   * Generate Balance Sheet (Statement of Financial Position)
   */
  static async getBalanceSheet(
    organizationId: string,
    fiscalYearId?: string,
  ): Promise<{
    nonCurrentAssets: BalanceSheetSection;
    currentAssets: BalanceSheetSection;
    equity: BalanceSheetSection;
    nonCurrentLiabilities: BalanceSheetSection;
    currentLiabilities: BalanceSheetSection;
  }> {
    const trialBalance = await this.getTrialBalance(organizationId, fiscalYearId);

    const isAsset = (t: string) => t === "asset";
    const isLiability = (t: string) => t === "liability";
    const isEquity = (t: string) => t === "equity";
    const isCurrentAsset = (c: string) =>
      c.startsWith("11"); // 1100-1199 = Current Assets
    const isCurrentLiability = (c: string) =>
      c.startsWith("21"); // 2100-2199 = Current Liabilities

    const groupAccounts = (
      label: string,
      filter: (row: TrialBalanceRow) => boolean,
    ): BalanceSheetSection => {
      const filtered = trialBalance.filter(filter);
      return {
        label,
        accounts: filtered.map((r) => ({ name: r.accountName, amount: Math.abs(r.balance) })),
        total: filtered.reduce((s, r) => s + Math.abs(r.balance), 0),
      };
    };

    return {
      nonCurrentAssets: groupAccounts("Non-Current Assets",
        (r) => isAsset(r.type) && !isCurrentAsset(r.accountCode),
      ),
      currentAssets: groupAccounts("Current Assets",
        (r) => isAsset(r.type) && isCurrentAsset(r.accountCode),
      ),
      equity: groupAccounts("Equity", (r) => isEquity(r.type)),
      nonCurrentLiabilities: groupAccounts("Non-Current Liabilities",
        (r) => isLiability(r.type) && !isCurrentLiability(r.accountCode),
      ),
      currentLiabilities: groupAccounts("Current Liabilities",
        (r) => isLiability(r.type) && isCurrentLiability(r.accountCode),
      ),
    };
  }

  /**
   * Generate Profit & Loss Statement
   */
  static async getProfitLoss(
    organizationId: string,
    fiscalYearId?: string,
  ): Promise<{
    revenue: { accounts: { name: string; amount: number }[]; total: number };
    expenses: { accounts: { name: string; amount: number }[]; total: number };
    grossProfit: number;
    netProfit: number;
  }> {
    const trialBalance = await this.getTrialBalance(organizationId, fiscalYearId);

    const revenue = trialBalance.filter((r) => r.type === "income");
    const expenses = trialBalance.filter((r) => r.type === "expense");

    return {
      revenue: {
        accounts: revenue.map((r) => ({ name: r.accountName, amount: r.balance })),
        total: revenue.reduce((s, r) => s + r.balance, 0),
      },
      expenses: {
        accounts: expenses.map((r) => ({ name: r.accountName, amount: Math.abs(r.balance) })),
        total: expenses.reduce((s, r) => s + Math.abs(r.balance), 0),
      },
      grossProfit: revenue.reduce((s, r) => s + r.balance, 0),
      netProfit:
        revenue.reduce((s, r) => s + r.balance, 0) -
        expenses.reduce((s, r) => s + Math.abs(r.balance), 0),
    };
  }

  /**
   * Get depreciation schedule report
   */
  static async getDepreciationSchedule(
    organizationId: string,
  ): Promise<{
    totalOpeningWdv: number;
    totalDepreciation: number;
    totalClosingWdv: number;
    pools: string[];
  }> {
    const entries = await db
      .select()
      .from(depreciationEntries)
      .where(eq(depreciationEntries.organizationId, organizationId));

    const poolSet = new Set<string>();
    let totalOpeningWdv = 0;
    let totalDepreciation = 0;
    let totalClosingWdv = 0;

    for (const entry of entries) {
      poolSet.add(entry.pool);
      totalOpeningWdv += Number(entry.openingWdv);
      totalDepreciation += Number(entry.depreciationAmount);
      totalClosingWdv += Number(entry.closingWdv);
    }

    return {
      totalOpeningWdv,
      totalDepreciation,
      totalClosingWdv,
      pools: Array.from(poolSet),
    };
  }
}
