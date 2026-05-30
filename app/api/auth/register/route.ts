import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema/auth";
import { organizations, orgMembers, orgSettings, fiscalYears } from "@/lib/db/schema/organization";
import { chartOfAccounts } from "@/lib/db/schema/accounting";
import { CHART_OF_ACCOUNTS_GROUPS } from "@/lib/constants/coa";
import { sendVerificationCodeEmail } from "@/lib/email";
import { eq } from "drizzle-orm";
import { plans, subscriptions } from "@/lib/db/schema/subscriptions";
import { TRIAL_DAYS, getPlanByCode } from "@/lib/constants/subscription";
import { isPaidPlan } from "@/lib/constants/payment";
import { adToBs, getBsFiscalYear, getBsFiscalYearRange, toNepaliFiscalYearRange, formatBsDate } from "@/lib/utils/date";

function getCurrentFiscalYear(now: Date = new Date()) {
  const bs = adToBs(now.getFullYear(), now.getMonth() + 1, now.getDate());
  if (!bs) {
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const adYear = now.getFullYear();
    const bsYear = month < 4 || (month === 4 && day < 13) ? adYear + 56 : adYear + 57;
    const nextBsYear = bsYear + 1;
    return {
      label: `${bsYear}/${nextBsYear.toString().slice(2)}`,
      bsYear,
      startDate: `${bsYear}/04/01`,
      endDate: `${nextBsYear}/03/31`,
    };
  }
  const fyYear = getBsFiscalYear(bs);
  const range = getBsFiscalYearRange(fyYear);
  return {
    label: toNepaliFiscalYearRange(fyYear),
    bsYear: fyYear,
    startDate: formatBsDate(range.start),
    endDate: formatBsDate(range.end),
  };
}

const DEFAULT_ACCOUNTS = CHART_OF_ACCOUNTS_GROUPS.flatMap(group => [
  { code: group.code, name: group.name, nameNe: group.nameNe, type: group.name.toLowerCase(), normalBalance: group.normalBalance },
  ...group.subGroups.map(sub => ({
    code: sub.code, name: sub.name, nameNe: sub.nameNe, type: group.name.toLowerCase(), normalBalance: sub.normalBalance,
  })),
]);

export async function GET() {
  const admin = createAdminClient();
  try {
    const result = await admin.auth.admin.listUsers();
    return NextResponse.json({ ok: true, count: result.data.users.length });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : String(err) });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, name, orgName, orgType, pan, registrationNo, phone, planCode, billingCycle } = body;

    if (!email || !password || !name || !orgName) {
      return NextResponse.json({
        error: "Missing required fields",
        debug: { email: !!email, password: !!password, name: !!name, orgName: !!orgName },
      }, { status: 400 });
    }

    if (password.length < 12) {
      return NextResponse.json({
        error: "Password must be at least 12 characters",
        debug: { passwordLength: password.length },
      }, { status: 400 });
    }

    const selectedPlanCode = planCode || "starter";
    const selectedBillingCycle = billingCycle || "monthly";
    const isPaid = isPaidPlan(selectedPlanCode);

    if (isPaid && !["monthly", "yearly"].includes(selectedBillingCycle)) {
      return NextResponse.json({ error: "Invalid billing cycle" }, { status: 400 });
    }

    if (isPaid && !getPlanByCode(selectedPlanCode)) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    const admin = createAdminClient();

    let userId: string;
    try {
      const { data: authData, error } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: false,
        user_metadata: { full_name: name },
      });
      if (error) throw error;
      userId = authData.user.id;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("[register] createUser error:", message);
      return NextResponse.json({ error: message }, { status: 400 });
    }

    try {
      const passwordHash = await bcrypt.hash(password, 12);
      const verificationCode = crypto.randomInt(100000, 999999).toString();
      const verificationCodeExpiresAt = new Date(Date.now() + 30 * 60 * 1000);

      const baseSlug = orgName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const slug = `${baseSlug}-${Math.random().toString(36).substring(2, 6)}`;
      const fy = getCurrentFiscalYear();
      let org: { id: string } | undefined;

      const [existingPlan] = await db.select({ id: plans.id }).from(plans).where(eq(plans.code, selectedPlanCode)).limit(1);
      let selectedPlanId = existingPlan?.id;
      if (!selectedPlanId) {
        const { seedPlans } = await import("@/lib/services/subscription");
        await seedPlans();
        const [plan] = await db.select({ id: plans.id }).from(plans).where(eq(plans.code, selectedPlanCode)).limit(1);
        selectedPlanId = plan?.id;
      }

      await db.transaction(async (tx) => {
        await tx.insert(users).values({
          id: userId,
          email,
          name,
          passwordHash,
          verificationCode,
          verificationCodeExpiresAt,
        });

        [org] = await tx
          .insert(organizations)
          .values({
            name: orgName,
            slug,
            organizationType: orgType || "proprietorship",
            pan: pan || null,
            registrationNo: registrationNo || null,
            phone: phone || null,
            email,
            settings: { organizationType: orgType || "proprietorship" },
          })
          .returning();

        const orgId = org!.id;

        await tx.insert(orgMembers).values({
          organizationId: orgId,
          userId,
          role: "owner",
        });

        await tx.insert(orgSettings).values({
          organizationId: orgId,
          language: "np",
          timezone: "Asia/Kathmandu",
          dateFormat: "BS",
          currency: "NPR",
          inventoryMethod: "fifo",
        });

        if (DEFAULT_ACCOUNTS.length > 0) {
          await tx.insert(chartOfAccounts).values(
            DEFAULT_ACCOUNTS.map((acc) => ({
              organizationId: orgId,
              code: acc.code,
              name: acc.name,
              nameNe: acc.nameNe,
              type: acc.type,
              normalBalance: acc.normalBalance,
              level: acc.code.length === 1 ? 1 : 2,
              isSystem: true,
            })),
          );
        }

        await tx.insert(fiscalYears).values({
          organizationId: orgId,
          label: fy.label,
          bsYear: fy.bsYear,
          startDate: fy.startDate,
          endDate: fy.endDate,
          isActive: true,
        });

        const now = new Date();
        if (isPaid) {
          const periodEnd = selectedBillingCycle === "yearly"
            ? new Date(now.getFullYear() + 1, now.getMonth(), now.getDate())
            : new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());

          await tx.insert(subscriptions).values({
            organizationId: orgId,
            planId: selectedPlanId,
            status: "pending_payment",
            billingCycle: selectedBillingCycle,
            startDate: now,
            endDate: periodEnd,
            trialEndDate: null,
          });
        } else {
          const trialEnd = new Date(now.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
          await tx.insert(subscriptions).values({
            organizationId: orgId,
            planId: selectedPlanId,
            status: "trial_active",
            startDate: now,
            trialEndDate: trialEnd,
            endDate: trialEnd,
          });
        }
      });

      if (process.env.NODE_ENV === "development") {
        console.log(`\n[DEV] Verification code for ${email}: ${verificationCode}\n`);
      }
      sendVerificationCodeEmail({ email, name, code: verificationCode }).catch((err) => {
        console.error("[register] sendVerificationCodeEmail failed:", err);
      });

      return NextResponse.json({
        user: { id: userId, email, name },
        organization: { id: org!.id, name: orgName, slug },
        subscription: {
          planCode: selectedPlanCode,
          isPaid,
          billingCycle: selectedBillingCycle,
        },
      });
    } catch (dbError) {
      await admin.auth.admin.deleteUser(userId).catch(() => {});
      const message = dbError instanceof Error ? dbError.message : "Database error";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
