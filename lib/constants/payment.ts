export type PaymentMethod = "esewa" | "khalti" | "bank" | "card";

export type PaymentStatus = "pending" | "completed" | "failed" | "refunded";

export const PAYMENT_METHODS: { value: PaymentMethod; label: string; labelNe: string }[] = [
  { value: "esewa", label: "eSewa", labelNe: "इसेवा" },
  { value: "khalti", label: "Khalti", labelNe: "खल्ती" },
  { value: "bank", label: "Bank Transfer", labelNe: "बैंक ट्रान्सफर" },
  { value: "card", label: "Card Payment", labelNe: "कार्ड भुक्तानी" },
];

export const PAYMENT_METHOD_FEES: Record<PaymentMethod, number> = {
  esewa: 0.02,
  khalti: 0.02,
  bank: 0,
  card: 0.03,
};

export const ESEWA_CONFIG = {
  merchantId: process.env.ESEWA_MERCHANT_ID || "EPAYTEST",
  secretKey: process.env.ESEWA_SECRET_KEY || "8gBm/:&EnhH.1/q",
  testMode: process.env.NODE_ENV !== "production",
  apiUrl: process.env.ESEWA_API_URL || "https://rc-epay.esewa.com.np",
  successUrl: process.env.NEXT_PUBLIC_APP_URL
    ? `${process.env.NEXT_PUBLIC_APP_URL}/api/payments/esewa/callback`
    : "http://localhost:3000/api/payments/esewa/callback",
  failureUrl: process.env.NEXT_PUBLIC_APP_URL
    ? `${process.env.NEXT_PUBLIC_APP_URL}/register?payment=failed`
    : "http://localhost:3000/register?payment=failed",
};

export const KHALTI_CONFIG = {
  merchantId: process.env.KHALTI_MERCHANT_ID || "",
  secretKey: process.env.KHALTI_SECRET_KEY || "",
  testMode: process.env.NODE_ENV !== "production",
  gatewayUrl: "https://a.khalti.com/api/v2",
  verifyUrl: "https://a.khalti.com/api/v2/epayment/verification/",
  returnUrl: process.env.NEXT_PUBLIC_APP_URL
    ? `${process.env.NEXT_PUBLIC_APP_URL}/api/payments/khalti/callback`
    : "http://localhost:3000/api/payments/khalti/callback",
};

export function isPaidPlan(planCode: string): boolean {
  return planCode === "business" || planCode === "enterprise";
}

export const SUBSCRIPTION_STATUSES = [
  "trial_active",
  "trial_expired",
  "pending_payment",
  "active",
  "past_due",
  "cancelled",
  "suspended",
] as const;
