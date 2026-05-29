import { db } from "@/lib/db";
import { budgets, budgetLines, chartOfAccounts, journalItems, journalEntries } from "@/lib/db/schema";
import { and, eq, sql } from "drizzle-orm";

export interface BudgetVsActual {
  accountId: string;
  accountName: string;
  budgetAmount: number;
  actualAmount: number;
  variance: number;
  variancePercent: number;
  utilizationPercent: number;
  alertLevel: "green" | "yellow" | "orange" | "red" | "blue";
}

export class BudgetAutomation {
  /**
   * Get budget vs actual for a specific budget
   */
  static async getBudgetVsActual(
    budgetId: string,
  ): Promise<BudgetVsActual[]> {
    const budget = await db
      .select()
      .from(budgets)
      .where(eq(budgets.id, budgetId))
      .then((r) => r[0]);

    if (!budget) throw new Error("Budget not found");

    const lines = await db
      .select({
        accountId: budgetLines.accountId,
        budgetAmount: budgetLines.annualAmount,
        accountName: chartOfAccounts.name,
        accountType: chartOfAccounts.type,
        normalBalance: chartOfAccounts.normalBalance,
      })
      .from(budgetLines)
      .innerJoin(
        chartOfAccounts,
        eq(budgetLines.accountId, chartOfAccounts.id),
      )
      .where(eq(budgetLines.budgetId, budgetId));

    const results: BudgetVsActual[] = [];

    for (const line of lines) {
      // Get actual spending for this account
      const actual = await db
        .select({
          total: sql<number>`
            COALESCE(SUM(
              CASE
                WHEN ${line.normalBalance === "debit" ? sql`CAST(ji.debit AS NUMERIC)` : sql`CAST(ji.credit AS NUMERIC)`}
                ELSE 0
              END
            ), 0)
          `,
        })
        .from(journalItems)
        .innerJoin(
          journalEntries,
          and(
            eq(journalItems.journalEntryId, journalEntries.id),
            eq(journalEntries.organizationId, budget.organizationId),
            eq(journalEntries.isPosted, true),
          ),
        )
        .where(eq(journalItems.accountId, line.accountId));

      const actualAmount = Number(actual[0]?.total) || 0;
      const budgetAmount = Number(line.budgetAmount) || 0;
      const variance = budgetAmount - actualAmount;
      const variancePercent = budgetAmount > 0
        ? Math.round((variance / budgetAmount) * 100 * 100) / 100
        : 0;
      const utilizationPercent = budgetAmount > 0
        ? Math.round((actualAmount / budgetAmount) * 100 * 100) / 100
        : 0;

      let alertLevel: BudgetVsActual["alertLevel"] = "green";
      if (actualAmount > budgetAmount) alertLevel = "red";
      else if (utilizationPercent >= 95) alertLevel = "orange";
      else if (utilizationPercent >= 80) alertLevel = "yellow";
      else if (actualAmount < budgetAmount * 0.5) alertLevel = "blue";

      results.push({
        accountId: line.accountId,
        accountName: line.accountName,
        budgetAmount,
        actualAmount,
        variance,
        variancePercent,
        utilizationPercent,
        alertLevel,
      });
    }

    return results;
  }

  /**
   * Check if purchase would exceed budget
   */
  static async checkBudgetAvailability(
    budgetId: string,
    accountId: string,
    proposedAmount: number,
  ): Promise<{
    available: boolean;
    currentUtilization: number;
    proposedUtilization: number;
    remainingBudget: number;
  }> {
    const results = await this.getBudgetVsActual(budgetId);
    const line = results.find((r) => r.accountId === accountId);

    if (!line) {
      return { available: true, currentUtilization: 0, proposedUtilization: 0, remainingBudget: Infinity };
    }

    const remainingBudget = line.budgetAmount - line.actualAmount;
    const proposedUtilization = line.budgetAmount > 0
      ? Math.round(((line.actualAmount + proposedAmount) / line.budgetAmount) * 100)
      : 0;

    return {
      available: proposedAmount <= remainingBudget,
      currentUtilization: line.utilizationPercent,
      proposedUtilization,
      remainingBudget,
    };
  }
}
