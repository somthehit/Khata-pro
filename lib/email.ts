import { Resend } from "resend";
import { type ReactNode } from "react";
import { APP_NAME, CURRENCY } from "@/lib/constants";
import { WelcomeEmail } from "@/emails/welcome";
import { PasswordResetEmail } from "@/emails/password-reset";
import { InvoiceEmail } from "@/emails/invoice";
import VerificationCodeEmail from "@/emails/verification-code";

const resend = new Resend(process.env.RESEND_API_KEY!);
const FROM = process.env.RESEND_FROM_EMAIL || "Khata Pro <onboarding@resend.dev>";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export interface SendEmailParams {
  to: string | string[];
  subject: string;
  react?: ReactNode;
  html?: string;
  text?: string;
  cc?: string | string[];
  bcc?: string | string[];
  replyTo?: string | string[];
  attachments?: { filename: string; content: Buffer | string }[];
  scheduledAt?: string;
  tags?: { name: string; value: string }[];
  idempotencyKey?: string;
}

export interface EmailResult {
  id: string | null;
  error: string | null;
}

async function sendEmail(params: SendEmailParams): Promise<EmailResult> {
  const options = params.idempotencyKey
    ? { idempotencyKey: params.idempotencyKey } as const
    : undefined;

  const { data, error } = await resend.emails.send({
    from: FROM,
    to: params.to,
    subject: params.subject,
    react: params.react,
    html: params.html,
    text: params.text,
    cc: params.cc,
    bcc: params.bcc,
    replyTo: params.replyTo,
    attachments: params.attachments,
    scheduledAt: params.scheduledAt,
    tags: params.tags,
  }, options);

  if (error) {
    return { id: null, error: error.message };
  }

  return { id: data?.id ?? null, error: null };
}

// ─── Auth Emails ───────────────────────────────────────────────

export interface SendWelcomeEmailParams {
  email: string;
  name: string;
  orgName: string;
}

export async function sendWelcomeEmail(params: SendWelcomeEmailParams): Promise<EmailResult> {
  return sendEmail({
    to: params.email,
    subject: `Welcome to ${APP_NAME}, ${params.name}!`,
    react: WelcomeEmail({
      name: params.name,
      orgName: params.orgName,
      dashboardUrl: `${APP_URL}/overview`,
    }),
    tags: [
      { name: "category", value: "welcome" },
      { name: "user_id", value: params.email },
    ],
    idempotencyKey: `welcome-user/${params.email}`,
  });
}

export interface SendPasswordResetEmailParams {
  email: string;
  name: string;
  resetUrl: string;
}

export async function sendPasswordResetNotification(params: SendPasswordResetEmailParams): Promise<EmailResult> {
  return sendEmail({
    to: params.email,
    subject: `Reset your ${APP_NAME} password`,
    react: PasswordResetEmail({
      name: params.name,
      resetUrl: params.resetUrl,
    }),
    tags: [
      { name: "category", value: "password_reset" },
    ],
    idempotencyKey: `password-reset/${params.email}`,
  });
}

export interface SendVerificationCodeParams {
  email: string;
  name: string;
  code: string;
}

export async function sendVerificationCodeEmail(params: SendVerificationCodeParams): Promise<EmailResult> {
  return sendEmail({
    to: params.email,
    subject: `Your Khata Pro verification code: ${params.code}`,
    react: VerificationCodeEmail({ name: params.name, code: params.code }),
    tags: [{ name: "category", value: "verification" }],
    idempotencyKey: `verify/${params.email}/${params.code}`,
  });
}

// ─── Invoice Emails ────────────────────────────────────────────

export interface InvoiceItem {
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface SendInvoiceEmailParams {
  to: string;
  toName: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  amount: number;
  status: string;
  orgName: string;
  orgPan?: string;
  items?: InvoiceItem[];
  pdfBuffer?: Buffer;
}

export async function sendInvoiceEmail(params: SendInvoiceEmailParams): Promise<EmailResult> {
  const attachments = params.pdfBuffer
    ? [{ filename: `invoice-${params.invoiceNumber}.pdf`, content: params.pdfBuffer }]
    : undefined;

  return sendEmail({
    to: params.to,
    subject: `Invoice ${params.invoiceNumber} from ${params.orgName}`,
    react: InvoiceEmail({
      toName: params.toName,
      invoiceNumber: params.invoiceNumber,
      invoiceDate: params.invoiceDate,
      dueDate: params.dueDate,
      amount: `${CURRENCY.symbol} ${params.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
      status: params.status,
      invoiceUrl: `${APP_URL}/sales/invoices/${params.invoiceNumber}`,
      orgName: params.orgName,
      pan: params.orgPan,
      items: params.items,
    }),
    attachments,
    tags: [
      { name: "category", value: "invoice" },
      { name: "invoice", value: params.invoiceNumber },
    ],
    idempotencyKey: `invoice-send/${params.invoiceNumber}`,
  });
}
