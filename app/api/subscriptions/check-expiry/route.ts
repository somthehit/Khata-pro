import { NextResponse } from "next/server";
import { runDailyExpiryCheck } from "@/lib/services/subscription";

export async function POST() {
  try {
    const expired = await runDailyExpiryCheck();
    return NextResponse.json({
      ok: true,
      expired: expired.length,
      expiredSubscriptions: expired.map((s) => ({
        id: s.id,
        organizationId: s.organizationId,
        status: s.status,
      })),
    });
  } catch (err) {
    return NextResponse.json({ error: "Expiry check failed" }, { status: 500 });
  }
}
