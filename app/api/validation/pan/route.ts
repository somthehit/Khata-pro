import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { organizations } from "@/lib/db/schema/organization";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const { pan } = await request.json();
    if (!pan) {
      return NextResponse.json({ exists: false });
    }

    const [org] = await db
      .select({ id: organizations.id })
      .from(organizations)
      .where(eq(organizations.pan, pan))
      .limit(1);

    return NextResponse.json({ exists: !!org });
  } catch {
    return NextResponse.json({ error: "Failed to validate PAN" }, { status: 500 });
  }
}
