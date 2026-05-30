import { NextResponse } from "next/server";
import { seedPlans } from "@/lib/services/subscription";

export async function POST() {
  try {
    await seedPlans();
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to seed plans";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
