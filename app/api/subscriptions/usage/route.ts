import { NextResponse } from "next/server";
import { getOrgIdFromRequest } from "@/lib/auth/get-org";
import { getUsage, checkUsageLimit, incrementUsage } from "@/lib/services/subscription";

export async function GET(request: Request) {
  try {
    const orgId = await getOrgIdFromRequest(request);
    if (!orgId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [records, limits] = await Promise.all([
      getUsage(orgId),
      checkUsageLimit(orgId),
    ]);

    return NextResponse.json({ usage: records, limits });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch usage" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const orgId = await getOrgIdFromRequest(request);
    if (!orgId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { key, amount = 1 } = await request.json();
    if (!key) {
      return NextResponse.json({ error: "Usage key is required" }, { status: 400 });
    }

    const value = await incrementUsage(orgId, key, amount);
    return NextResponse.json({ key, value });
  } catch (err) {
    return NextResponse.json({ error: "Failed to update usage" }, { status: 500 });
  }
}
