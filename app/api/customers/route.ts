import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { customers } from "@/lib/db/schema/invoice";
import { orgMembers } from "@/lib/db/schema/organization";
import { eq, and, asc, like, or, sql } from "drizzle-orm";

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

    let query = db
      .select()
      .from(customers)
      .where(eq(customers.organizationId, orgId));

    if (search) {
      query = db
        .select()
        .from(customers)
        .where(
          and(
            eq(customers.organizationId, orgId),
            or(
              like(customers.name, `%${search}%`),
              like(customers.phone, `%${search}%`),
              like(customers.pan, `%${search}%`),
              like(customers.email, `%${search}%`),
            ),
          ),
        );
    }

    const result = await query.orderBy(asc(customers.name));
    return NextResponse.json({ customers: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { orgId } = await getUserOrg();
    const body = await request.json();
    const { name, nameNe, email, phone, pan, vatNumber, address, creditLimit, paymentTerms, isActive } = body;

    if (!name) {
      return NextResponse.json({ error: "Customer name is required" }, { status: 400 });
    }

    const [customer] = await db
      .insert(customers)
      .values({
        organizationId: orgId,
        name,
        nameNe: nameNe || null,
        email: email || null,
        phone: phone || null,
        pan: pan || null,
        vatNumber: vatNumber || null,
        address: address || null,
        creditLimit: creditLimit || "0",
        paymentTerms: paymentTerms ?? 30,
        isActive: isActive ?? true,
      })
      .returning();

    return NextResponse.json({ customer }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
