import { NextResponse } from "next/server";
import { getOrgIdFromRequest } from "@/lib/auth/get-org";
import { initiatePayment } from "@/lib/services/payment";
import { isPaidPlan } from "@/lib/constants/payment";
import type { PaymentMethod } from "@/lib/constants/payment";
import { getPlanByCode } from "@/lib/constants/subscription";

export async function POST(request: Request) {
  try {
    const orgId = await getOrgIdFromRequest(request);
    if (!orgId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { planCode, billingCycle = "monthly", paymentMethod = "esewa" } = await request.json();

    if (!planCode || !isPaidPlan(planCode)) {
      return NextResponse.json({ error: "Invalid or unpaid plan" }, { status: 400 });
    }

    const plan = getPlanByCode(planCode);
    if (!plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 400 });
    }

    if (!["monthly", "yearly"].includes(billingCycle)) {
      return NextResponse.json({ error: "Invalid billing cycle" }, { status: 400 });
    }

    if (!["esewa", "khalti", "bank", "card"].includes(paymentMethod)) {
      return NextResponse.json({ error: "Invalid payment method" }, { status: 400 });
    }

    const amount = billingCycle === "yearly" ? plan.priceAnnual : plan.priceMonthly;
    const result = await initiatePayment(orgId, planCode, amount, paymentMethod as PaymentMethod, billingCycle);

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to initiate payment";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
