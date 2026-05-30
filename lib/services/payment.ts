import { db } from "@/lib/db";
import { billingHistory, subscriptions } from "@/lib/db/schema/subscriptions";
import { eq } from "drizzle-orm";
import crypto from "crypto";
import {
  ESEWA_CONFIG,
  KHALTI_CONFIG,
  type PaymentMethod,
} from "@/lib/constants/payment";

// ─── Generate Transaction Reference ──────────────────────────────

export function generateTransactionRef(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `KHT-${timestamp}-${random}`;
}

// ─── eSewa Payment ───────────────────────────────────────────────

export interface EsewaInitResponse {
  gateway: "esewa";
  formAction: string;
  formData: Record<string, string>;
  transactionRef: string;
}

export function initiateEsewaPayment(
  amount: number,
  transactionRef: string,
): EsewaInitResponse {
  const pid = `KHTA-${transactionRef}`;
  const sd = ESEWA_CONFIG.testMode ? "EPAYTEST" : ESEWA_CONFIG.merchantId;

  const formData: Record<string, string> = {
    amt: amount.toString(),
    psc: "0",
    pdc: "0",
    txAmt: "0",
    tAmt: amount.toString(),
    pid,
    scd: sd,
    su: ESEWA_CONFIG.successUrl,
    fu: ESEWA_CONFIG.failureUrl,
  };

  return {
    gateway: "esewa",
    formAction: `${ESEWA_CONFIG.apiUrl}/api/epay/main/v2/form`,
    formData,
    transactionRef,
  };
}

export function verifyEsewaPayment(
  refId: string,
  oid: string,
  amt: string,
): Promise<boolean> {
  const url = `${ESEWA_CONFIG.apiUrl}/api/epay/transaction/status/?amt=${amt}&scd=${ESEWA_CONFIG.testMode ? "EPAYTEST" : ESEWA_CONFIG.merchantId}&pid=${oid}&refId=${refId}`;

  return fetch(url)
    .then((res) => res.text())
    .then((text) => {
      return text.includes("<response_code>Success</response_code>");
    });
}

// ─── Khalti Payment ──────────────────────────────────────────────

export interface KhaltiInitResponse {
  gateway: "khalti";
  paymentUrl: string;
  pidx: string;
  transactionRef: string;
}

export async function initiateKhaltiPayment(
  amount: number,
  transactionRef: string,
  returnUrl: string,
): Promise<KhaltiInitResponse> {
  const secretKey = KHALTI_CONFIG.secretKey;
  if (!secretKey) {
    throw new Error("Khalti secret key not configured");
  }

  const res = await fetch(`${KHALTI_CONFIG.gatewayUrl}/epayment/initiate/`, {
    method: "POST",
    headers: {
      Authorization: `Key ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      return_url: returnUrl,
      website_url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      amount: amount * 100,
      purchase_order_id: transactionRef,
      purchase_order_name: `Khata Pro Subscription`,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Khalti initiate failed: ${errText}`);
  }

  const data = await res.json();
  return {
    gateway: "khalti",
    paymentUrl: data.payment_url,
    pidx: data.pidx,
    transactionRef,
  };
}

export async function verifyKhaltiPayment(pidx: string): Promise<{
  status: string;
  transactionId: string;
  amount: number;
}> {
  const secretKey = KHALTI_CONFIG.secretKey;
  if (!secretKey) {
    throw new Error("Khalti secret key not configured");
  }

  const res = await fetch(KHALTI_CONFIG.verifyUrl, {
    method: "POST",
    headers: {
      Authorization: `Key ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ pidx }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Khalti verify failed: ${errText}`);
  }

  const data = await res.json();
  return {
    status: data.status,
    transactionId: data.transaction_id,
    amount: data.total_amount / 100,
  };
}

// ─── Payment Initiation (Router) ─────────────────────────────────

export type PaymentInitResponse =
  | EsewaInitResponse
  | KhaltiInitResponse
  | { gateway: "manual"; instructions: string; transactionRef: string };

export async function initiatePayment(
  organizationId: string,
  planCode: string,
  amount: number,
  paymentMethod: PaymentMethod,
  billingCycle: "monthly" | "yearly" = "monthly",
): Promise<PaymentInitResponse> {
  const transactionRef = generateTransactionRef();

  const [sub] = await db
    .select({ id: subscriptions.id })
    .from(subscriptions)
    .where(eq(subscriptions.organizationId, organizationId))
    .limit(1);

  await db.insert(billingHistory).values({
    organizationId,
    subscriptionId: sub?.id,
    planCode,
    amount: amount.toString(),
    status: "pending",
    paymentMethod,
    transactionId: transactionRef,
    periodStart: new Date(),
    periodEnd:
      billingCycle === "yearly"
        ? new Date(new Date().getFullYear() + 1, new Date().getMonth(), new Date().getDate())
        : new Date(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate()),
  });

  switch (paymentMethod) {
    case "esewa":
      return initiateEsewaPayment(amount, transactionRef);
    case "khalti": {
      const returnUrl = `${KHALTI_CONFIG.returnUrl}?transactionRef=${transactionRef}`;
      return initiateKhaltiPayment(amount, transactionRef, returnUrl);
    }
    case "bank":
      return {
        gateway: "manual",
        instructions: `Please transfer NPR ${amount.toLocaleString("en-IN")} to:\nBank: Global IME Bank\nAccount: 1234567890123\nName: Khata Pro Pvt. Ltd.\nReference: ${transactionRef}`,
        transactionRef,
      };
    case "card":
      return {
        gateway: "manual",
        instructions: `Card payment of NPR ${amount.toLocaleString("en-IN")} is being processed. Reference: ${transactionRef}`,
        transactionRef,
      };
  }
}

// ─── Payment Confirmation ────────────────────────────────────────

export async function confirmPayment(
  transactionRef: string,
  gatewayRef: string,
  status: "completed" | "failed",
) {
  const [bill] = await db
    .select({
      id: billingHistory.id,
      organizationId: billingHistory.organizationId,
      status: billingHistory.status,
    })
    .from(billingHistory)
    .where(eq(billingHistory.transactionId, transactionRef))
    .limit(1);

  if (!bill) throw new Error(`Transaction ${transactionRef} not found`);

  await db
    .update(billingHistory)
    .set({
      status,
      transactionId: gatewayRef,
    })
    .where(eq(billingHistory.id, bill.id));

  if (status === "completed") {
    await db
      .update(subscriptions)
      .set({ status: "active", updatedAt: new Date() })
      .where(eq(subscriptions.organizationId, bill.organizationId));
  }

  return bill;
}
