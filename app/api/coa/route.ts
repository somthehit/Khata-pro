import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { chartOfAccounts } from "@/lib/db/schema/accounting";
import { orgMembers } from "@/lib/db/schema/organization";
import { eq, and, asc } from "drizzle-orm";

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [member] = await db
      .select({ orgId: orgMembers.organizationId })
      .from(orgMembers)
      .where(and(eq(orgMembers.userId, user.id), eq(orgMembers.isActive, true)))
      .limit(1);

    if (!member) {
      return NextResponse.json({ error: "No organization found" }, { status: 404 });
    }

    const accounts = await db
      .select()
      .from(chartOfAccounts)
      .where(eq(chartOfAccounts.organizationId, member.orgId))
      .orderBy(asc(chartOfAccounts.code));

    return NextResponse.json({ accounts });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [member] = await db
      .select({ orgId: orgMembers.organizationId })
      .from(orgMembers)
      .where(and(eq(orgMembers.userId, user.id), eq(orgMembers.isActive, true)))
      .limit(1);

    if (!member) {
      return NextResponse.json({ error: "No organization found" }, { status: 404 });
    }

    const body = await request.json();
    const { code, name, nameNe, type, normalBalance, parentId, level, isActive } = body;

    if (!code || !name || !type || !normalBalance || !level) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const [existing] = await db
      .select()
      .from(chartOfAccounts)
      .where(and(eq(chartOfAccounts.organizationId, member.orgId), eq(chartOfAccounts.code, code)))
      .limit(1);

    if (existing) {
      return NextResponse.json({ error: "Account code already exists" }, { status: 409 });
    }

    const [account] = await db
      .insert(chartOfAccounts)
      .values({
        organizationId: member.orgId,
        code,
        name,
        nameNe: nameNe || null,
        type,
        normalBalance,
        parentId: parentId || null,
        level,
        isActive: isActive ?? true,
        isSystem: false,
      })
      .returning();

    return NextResponse.json({ account }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
