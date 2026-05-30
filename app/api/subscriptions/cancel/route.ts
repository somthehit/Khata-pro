import { NextResponse } from "next/server";
import { getOrgIdFromRequest } from "@/lib/auth/get-org";
import { cancelSubscription } from "@/lib/services/subscription";

export async function POST(request: Request) {
  try {
    const orgId = await getOrgIdFromRequest(request);
    if (!orgId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await cancelSubscription(orgId);
    return NextResponse.json({ subscription: result });
  } catch (err) {
    return NextResponse.json({ error: "Failed to cancel subscription" }, { status: 500 });
  }
}
