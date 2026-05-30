import { NextResponse } from "next/server";
import { verifyKhaltiPayment, confirmPayment } from "@/lib/services/payment";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const pidx = searchParams.get("pidx");
    const transactionRef = searchParams.get("transactionRef");
    const status = searchParams.get("status");

    if (status === "Completed" && pidx && transactionRef) {
      const result = await verifyKhaltiPayment(pidx);
      if (result.status === "Completed") {
        await confirmPayment(transactionRef, result.transactionId, "completed");
        const url = new URL("/register?payment=success", process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
        return NextResponse.redirect(url);
      }
    }

    const url = new URL("/register?payment=failed", process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
    return NextResponse.redirect(url);
  } catch {
    const url = new URL("/register?payment=error", process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
    return NextResponse.redirect(url);
  }
}
