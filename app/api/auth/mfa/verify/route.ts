import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { mfaTokens, users } from "@/lib/db/schema/auth";
import { orgMembers, organizations } from "@/lib/db/schema/organization";
import { auditLogs } from "@/lib/db/schema/audit";
import { eq, and } from "drizzle-orm";

export async function POST(request: NextRequest) {
  try {
    const { userId, code: rawCode } = await request.json();

    if (!userId || !rawCode) {
      return NextResponse.json(
        { error: "User ID and code are required" },
        { status: 400 },
      );
    }

    const code = String(rawCode).replace(/\D/g, "");
    if (code.length !== 6) {
      return NextResponse.json(
        { error: "Code must be 6 digits" },
        { status: 400 },
      );
    }

    const [token] = await db
      .select()
      .from(mfaTokens)
      .where(
        and(eq(mfaTokens.userId, userId), eq(mfaTokens.isEnabled, true)),
      )
      .limit(1);

    if (!token) {
      return NextResponse.json(
        { error: "MFA is not configured for this account" },
        { status: 403 },
      );
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      request.headers.get("x-real-ip") ??
      "unknown";
    const userAgent = request.headers.get("user-agent") ?? "";

    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.admin.getUserById(userId);

    if (userError || !user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 },
      );
    }

    const orgData = await db
      .select({
        id: organizations.id,
        name: organizations.name,
        slug: organizations.slug,
        role: orgMembers.role,
      })
      .from(orgMembers)
      .innerJoin(
        organizations,
        eq(orgMembers.organizationId, organizations.id),
      )
      .where(
        and(eq(orgMembers.userId, userId), eq(orgMembers.isActive, true)),
      );

    const primaryOrg = orgData[0] ?? null;
    if (primaryOrg) {
      await db.insert(auditLogs).values({
        userId,
        organizationId: primaryOrg.id,
        actionType: "login_mfa_verified",
        module: "auth",
        ipAddress: ip,
        userAgent,
      });
    }

    return NextResponse.json({
      verified: true,
      user,
      organizations: orgData,
      primaryOrg,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
