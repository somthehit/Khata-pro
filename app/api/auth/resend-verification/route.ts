import { NextResponse } from "next/server";

const SUPABASE_AUTH_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "")
  .replace(/\/rest\/v1\/?$/, "") + "/auth/v1";
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const res = await fetch(`${SUPABASE_AUTH_URL}/resend`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SERVICE_KEY,
        Authorization: `Bearer ${SERVICE_KEY}`,
      },
      body: JSON.stringify({ email, type: "signup" }),
    });

    if (!res.ok) {
      const body = await res.json();
      return NextResponse.json(
        { error: body.msg || body.error || "Failed to resend" },
        { status: 400 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to resend verification email";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
