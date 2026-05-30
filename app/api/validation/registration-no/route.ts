import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { organizations } from "@/lib/db/schema/organization";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const { registrationNo } = await request.json();
    if (!registrationNo) {
      return NextResponse.json({ exists: false });
    }

    const [org] = await db
      .select({ id: organizations.id })
      .from(organizations)
      .where(eq(organizations.registrationNo, registrationNo))
      .limit(1);

    return NextResponse.json({ exists: !!org });
  } catch {
    return NextResponse.json({ error: "Failed to validate registration number" }, { status: 500 });
  }
}
