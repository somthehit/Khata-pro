import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { db } from "@/lib/db";
import { users, mfaTokens } from "@/lib/db/schema/auth";
import { orgMembers, organizations } from "@/lib/db/schema/organization";
import { auditLogs } from "@/lib/db/schema/audit";
import { eq, and } from "drizzle-orm";
import { checkRateLimit } from "@/lib/utils/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      request.headers.get("x-real-ip") ??
      "unknown";

    const rateLimit = checkRateLimit(ip);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        {
          status: 429,
          headers: {
            "Retry-After": String(
              Math.ceil((rateLimit.resetAt - Date.now()) / 1000),
            ),
            "X-RateLimit-Remaining": "0",
          },
        },
      );
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase()))
      .limit(1);

    if (!user || !user.passwordHash) {
      return NextResponse.json(
        { error: "Incorrect email or password" },
        { status: 401 },
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Incorrect email or password" },
        { status: 401 },
      );
    }

    const adminClient = createAdminClient();

    if (user.emailVerified) {
      await adminClient.auth.admin
        .updateUser(user.id, { email_confirm: true })
        .catch(() => {});
    }

    const supabase = await createServerSupabaseClient();
    const { data, error: signInError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (signInError) {
      return NextResponse.json(
        { error: "Incorrect email or password" },
        { status: 401 },
      );
    }

    const [mfa] = await db
      .select()
      .from(mfaTokens)
      .where(
        and(eq(mfaTokens.userId, user.id), eq(mfaTokens.isEnabled, true)),
      )
      .limit(1);

    const mfaRequired = !!mfa;

    const userAgent = request.headers.get("user-agent") ?? "";

    await db
      .update(users)
      .set({ lastLoginAt: new Date() })
      .where(eq(users.id, user.id));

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
        and(eq(orgMembers.userId, user.id), eq(orgMembers.isActive, true)),
      );

    const primaryOrg = orgData[0] ?? null;
    if (primaryOrg) {
      await db.insert(auditLogs).values({
        userId: user.id,
        organizationId: primaryOrg.id,
        actionType: "login",
        module: "auth",
        ipAddress: ip,
        userAgent,
      });
    }

    return NextResponse.json({
      user: data.user,
      session: data.session,
      mfaRequired,
      organizations: orgData,
      primaryOrg,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
