import { db } from "@/lib/db";
import { plans, subscriptions, usage, billingHistory } from "@/lib/db/schema/subscriptions";
import { organizations } from "@/lib/db/schema/organization";
import { eq, and, sql, lte, gte } from "drizzle-orm";
import {
  PLAN_FEATURES,
  TRIAL_DAYS,
  TRIAL_LIMITS,
  USAGE_KEYS,
  getPlanByCode,
  type PlanCode,
  type FeatureKey,
  type SubscriptionStatus,
} from "@/lib/constants/subscription";

// ─── Trial ────────────────────────────────────────────────────────

export async function createTrial(organizationId: string) {
  const [starterPlan] = await db
    .select({ id: plans.id })
    .from(plans)
    .where(eq(plans.code, "starter"))
    .limit(1);

  const now = new Date();
  const trialEnd = new Date(now.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000);

  await db.insert(subscriptions).values({
    organizationId,
    planId: starterPlan?.id,
    status: "trial_active",
    startDate: now,
    trialEndDate: trialEnd,
    endDate: trialEnd,
  });
}

export async function getSubscription(organizationId: string) {
  const [sub] = await db
    .select({
      id: subscriptions.id,
      organizationId: subscriptions.organizationId,
      planId: subscriptions.planId,
      status: subscriptions.status,
      billingCycle: subscriptions.billingCycle,
      startDate: subscriptions.startDate,
      endDate: subscriptions.endDate,
      trialEndDate: subscriptions.trialEndDate,
      cancelledAt: subscriptions.cancelledAt,
      autoRenew: subscriptions.autoRenew,
      planCode: plans.code,
      planName: plans.name,
      planFeatures: plans.features,
      maxUsers: plans.maxUsers,
      maxInvoices: plans.maxInvoices,
      maxBranches: plans.maxBranches,
      maxStorageMb: plans.maxStorageMb,
      maxExports: plans.maxExports,
      priceMonthly: plans.priceMonthly,
      priceAnnual: plans.priceAnnual,
    })
    .from(subscriptions)
    .leftJoin(plans, eq(subscriptions.planId, plans.id))
    .where(eq(subscriptions.organizationId, organizationId))
    .limit(1);

  if (!sub) return null;

  return {
    ...sub,
    daysRemaining: sub.trialEndDate
      ? Math.max(0, Math.ceil((sub.trialEndDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
      : null,
    isOnTrial: sub.status === "trial_active",
    isExpired: sub.status === "trial_expired",
    isActive: sub.status === "active",
    isCancelled: sub.status === "cancelled",
  };
}

// ─── Feature Gating ───────────────────────────────────────────────

export async function checkAccess(organizationId: string, feature: FeatureKey): Promise<boolean> {
  const sub = await getSubscription(organizationId);
  if (!sub) return false;

  if (sub.status === "trial_active") {
    const now = new Date();
    if (sub.trialEndDate && now > sub.trialEndDate) {
      await expireTrial(organizationId);
      return false;
    }
    return true;
  }

  if (sub.status === "trial_expired" || sub.status === "cancelled" || sub.status === "suspended") {
    return false;
  }

  if (sub.status === "past_due") {
    return false;
  }

  if (!sub.planCode) return false;

  const planConfig = PLAN_FEATURES[sub.planCode as PlanCode];
  if (!planConfig) return false;
  if (planConfig.wildcard) return true;

  return planConfig.features.includes(feature);
}

export async function getBlockedFeatures(organizationId: string): Promise<FeatureKey[]> {
  const sub = await getSubscription(organizationId);
  if (!sub) return [];

  if (sub.status === "trial_active") {
    const now = new Date();
    if (sub.trialEndDate && now > sub.trialEndDate) {
      await expireTrial(organizationId);
    }
    return [];
  }

  if (!sub.planCode) return [];
  const planConfig = PLAN_FEATURES[sub.planCode as PlanCode];
  if (!planConfig || planConfig.wildcard) return [];

  const all = [
    "invoice.export",
    "inventory.manage",
    "reports.nfrs",
    "ird.sync",
    "multi.branch",
    "audit.logs",
    "ai.insights",
    "bank.reconciliation",
    "budgeting",
    "vat.tds",
    "api.access",
    "custom.reports",
  ] as FeatureKey[];

  return all.filter((f) => !planConfig.features.includes(f));
}

// ─── Plan Changes ─────────────────────────────────────────────────

export async function upgradeSubscription(
  organizationId: string,
  planCode: PlanCode,
  billingCycle: "monthly" | "yearly" = "monthly",
) {
  const [plan] = await db.select().from(plans).where(eq(plans.code, planCode)).limit(1);
  if (!plan) throw new Error(`Plan "${planCode}" not found`);

  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.organizationId, organizationId))
    .limit(1);

  if (!sub) throw new Error("No subscription found");

  const now = new Date();
  const periodEnd = billingCycle === "yearly"
    ? new Date(now.getFullYear() + 1, now.getMonth(), now.getDate())
    : new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());

  const [updated] = await db
    .update(subscriptions)
    .set({
      planId: plan.id,
      status: "active",
      billingCycle,
      startDate: now,
      endDate: periodEnd,
      trialEndDate: null,
      updatedAt: now,
    })
    .where(eq(subscriptions.id, sub.id))
    .returning();

  await db.insert(billingHistory).values({
    organizationId,
    subscriptionId: sub.id,
    planCode,
    amount: billingCycle === "yearly" ? plan.priceAnnual : plan.priceMonthly,
    status: "pending",
    periodStart: now,
    periodEnd,
  });

  return updated;
}

export async function cancelSubscription(organizationId: string) {
  const now = new Date();
  const [updated] = await db
    .update(subscriptions)
    .set({
      status: "cancelled",
      cancelledAt: now,
      endDate: now,
      autoRenew: false,
      updatedAt: now,
    })
    .where(eq(subscriptions.organizationId, organizationId))
    .returning();
  return updated;
}

// ─── Expiry ───────────────────────────────────────────────────────

export async function expireTrial(organizationId: string) {
  const now = new Date();
  await db
    .update(subscriptions)
    .set({ status: "trial_expired", updatedAt: now })
    .where(
      and(
        eq(subscriptions.organizationId, organizationId),
        eq(subscriptions.status, "trial_active"),
      ),
    );
}

export async function checkAndHandleExpiry(organizationId: string) {
  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.organizationId, organizationId))
    .limit(1);

  if (!sub || sub.status !== "trial_active") return sub;

  const now = new Date();
  if (sub.trialEndDate && now > sub.trialEndDate) {
    await expireTrial(organizationId);
    return { ...sub, status: "trial_expired" as const };
  }

  return sub;
}

export async function runDailyExpiryCheck() {
  const now = new Date();
  const expired = await db
    .update(subscriptions)
    .set({ status: "trial_expired", updatedAt: now })
    .where(
      and(
        eq(subscriptions.status, "trial_active"),
        lte(subscriptions.trialEndDate, now),
      ),
    )
    .returning();
  return expired;
}

// ─── Usage Tracking ──────────────────────────────────────────────

export async function getUsage(organizationId: string) {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const records = await db
    .select()
    .from(usage)
    .where(
      and(
        eq(usage.organizationId, organizationId),
        eq(usage.month, currentMonth),
      ),
    );
  return records;
}

export async function incrementUsage(organizationId: string, key: string, amount = 1) {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const existing = await db
    .select()
    .from(usage)
    .where(
      and(
        eq(usage.organizationId, organizationId),
        eq(usage.key, key),
        eq(usage.month, currentMonth),
      ),
    )
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(usage)
      .set({ value: sql`value + ${amount}`, updatedAt: new Date() })
      .where(eq(usage.id, existing[0].id));
    return existing[0].value + amount;
  }

  const [record] = await db
    .insert(usage)
    .values({
      organizationId,
      key,
      value: amount,
      month: currentMonth,
    })
    .returning();
  return record.value;
}

export async function checkUsageLimit(organizationId: string): Promise<{
  invoices: { used: number; limit: number; remaining: number };
  exports: { used: number; limit: number; remaining: number };
  storage: { used: number; limit: number; remaining: number };
}> {
  const sub = await getSubscription(organizationId);
  const currentUsage = await getUsage(organizationId);

  const getUsed = (key: string) => currentUsage.find((u) => u.key === key)?.value ?? 0;

  let invoiceLimit: number;
  let exportLimit: number;
  let storageLimit: number;

  if (!sub || sub.status === "trial_active" || sub.status === "trial_expired") {
    invoiceLimit = TRIAL_LIMITS.maxInvoices;
    exportLimit = TRIAL_LIMITS.maxExports;
    storageLimit = TRIAL_LIMITS.maxStorageMb;
  } else {
    invoiceLimit = sub.maxInvoices ?? 999999;
    exportLimit = sub.maxExports ?? 99999;
    storageLimit = sub.maxStorageMb ?? 102400;
  }

  return {
    invoices: {
      used: getUsed(USAGE_KEYS.INVOICES),
      limit: invoiceLimit,
      remaining: Math.max(0, invoiceLimit - getUsed(USAGE_KEYS.INVOICES)),
    },
    exports: {
      used: getUsed(USAGE_KEYS.EXPORTS),
      limit: exportLimit,
      remaining: Math.max(0, exportLimit - getUsed(USAGE_KEYS.EXPORTS)),
    },
    storage: {
      used: getUsed(USAGE_KEYS.STORAGE),
      limit: storageLimit,
      remaining: Math.max(0, storageLimit - getUsed(USAGE_KEYS.STORAGE)),
    },
  };
}

export async function seedPlans() {
  const existing = await db.select().from(plans).limit(1);
  if (existing.length > 0) return;

  const { PLANS } = await import("@/lib/constants/subscription");
  await db.insert(plans).values(
    PLANS.map((p) => ({
      name: p.name,
      code: p.code,
      description: p.description,
      priceMonthly: p.priceMonthly.toString(),
      priceAnnual: p.priceAnnual.toString(),
      maxUsers: p.maxUsers,
      maxInvoices: p.maxInvoices,
      maxBranches: p.maxBranches,
      maxStorageMb: p.maxStorageMb,
      maxExports: p.maxExports,
      features: PLAN_FEATURES[p.code],
      sortOrder: p.sortOrder,
      isActive: true,
    })),
  );
}
