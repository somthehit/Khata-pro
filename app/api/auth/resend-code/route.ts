import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema/auth";
import { eq } from "drizzle-orm";
import { sendVerificationCodeEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.emailVerified) {
      return NextResponse.json({ verified: true, message: "Email already verified" });
    }

    const verificationCode = crypto.randomInt(100000, 999999).toString();
    const verificationCodeExpiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await db
      .update(users)
      .set({ verificationCode, verificationCodeExpiresAt })
      .where(eq(users.id, user.id));

    sendVerificationCodeEmail({ email, name: user.name, code: verificationCode }).catch(() => {});

    return NextResponse.json({ sent: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
