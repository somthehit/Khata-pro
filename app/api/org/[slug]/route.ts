import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { organizations, orgMembers, fiscalYears, orgSettings } from "@/lib/db/schema/organization";
import { eq, and } from "drizzle-orm";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { slug } = await params;

    const [org] = await db
      .select()
      .from(organizations)
      .where(eq(organizations.slug, slug))
      .limit(1);

    if (!org) {
      return NextResponse.json({ error: "Organization not found" }, { status: 404 });
    }

    const [member] = await db
      .select()
      .from(orgMembers)
      .where(
        and(
          eq(orgMembers.organizationId, org.id),
          eq(orgMembers.userId, user.id),
          eq(orgMembers.isActive, true),
        ),
      )
      .limit(1);

    if (!member) {
      return NextResponse.json({ error: "Not a member of this organization" }, { status: 403 });
    }

    const [fy] = await db
      .select()
      .from(fiscalYears)
      .where(
        and(
          eq(fiscalYears.organizationId, org.id),
          eq(fiscalYears.isActive, true),
        ),
      )
      .limit(1);

    const [settings] = await db
      .select()
      .from(orgSettings)
      .where(eq(orgSettings.organizationId, org.id))
      .limit(1);

    return NextResponse.json({
      organization: {
        id: org.id,
        name: org.name,
        slug: org.slug,
        pan: org.pan,
        email: org.email,
        phone: org.phone,
        address: org.address,
        organizationType: org.organizationType,
        logoUrl: org.logoUrl,
      },
      fiscalYear: fy ?? null,
      settings: settings ?? null,
      member: {
        role: member.role,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
