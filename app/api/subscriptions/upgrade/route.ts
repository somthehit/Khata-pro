import { NextResponse } from "next/server";
import { getOrgIdFromRequest } from "@/lib/auth/get-org";
import { upgradeSubscription } from "@/lib/services/subscription";
import type { PlanCode } from "@/lib/constants/subscription";

export async function POST(request: Request) {
  try {
    const orgId = await getOrgIdFromRequest(request);
    if (!orgId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { planCode, billingCycle = "monthly" } = await request.json();

    if (!planCode) {
      return NextResponse.json({ error: "planCode is required" }, { status: 400 });
    }

    const validPlans = ["starter", "business", "enterprise"];
    if (!validPlans.includes(planCode)) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    if (!["monthly", "yearly"].includes(billingCycle)) {
      return NextResponse.json({ error: "Invalid billing cycle" }, { status: 400 });
    }

    const result = await upgradeSubscription(orgId, planCode as PlanCode, billingCycle);
    return NextResponse.json({ subscription: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to upgrade";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
