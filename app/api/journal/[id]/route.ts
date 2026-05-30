import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { journalEntries, journalItems, chartOfAccounts } from "@/lib/db/schema/accounting";
import { orgMembers } from "@/lib/db/schema/organization";
import { eq, and } from "drizzle-orm";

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

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { orgId } = await getUserOrg();
    const { id } = await params;

    const [entry] = await db
      .select()
      .from(journalEntries)
      .where(and(eq(journalEntries.id, id), eq(journalEntries.organizationId, orgId)))
      .limit(1);

    if (!entry) {
      return NextResponse.json({ error: "Journal entry not found" }, { status: 404 });
    }

    const items = await db
      .select({
        id: journalItems.id,
        journalEntryId: journalItems.journalEntryId,
        accountId: journalItems.accountId,
        debit: journalItems.debit,
        credit: journalItems.credit,
        narration: journalItems.narration,
        accountCode: chartOfAccounts.code,
        accountName: chartOfAccounts.name,
        accountNameNe: chartOfAccounts.nameNe,
      })
      .from(journalItems)
      .innerJoin(chartOfAccounts, eq(journalItems.accountId, chartOfAccounts.id))
      .where(eq(journalItems.journalEntryId, id));

    return NextResponse.json({ entry: { ...entry, items } });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { orgId, userId } = await getUserOrg();
    const { id } = await params;

    const [existing] = await db
      .select()
      .from(journalEntries)
      .where(and(eq(journalEntries.id, id), eq(journalEntries.organizationId, orgId)))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Journal entry not found" }, { status: 404 });
    }

    if (existing.status !== "draft") {
      return NextResponse.json({ error: "Only draft entries can be edited" }, { status: 403 });
    }

    const body = await request.json();
    const { entryDate, entryDateAd, transactionType, reference, narration, narrationNe, status } = body;

    const [updated] = await db
      .update(journalEntries)
      .set({
        ...(entryDate !== undefined && { entryDate }),
        ...(entryDateAd !== undefined && { entryDateAd: new Date(entryDateAd) }),
        ...(transactionType !== undefined && { transactionType }),
        ...(reference !== undefined && { reference }),
        ...(narration !== undefined && { narration }),
        ...(narrationNe !== undefined && { narrationNe }),
        ...(status !== undefined && { status }),
      })
      .where(eq(journalEntries.id, id))
      .returning();

    return NextResponse.json({ entry: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { orgId } = await getUserOrg();
    const { id } = await params;

    const [existing] = await db
      .select()
      .from(journalEntries)
      .where(and(eq(journalEntries.id, id), eq(journalEntries.organizationId, orgId)))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Journal entry not found" }, { status: 404 });
    }

    if (existing.status !== "draft" && existing.status !== "pending") {
      return NextResponse.json({ error: "Only draft or pending entries can be deleted" }, { status: 403 });
    }

    await db.delete(journalItems).where(eq(journalItems.journalEntryId, id));
    await db.delete(journalEntries).where(eq(journalEntries.id, id));

    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
