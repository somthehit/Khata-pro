import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { journalEntries, journalItems, chartOfAccounts } from "@/lib/db/schema/accounting";
import { orgMembers, fiscalYears } from "@/lib/db/schema/organization";
import { eq, and, desc, asc, like, or, sql, inArray, type SQL } from "drizzle-orm";

async function getUserOrg() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const [member] = await db
    .select({ orgId: orgMembers.organizationId })
    .from(orgMembers)
    .where(and(eq(orgMembers.userId, user.id), eq(orgMembers.isActive, true)))
    .limit(1);

  if (!member) throw new Error("No organization found");
  return { userId: user.id, orgId: member.orgId };
}

export async function GET(request: Request) {
  try {
    const { orgId } = await getUserOrg();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const type = searchParams.get("type");
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = (page - 1) * limit;

    const conditions: (SQL | undefined)[] = [eq(journalEntries.organizationId, orgId)];

    if (search) {
      conditions.push(
        or(
          like(journalEntries.entryNumber, `%${search}%`),
          like(journalEntries.narration, `%${search}%`),
          like(journalEntries.reference, `%${search}%`),
        ),
      );
    }
    if (type && type !== "all") {
      conditions.push(eq(journalEntries.transactionType, type));
    }
    if (status && status !== "all") {
      conditions.push(eq(journalEntries.status, status));
    }

    const where = and(...conditions);

    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(journalEntries)
      .where(where);

    const entries = await db
      .select({
        id: journalEntries.id,
        entryNumber: journalEntries.entryNumber,
        entryDate: journalEntries.entryDate,
        entryDateAd: journalEntries.entryDateAd,
        transactionType: journalEntries.transactionType,
        reference: journalEntries.reference,
        narration: journalEntries.narration,
        status: journalEntries.status,
        isPosted: journalEntries.isPosted,
        createdAt: journalEntries.createdAt,
        createdById: journalEntries.createdById,
      })
      .from(journalEntries)
      .where(where)
      .orderBy(desc(journalEntries.entryDateAd), desc(journalEntries.createdAt))
      .limit(limit)
      .offset(offset);

    const entryIds = entries.map((e) => e.id);
    const items = entryIds.length > 0
      ? await db
          .select({
            id: journalItems.id,
            journalEntryId: journalItems.journalEntryId,
            accountId: journalItems.accountId,
            debit: journalItems.debit,
            credit: journalItems.credit,
            narration: journalItems.narration,
            accountCode: chartOfAccounts.code,
            accountName: chartOfAccounts.name,
          })
          .from(journalItems)
          .innerJoin(chartOfAccounts, eq(journalItems.accountId, chartOfAccounts.id))
          .where(inArray(journalItems.journalEntryId, entryIds))
      : [];

    const itemsByEntry = items.reduce(
      (acc, item) => {
        if (!acc[item.journalEntryId]) acc[item.journalEntryId] = [];
        acc[item.journalEntryId].push(item);
        return acc;
      },
      {} as Record<string, typeof items>,
    );

    const entriesWithTotals = entries.map((entry) => {
      const entryItems = itemsByEntry[entry.id] || [];
      const totalDebit = entryItems.reduce((s, i) => s + Number(i.debit), 0);
      const totalCredit = entryItems.reduce((s, i) => s + Number(i.credit), 0);
      return { ...entry, items: entryItems, totalDebit, totalCredit };
    });

    return NextResponse.json({
      entries: entriesWithTotals,
      total: Number(count),
      page,
      limit,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { orgId, userId } = await getUserOrg();
    const body = await request.json();
    const { entryDate, entryDateAd, transactionType, reference, narration, narrationNe, chequeNo, items } = body;

    if (!entryDate || !entryDateAd || !transactionType) {
      return NextResponse.json({ error: "Date and transaction type are required" }, { status: 400 });
    }
    if (!items || items.length < 2) {
      return NextResponse.json({ error: "At least two journal lines required" }, { status: 400 });
    }

    let totalDebit = 0;
    let totalCredit = 0;
    for (const item of items) {
      if (!item.accountId) {
        return NextResponse.json({ error: "Each line must have an account" }, { status: 400 });
      }
      const d = Number(item.debit) || 0;
      const c = Number(item.credit) || 0;
      totalDebit += d;
      totalCredit += c;
    }
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      return NextResponse.json({ error: "Debit and credit must be equal" }, { status: 400 });
    }

    const [activeFy] = await db
      .select()
      .from(fiscalYears)
      .where(and(eq(fiscalYears.organizationId, orgId), eq(fiscalYears.isActive, true)))
      .limit(1);

    if (!activeFy) {
      return NextResponse.json({ error: "No active fiscal year" }, { status: 400 });
    }

    const prefix = transactionType === "payment" ? "PMT"
      : transactionType === "receipt" ? "RCT"
      : transactionType === "contra" ? "CTR"
      : transactionType === "sales" ? "SAL"
      : transactionType === "purchase" ? "PUR"
      : "JRN";

    const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(journalEntries)
      .where(and(
        eq(journalEntries.organizationId, orgId),
        like(journalEntries.entryNumber, `${prefix}-${today}-%`),
      ));
    const seq = String(Number(countResult[0]?.count || 0) + 1).padStart(3, "0");
    const entryNumber = `${prefix}-${today}-${seq}`;

    const [entry] = await db
      .insert(journalEntries)
      .values({
        organizationId: orgId,
        fiscalYearId: activeFy.id,
        entryNumber,
        entryDate,
        entryDateAd: new Date(entryDateAd),
        transactionType,
        reference: reference || null,
        narration: narration || null,
        narrationNe: narrationNe || null,
        chequeNo: chequeNo || null,
        isPosted: true,
        status: "approved",
        createdById: userId,
      })
      .returning();

    const insertedItems = await db
      .insert(journalItems)
      .values(
        items.map((item: { accountId: string; debit?: string; credit?: string; narration?: string }) => ({
          journalEntryId: entry.id,
          accountId: item.accountId,
          debit: item.debit || "0",
          credit: item.credit || "0",
          narration: item.narration || null,
        })),
      )
      .returning();

    return NextResponse.json({ entry: { ...entry, items: insertedItems } }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
