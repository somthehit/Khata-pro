import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LandingNavbar } from "@/components/landing/navbar";
import {
  BookOpen,
  Receipt,
  Calculator,
  Package,
  Users,
  PiggyBank,
  BarChart3,
  Shield,
  CalendarDays,
  Cloud,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

const features = [
  {
    icon: BookOpen,
    title: "Double-Entry Accounting",
    desc: "Automated journal entries, ledgers, and trial balance with real-time validation.",
  },
  {
    icon: Receipt,
    title: "IRD-Compliant Invoicing",
    desc: "Generate invoices with QR codes, PAN validation, and auto 13% VAT calculation.",
  },
  {
    icon: Calculator,
    title: "VAT & TDS Automation",
    desc: "Auto-calculate VAT-09 returns and slab-based TDS deductions per Nepal tax laws.",
  },
  {
    icon: Package,
    title: "Inventory Management",
    desc: "Multi-warehouse, FIFO/weighted average valuation, and BOM for manufacturing.",
  },
  {
    icon: Users,
    title: "Cooperative Module",
    desc: "Member management, loan processing with reducing-balance EMI, savings interest.",
  },
  {
    icon: BarChart3,
    title: "NFRS Financial Reports",
    desc: "Balance Sheet, P&L, Cash Flow statements compliant with Nepal accounting standards.",
  },
  {
    icon: PiggyBank,
    title: "Budget & Forecasting",
    desc: "Department budgets with real-time variance alerts and AI-driven forecasting.",
  },
  {
    icon: Shield,
    title: "Role-Based Access",
    desc: "Granular RBAC with Super Admin, Accountant, Cashier, Auditor roles per organization.",
  },
  {
    icon: CalendarDays,
    title: "BS/AD Dual Calendar",
    desc: "Native Bikram Sambat date picker with automatic AD conversion everywhere.",
  },
  {
    icon: Cloud,
    title: "Cloud SaaS",
    desc: "Secure cloud backup, automatic updates, and access from any device anytime.",
  },
];

const modules = [
  { name: "Core Accounting", nameNe: "मुख्य लेखा", items: "Journal, Ledger, Trial Balance, Daybook" },
  { name: "Sales & Billing", nameNe: "बिक्री र बिलिङ", items: "Invoicing, POS, Credit Notes, Customers" },
  { name: "Inventory ERP", nameNe: "मौज्दात ERP", items: "Products, Warehouses, BOM, Production" },
  { name: "Tax Management", nameNe: "कर व्यवस्थापन", items: "VAT Returns, TDS, e-Filing Export" },
  { name: "Payroll", nameNe: "पेरोल", items: "Salary, SSF/CIT, TDS, Bilingual Payslips" },
  { name: "Cooperative", nameNe: "सहकारी", items: "Members, Loans, Savings, Dividends" },
  { name: "Budgeting", nameNe: "बजेट", items: "Planning, Variance, Forecasting" },
  { name: "Fixed Assets", nameNe: "स्थिर सम्पत्ति", items: "Register, Depreciation Pools, Disposal" },
];

const plans = [
  {
    name: "Starter",
    price: "Free",
    period: "forever",
    features: ["1 Organization", "2 Users", "50 invoices/month", "Basic inventory", "Email support"],
  },
  {
    name: "Basic",
    price: "रू 5,999",
    period: "/year",
    features: ["1 Organization", "5 Users", "500 invoices/month", "Standard inventory", "Basic budget"],
    popular: false,
  },
  {
    name: "Professional",
    price: "रू 14,999",
    period: "/year",
    popular: true,
    features: [
      "3 Organizations",
      "15 Users",
      "Unlimited invoices",
      "5 Branches",
      "Advanced inventory",
      "Full budget + AI",
      "Cooperative module",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    features: [
      "Unlimited everything",
      "White labeling",
      "Full API access",
      "Dedicated manager",
      "On-premise option",
      "Custom integrations",
    ],
  },
];

export default function LandingPage() {
  return (
    <>
      <LandingNavbar />

      <main>
        {/* ─── Hero ─────────────────────────────────────────────── */}
        <section className="relative overflow-hidden pt-32 pb-20 md:pt-40 md:pb-28">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(45%_40%_at_50%_60%,hsl(var(--accent)/0.08),transparent)]" />
          <div className="mx-auto max-w-7xl px-4 text-center sm:px-6">
            <div className="inline-flex items-center rounded-full border bg-secondary px-3 py-1 text-xs font-medium mb-6">
              <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
              Nepal&apos;s First NFRS-Compliant Cloud Accounting ERP
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              Accounting for{" "}
              <span className="text-accent">Nepal</span>
              <br />
              Built for Compliance
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
              Khata Pro automates 95% of accounting workflows with native BS/AD calendar,
              IRD-compliant tax engines, and NFRS-aligned financial reporting.
            </p>
            <div className="mt-8 flex items-center justify-center gap-4">
              <Link href="/register">
                <Button size="lg" className="gap-2 text-base">
                  Get Started Free <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button variant="outline" size="lg" className="text-base">
                  See Features
                </Button>
              </a>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">No credit card required &middot; Free plan available</p>
          </div>
        </section>

        {/* ─── Trust Bar ────────────────────────────────────────── */}
        <section className="border-y bg-secondary/30 py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><CheckCircle className="h-4 w-4 text-success" /> IRD Compliant</span>
              <span className="flex items-center gap-1.5"><CheckCircle className="h-4 w-4 text-success" /> NFRS Aligned</span>
              <span className="flex items-center gap-1.5"><CheckCircle className="h-4 w-4 text-success" /> VAT 13% Auto</span>
              <span className="flex items-center gap-1.5"><CheckCircle className="h-4 w-4 text-success" /> BS/AD Native</span>
              <span className="flex items-center gap-1.5"><CheckCircle className="h-4 w-4 text-success" /> Cloud SaaS</span>
              <span className="flex items-center gap-1.5"><CheckCircle className="h-4 w-4 text-success" /> RBAC Security</span>
            </div>
          </div>
        </section>

        {/* ─── Features ─────────────────────────────────────────── */}
        <section id="features" className="py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold">Everything Your Business Needs</h2>
              <p className="mt-2 text-muted-foreground">
                10 integrated modules covering accounting, tax, inventory, payroll, and more.
              </p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f) => (
                <div
                  key={f.title}
                  className="group rounded-xl border bg-card p-6 transition-all hover:border-accent/50 hover:shadow-md"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold">{f.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Modules ──────────────────────────────────────────── */}
        <section id="modules" className="border-y bg-secondary/30 py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold">8 Core Modules</h2>
              <p className="mt-2 text-muted-foreground">
                Purpose-built for Nepali businesses, cooperatives, and CA firms.
              </p>
            </div>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {modules.map((m) => (
                <div
                  key={m.name}
                  className="rounded-lg border bg-card p-5 transition-all hover:border-accent/50"
                >
                  <h3 className="font-semibold">{m.name}</h3>
                  <p className="text-xs text-muted-foreground">{m.nameNe}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{m.items}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Pricing ──────────────────────────────────────────── */}
        <section id="pricing" className="py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold">Simple, Transparent Pricing</h2>
              <p className="mt-2 text-muted-foreground">Start free. Upgrade as you grow.</p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {plans.map((p) => (
                <div
                  key={p.name}
                  className={`relative rounded-xl border bg-card p-6 transition-all hover:shadow-md ${
                    p.popular ? "border-accent ring-1 ring-accent" : ""
                  }`}
                >
                  {p.popular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-accent px-3 py-0.5 text-[10px] font-semibold text-accent-foreground">
                      MOST POPULAR
                    </span>
                  )}
                  <h3 className="text-lg font-semibold">{p.name}</h3>
                  <div className="mt-3">
                    <span className="text-3xl font-bold">{p.price}</span>
                    <span className="text-sm text-muted-foreground">{p.period}</span>
                  </div>
                  <ul className="mt-5 space-y-2">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link href="/register" className="mt-6 block">
                    <Button variant={p.popular ? "default" : "outline"} className="w-full">
                      {p.name === "Enterprise" ? "Contact Sales" : "Get Started"}
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── CTA ──────────────────────────────────────────────── */}
        <section className="border-t bg-primary py-16 text-primary-foreground">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <h2 className="text-3xl font-bold">Ready to Simplify Your Accounting?</h2>
            <p className="mt-3 text-primary-foreground/80">
              Join thousands of Nepali businesses using Khata Pro. Free plan with no time limit.
            </p>
            <Link href="/register">
              <Button
                size="lg"
                variant="secondary"
                className="mt-8 gap-2 text-base"
              >
                Start Free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* ─── Footer ─────────────────────────────────────────────── */}
      <footer className="border-t bg-background py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-[10px] font-bold text-primary-foreground">
                KP
              </div>
              <span>Khata Pro &mdash; खाता प्रो</span>
            </div>
            <p className="text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} Khata Pro. All rights reserved. IRD &amp; NFRS compliant.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
