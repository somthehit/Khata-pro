import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { customers } from "@/lib/db/schema/invoice";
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
      .from(customers)
      .where(and(eq(customers.id, id), eq(customers.organizationId, orgId)))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    const body = await request.json();
    const { name, nameNe, email, phone, pan, vatNumber, address, creditLimit, paymentTerms, isActive } = body;

    const [updated] = await db
      .update(customers)
      .set({
        ...(name !== undefined && { name }),
        ...(nameNe !== undefined && { nameNe }),
        ...(email !== undefined && { email }),
        ...(phone !== undefined && { phone }),
        ...(pan !== undefined && { pan }),
        ...(vatNumber !== undefined && { vatNumber }),
        ...(address !== undefined && { address }),
        ...(creditLimit !== undefined && { creditLimit: String(creditLimit) }),
        ...(paymentTerms !== undefined && { paymentTerms }),
        ...(isActive !== undefined && { isActive }),
      })
      .where(eq(customers.id, id))
      .returning();

    return NextResponse.json({ customer: updated });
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
      .from(customers)
      .where(and(eq(customers.id, id), eq(customers.organizationId, orgId)))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    await db.delete(customers).where(eq(customers.id, id));
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
