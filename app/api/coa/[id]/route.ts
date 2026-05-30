import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { chartOfAccounts } from "@/lib/db/schema/accounting";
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

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { orgId } = await getUserOrg();
    const { id } = await params;

    const [existing] = await db
      .select()
      .from(chartOfAccounts)
      .where(and(eq(chartOfAccounts.id, id), eq(chartOfAccounts.organizationId, orgId)))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    if (existing.isSystem) {
      return NextResponse.json({ error: "Cannot edit system accounts" }, { status: 403 });
    }

    const body = await request.json();
    const { code, name, nameNe, isActive } = body;

    if (code && code !== existing.code) {
      const [dup] = await db
        .select()
        .from(chartOfAccounts)
        .where(and(eq(chartOfAccounts.organizationId, orgId), eq(chartOfAccounts.code, code)))
        .limit(1);

      if (dup) {
        return NextResponse.json({ error: "Account code already exists" }, { status: 409 });
      }
    }

    const [updated] = await db
      .update(chartOfAccounts)
      .set({
        ...(code !== undefined && { code }),
        ...(name !== undefined && { name }),
        ...(nameNe !== undefined && { nameNe }),
        ...(isActive !== undefined && { isActive }),
      })
      .where(eq(chartOfAccounts.id, id))
      .returning();

    return NextResponse.json({ account: updated });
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
      .from(chartOfAccounts)
      .where(and(eq(chartOfAccounts.id, id), eq(chartOfAccounts.organizationId, orgId)))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    if (existing.isSystem) {
      return NextResponse.json({ error: "Cannot delete system accounts" }, { status: 403 });
    }

    const [child] = await db
      .select({ id: chartOfAccounts.id })
      .from(chartOfAccounts)
      .where(and(eq(chartOfAccounts.organizationId, orgId), eq(chartOfAccounts.parentId, id)))
      .limit(1);

    if (child) {
      return NextResponse.json({ error: "Cannot delete account with child accounts" }, { status: 409 });
    }

    await db
      .delete(chartOfAccounts)
      .where(eq(chartOfAccounts.id, id));

    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
