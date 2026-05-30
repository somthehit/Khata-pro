"use client";

import { useLanguage } from "@/lib/utils/language";
import { NAV, QUICK_ACTIONS } from "@/lib/translations";
import { StatCard } from "@/components/shared/stat-card";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable, Column } from "@/components/shared/data-table";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign, Receipt, TrendingUp, Users,
  ArrowUpRight, Clock, AlertTriangle,
} from "lucide-react";

const kpiData = [
  { titleEn: "Total Revenue", titleNe: "कुल आम्दानी", value: "रू 0.00", descriptionEn: "Current fiscal year", descriptionNe: "चालू आर्थिक वर्ष", icon: DollarSign, variant: "default" as const },
  { titleEn: "Pending Invoices", titleNe: "बाँकी इनभ्वाइस", value: "0", descriptionEn: "Awaiting payment", descriptionNe: "भुक्तानी पर्खाइमा", icon: Receipt, variant: "warning" as const },
  { titleEn: "VAT Payable", titleNe: "भ्याट भुक्तानीयोग्य", value: "रू 0.00", descriptionEn: "Current period", descriptionNe: "चालू अवधि", icon: TrendingUp, variant: "default" as const },
  { titleEn: "Active Users", titleNe: "सक्रिय प्रयोगकर्ता", value: "1", descriptionEn: "With access", descriptionNe: "पहुँच सहित", icon: Users, variant: "success" as const },
];

const recentTransactions = [
  { id: "1", date: "2081/01/15", type: "Payment", descriptionEn: "Office Rent - Bhadra", descriptionNe: "कार्यालय भाडा - भदौ", accountEn: "Rent Expense", accountNe: "भाडा खर्च", amount: 25000, status: "approved" },
  { id: "2", date: "2081/01/14", type: "Receipt", descriptionEn: "Invoice INV-0001 - Ram Stores", descriptionNe: "इनभ्वाइस INV-0001 - राम स्टोर", accountEn: "Accounts Receivable", accountNe: "प्राप्य खाता", amount: 150000, status: "approved" },
  { id: "3", date: "2081/01/13", type: "Journal", descriptionEn: "Depreciation - Computers", descriptionNe: "ह्रास - कम्प्युटर", accountEn: "Depreciation Expense", accountNe: "ह्रास खर्च", amount: 12500, status: "draft" },
];

const alerts = [
  { id: "1", type: "warning" as const, icon: AlertTriangle, messageEn: "VAT-09 return for Shrawan 2081 is due in 7 days", messageNe: "साउन २०८१ को भ्याट-०९ रिटर्न ७ दिनमा बाँकी छ", timeEn: "2 hours ago", timeNe: "२ घण्टा अघि" },
  { id: "2", type: "info" as const, icon: Clock, messageEn: "3 invoices are overdue for payment", messageNe: "३ वटा इनभ्वाइसको भुक्तानी अतिदेय छ", timeEn: "1 day ago", timeNe: "१ दिन अघि" },
  { id: "3", type: "success" as const, icon: ArrowUpRight, messageEn: "TDS return for Q1 2081/82 filed successfully", messageNe: "Q1 २०८१/८२ को टिडिएस रिटर्न सफलतापूर्वक दाखिल", timeEn: "3 days ago", timeNe: "३ दिन अघि" },
];

const tableHeaders = { dateEn: "Date", dateNe: "मिति", typeEn: "Type", typeNe: "प्रकार", descEn: "Description", descNe: "विवरण", accountEn: "Account", accountNe: "खाता", amountEn: "Amount", amountNe: "रकम", statusEn: "Status", statusNe: "स्थिति" };

export default function OverviewPage() {
  const { t } = useLanguage();

  const kpi = kpiData.map((k) => ({
    title: t(k.titleEn, k.titleNe),
    value: k.value,
    description: t(k.descriptionEn, k.descriptionNe),
    icon: k.icon,
    variant: k.variant,
  }));

  const recentColumns: Column<(typeof recentTransactions)[0]>[] = [
    { key: "date", header: t(tableHeaders.dateEn, tableHeaders.dateNe), sortable: true },
    { key: "type", header: t(tableHeaders.typeEn, tableHeaders.typeNe), sortable: true },
    {
      key: "description", header: t(tableHeaders.descEn, tableHeaders.descNe), className: "min-w-[200px]",
      render: (row) => t(row.descriptionEn, row.descriptionNe),
    },
    {
      key: "account", header: t(tableHeaders.accountEn, tableHeaders.accountNe), sortable: true,
      render: (row) => t(row.accountEn, row.accountNe),
    },
    {
      key: "amount", header: t(tableHeaders.amountEn, tableHeaders.amountNe), sortable: true,
      render: (row) => <span className="font-medium tabular-nums">रू {row.amount.toLocaleString()}</span>,
    },
    {
      key: "status", header: t(tableHeaders.statusEn, tableHeaders.statusNe),
      render: (row) => (
        <Badge variant={row.status === "approved" ? "success" : "warning"}>
          {row.status === "approved" ? t("Approved", "स्वीकृत") : t("Draft", "मस्यौदा")}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Dashboard", "ड्यासबोर्ड")}
        titleNe="ड्यासबोर्ड"
        description={t("Real-time overview of your organization's financial health", "तपाईंको संस्थाको वित्तीय स्वास्थ्यको वास्तविक-समय सिंहावलोकन")}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpi.map((k) => <StatCard key={k.title} {...k} />)}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">{t("Recent Transactions", "हालैका कारोबारहरू")}</h2>
            <a href="/accounting/journal" className="text-xs text-accent hover:underline">{t("View all", "सबै हेर्नुहोस्")}</a>
          </div>
          <DataTable columns={recentColumns} data={recentTransactions} keyExtractor={(r) => r.id} />
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-semibold">{t("Alerts & Reminders", "सूचना र सम्झनाहरू")}</h2>
          <div className="space-y-3">
            {alerts.map((a) => (
              <div key={a.id} className="flex items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-secondary/50">
                <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                  a.type === "warning" ? "bg-warning/10 text-warning" : a.type === "info" ? "bg-accent/10 text-accent" : "bg-success/10 text-success"
                }`}>
                  <a.icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">{t(a.messageEn, a.messageNe)}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{t(a.timeEn, a.timeNe)}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <h2 className="mb-3 text-sm font-semibold">{t("Quick Actions", "द्रुत कार्यहरू")}</h2>
            <div className="grid grid-cols-2 gap-2">
              {[
                { labelEn: QUICK_ACTIONS.newInvoice.en, labelNe: QUICK_ACTIONS.newInvoice.np, href: "/sales/invoices" },
                { labelEn: QUICK_ACTIONS.journalEntry.en, labelNe: QUICK_ACTIONS.journalEntry.np, href: "/accounting/journal" },
                { labelEn: QUICK_ACTIONS.addProduct.en, labelNe: QUICK_ACTIONS.addProduct.np, href: "/inventory/products" },
                { labelEn: QUICK_ACTIONS.runPayroll.en, labelNe: QUICK_ACTIONS.runPayroll.np, href: "/payroll/salary" },
              ].map((action) => (
                <a key={action.href} href={action.href}
                  className="rounded-md border px-3 py-2 text-center text-xs font-medium transition-colors hover:bg-secondary hover:border-accent/50">
                  {t(action.labelEn, action.labelNe)}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
