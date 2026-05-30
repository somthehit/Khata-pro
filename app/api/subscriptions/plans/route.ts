import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { plans } from "@/lib/db/schema/subscriptions";
import { asc, eq } from "drizzle-orm";

export async function GET() {
  try {
    const allPlans = await db
      .select()
      .from(plans)
      .where(eq(plans.isActive, true))
      .orderBy(asc(plans.sortOrder));

    return NextResponse.json({ plans: allPlans });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch plans" }, { status: 500 });
  }
}
