import { db } from "@/lib/db";
import { journalEntries, journalItems, chartOfAccounts } from "@/lib/db/schema";
import { and, eq, sql } from "drizzle-orm";

export interface JournalLine {
  accountId: string;
  debit?: number;
  credit?: number;
  narration?: string;
}

export interface JournalInput {
  organizationId: string;
  branchId?: string;
  fiscalYearId: string;
  entryDate: string;
  transactionType: string;
  narration?: string;
  reference?: string;
  costCenterId?: string;
  createdById: string;
  items: JournalLine[];
}

export class AccountingAutomation {
  /**
   * Validate journal entry is balanced
   */
  static validateBalanced(items: JournalLine[]): {
    valid: boolean;
    totalDebit: number;
    totalCredit: number;
    difference: number;
  } {
    const totalDebit = items.reduce((sum, item) => sum + (item.debit || 0), 0);
    const totalCredit = items.reduce((sum, item) => sum + (item.credit || 0), 0);

    return {
      valid: Math.abs(totalDebit - totalCredit) < 0.01,
      totalDebit: Math.round(totalDebit * 100) / 100,
      totalCredit: Math.round(totalCredit * 100) / 100,
      difference: Math.round((totalDebit - totalCredit) * 100) / 100,
    };
  }

  /**
   * Create and post a journal entry
   */
  static async postJournalEntry(input: JournalInput): Promise<string> {
    // Validate
    const balance = this.validateBalanced(input.items);
    if (!balance.valid) {
      throw new Error(
        `Unbalanced entry: Debits (${balance.totalDebit}) != Credits (${balance.totalCredit})`,
      );
    }

    // Create entry
    const values: typeof journalEntries.$inferInsert = {
      organizationId: input.organizationId,
      fiscalYearId: input.fiscalYearId,
      entryDate: input.entryDate,
      entryDateAd: new Date(),
      transactionType: input.transactionType,
      createdById: input.createdById,
      isPosted: true,
      status: "approved",
    };
    if (input.branchId) values.branchId = input.branchId;
    if (input.narration) values.narration = input.narration;
    if (input.reference) values.reference = input.reference;
    if (input.costCenterId) values.costCenterId = input.costCenterId;

    const [entry] = await db
      .insert(journalEntries)
      .values(values)
      .returning({ id: journalEntries.id });

    // Create items
    for (const item of input.items) {
      await db.insert(journalItems).values({
        journalEntryId: entry.id,
        accountId: item.accountId,
        debit: item.debit?.toString(),
        credit: item.credit?.toString(),
        narration: item.narration,
      });
    }

    return entry.id;
  }

  /**
   * Reverse a journal entry
   */
  static async reverseEntry(
    entryId: string,
    reason: string,
    reversedById: string,
  ): Promise<string> {
    const original = await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.id, entryId))
      .then((r) => r[0]);

    if (!original) throw new Error("Journal entry not found");
    if (original.isReversal) throw new Error("Cannot reverse a reversal");

    const items = await db
      .select()
      .from(journalItems)
      .where(eq(journalItems.journalEntryId, entryId));

    // Create reversal (swap debits and credits)
    const reversalItems: JournalLine[] = items.map((item) => ({
      accountId: item.accountId,
      debit: Number(item.credit) || undefined,
      credit: Number(item.debit) || undefined,
      narration: `Reversal: ${item.narration || original.narration}`,
    }));

    const reversalId = await this.postJournalEntry({
      organizationId: original.organizationId,
      branchId: original.branchId ?? undefined,
      fiscalYearId: original.fiscalYearId,
      entryDate: original.entryDate,
      transactionType: original.transactionType,
      narration: `Reversal of ${original.entryNumber ?? original.id}: ${reason}`,
      reference: original.entryNumber ?? undefined,
      createdById: reversedById,
      items: reversalItems,
    });

    // Mark original as reversed
    await db
      .update(journalEntries)
      .set({ isReversal: true, reversalOfId: reversalId })
      .where(eq(journalEntries.id, entryId));

    return reversalId;
  }

  /**
   * Get account balance
   */
  static async getAccountBalance(
    organizationId: string,
    accountId: string,
  ): Promise<number> {
    const result = await db
      .select({
        totalDebit: sql<number>`COALESCE(SUM(CAST(ji.debit AS NUMERIC)), 0)`,
        totalCredit: sql<number>`COALESCE(SUM(CAST(ji.credit AS NUMERIC)), 0)`,
      })
      .from(journalItems)
      .innerJoin(
        journalEntries,
        and(
          eq(journalItems.journalEntryId, journalEntries.id),
          eq(journalEntries.organizationId, organizationId),
          eq(journalEntries.isPosted, true),
        ),
      )
      .where(eq(journalItems.accountId, accountId));

    const { totalDebit, totalCredit } = result[0] || { totalDebit: 0, totalCredit: 0 };

    const account = await db
      .select({ normalBalance: chartOfAccounts.normalBalance })
      .from(chartOfAccounts)
      .where(eq(chartOfAccounts.id, accountId))
      .then((r) => r[0]);

    if (!account) return 0;

    return account.normalBalance === "debit"
      ? totalDebit - totalCredit
      : totalCredit - totalDebit;
  }
}
