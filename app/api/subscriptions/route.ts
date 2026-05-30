import { NextResponse } from "next/server";
import { getOrgIdFromRequest } from "@/lib/auth/get-org";
import { getSubscription, checkUsageLimit } from "@/lib/services/subscription";

export async function GET(request: Request) {
  try {
    const orgId = await getOrgIdFromRequest(request);
    if (!orgId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [sub, usage] = await Promise.all([
      getSubscription(orgId),
      checkUsageLimit(orgId),
    ]);

    return NextResponse.json({ subscription: sub, usage });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch subscription" }, { status: 500 });
  }
}
