import { NextResponse } from "next/server";
import { confirmPayment, verifyEsewaPayment } from "@/lib/services/payment";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const refId = searchParams.get("refId");
    const oid = searchParams.get("oid");
    const amt = searchParams.get("amt");

    if (!refId || !oid || !amt) {
      const url = new URL("/register?payment=failed", process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
      return NextResponse.redirect(url);
    }

    const verified = await verifyEsewaPayment(refId, oid, amt);

    if (verified) {
      const transactionRef = oid.replace("KHTA-", "");
      await confirmPayment(transactionRef, refId, "completed");
      const successUrl = new URL("/register?payment=success", process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
      return NextResponse.redirect(successUrl);
    }

    const failUrl = new URL("/register?payment=failed", process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
    return NextResponse.redirect(failUrl);
  } catch {
    const url = new URL("/register?payment=error", process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
    return NextResponse.redirect(url);
  }
}

export async function POST(request: Request) {
  return GET(request);
}
