"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/utils/language";
import {
  DASHBOARD, KPI, CHART, TAX, TABLE, EMPTY,
  QUICK_ACTIONS, MONTH_LIST, NAV, HEADER as HEADER_T,
} from "@/lib/translations";
import {
  DollarSign, Receipt, TrendingUp, Building2,
  AlertTriangle, Clock, ArrowUpRight, Eye,
  Search, Download, RefreshCw, ChevronRight,
} from "lucide-react";

interface DashboardData {
  organization: { id: string; name: string; slug: string; pan?: string; email?: string; phone?: string };
  fiscalYear: { label: string; bsYear: number; isActive: boolean } | null;
  kpis: {
    totalSales: string; totalSalesChange: string; vatPayable: string;
    vatDueDays: number; overdueEmi: string; overdueCount: number;
    totalAssets: string; assetTrend: string;
  };
  recentEntries: Array<{
    id: string; entryDate: string; entryNumber: string;
    narration: string; accountName: string; debit: string; credit: string;
  }>;
}

const quickActions = [
  { labelKey: QUICK_ACTIONS.newInvoice, href: "/sales/invoices" },
  { labelKey: QUICK_ACTIONS.journalEntry, href: "/accounting/journal" },
  { labelKey: QUICK_ACTIONS.addProduct, href: "/inventory/products" },
];

export default function OrgOverviewPage() {
  const params = useParams<{ orgSlug: string }>();
  const router = useRouter();
  const { t } = useLanguage();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) { router.push("/login"); return; }
      try {
        const orgRes = await fetch(`/api/org/${params.orgSlug}`);
        if (!orgRes.ok) {
          if (orgRes.status === 404) { setError("Organization not found"); return; }
          router.push("/overview"); return;
        }
        const orgData = await orgRes.json();
        const dashRes = await fetch(`/api/dashboard?orgId=${orgData.organization.id}`);
        const dashData = dashRes.ok ? await dashRes.json() : null;
        setData({
          organization: orgData.organization,
          fiscalYear: orgData.fiscalYear,
          kpis: dashData?.kpis ?? {
            totalSales: "रू 0.00", totalSalesChange: "+0%", vatPayable: "रू 0.00",
            vatDueDays: 0, overdueEmi: "रू 0.00", overdueCount: 0,
            totalAssets: "रू 0.00", assetTrend: t("No Data", "कुनै डाटा छैन"),
          },
          recentEntries: dashData?.recentEntries ?? [],
        });
      } catch { setError(t("Failed to load dashboard", "ड्यासबोर्ड लोड गर्न असफल")); }
      finally { setLoading(false); }
    });
  }, [params.orgSlug, router, t]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <AlertTriangle className="h-12 w-12 text-destructive" />
        <p className="text-lg font-medium">{error}</p>
        <button onClick={() => router.push("/login")} className="text-sm text-accent hover:underline">
          {t("Return to login", "लगइनमा फर्कनुहोस्")}
        </button>
      </div>
    );
  }

  const fyw = data?.fiscalYear
    ? ` — ${t("FY", "आव")} ${data.fiscalYear.label}`
    : "";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">
            {t(DASHBOARD.executiveDashboard.en, DASHBOARD.executiveDashboard.np)}
          </h1>
          <p className="text-sm text-muted-foreground">
            {data?.organization.name}{fyw}
          </p>
        </div>
        <div className="flex gap-2">
          <button className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-secondary transition-colors">
            <Download className="h-3.5 w-3.5" />
            {t(DASHBOARD.exportPdf.en, DASHBOARD.exportPdf.np)}
          </button>
          <button className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
            <RefreshCw className="h-3.5 w-3.5" />
            {t(DASHBOARD.syncIrd.en, DASHBOARD.syncIrd.np)}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: TrendingUp, label: KPI.totalSales, value: data?.kpis.totalSales, badge: "+12.4%", badgeClass: "text-emerald-600" },
          { icon: DollarSign, label: KPI.vatPayable, value: data?.kpis.vatPayable, badge: `${t(KPI.dueInDays.en, KPI.dueInDays.np)} 5 ${t("days", "दिन")}`, badgeClass: "text-muted-foreground" },
          { icon: AlertTriangle, label: KPI.overdueEmi, value: data?.kpis.overdueEmi, badge: `${data?.kpis.overdueCount ?? 0} ${t(KPI.accounts.en, KPI.accounts.np)}`, badgeClass: "text-destructive" },
          { icon: Building2, label: KPI.totalAssets, value: data?.kpis.totalAssets, badge: t("Active Growth", "सक्रिय वृद्धि"), badgeClass: "text-blue-600" },
        ].map((card) => (
          <div key={card.label.en} className="rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex justify-between items-start mb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary">
                <card.icon className="h-4 w-4 text-secondary-foreground" />
              </div>
              <span className={`text-xs font-medium ${card.badgeClass}`}>{card.badge}</span>
            </div>
            <p className="text-xs text-muted-foreground mb-0.5">{t(card.label.en, card.label.np)}</p>
            <p className="text-xl font-semibold tabular-nums">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold">{t(CHART.revenueVsExpense.en, CHART.revenueVsExpense.np)}</h3>
            <div className="flex gap-4">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-accent" />
                <span className="text-xs text-muted-foreground">{t(CHART.revenue.en, CHART.revenue.np)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-warning/60" />
                <span className="text-xs text-muted-foreground">{t(CHART.expenses.en, CHART.expenses.np)}</span>
              </div>
            </div>
          </div>
          <div className="h-56 flex items-end justify-between gap-3 px-2">
            {MONTH_LIST.slice(0, 6).map((month, i) => (
              <div key={month.en} className="flex-1 flex flex-col justify-end gap-1">
                <div className="w-full rounded-t bg-warning/60 transition-all hover:opacity-80" style={{ height: `${30 + i * 5}%` }} />
                <div className="w-full rounded-t bg-accent transition-all hover:opacity-80" style={{ height: `${55 + i * 6}%` }} />
                <span className="text-[10px] text-center mt-1.5 text-muted-foreground">{t(month.en, month.np)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-primary p-5 text-primary-foreground shadow-sm">
            <h3 className="font-semibold mb-3">{t(TAX.taxDeadlines.en, TAX.taxDeadlines.np)}</h3>
            <div className="space-y-3">
              <div className="rounded-lg bg-primary-foreground/10 p-3">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-medium">{t(TAX.vat09Filing.en, TAX.vat09Filing.np)}</span>
                  <span className="text-[10px] bg-destructive px-1.5 py-0.5 rounded-full font-medium">{t(TAX.critical.en, TAX.critical.np)}</span>
                </div>
                <p className="text-xs opacity-80">{t(TAX.deadline.en, TAX.deadline.np)}: Ashar 25, 2081</p>
                <p className="text-sm font-medium mt-1">{t(TAX.status.en, TAX.status.np)}: {t(TAX.pendingVerification.en, TAX.pendingVerification.np)}</p>
              </div>
              <div className="rounded-lg bg-primary-foreground/10 p-3">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-medium">{t(TAX.monthlyTds.en, TAX.monthlyTds.np)}</span>
                  <span className="text-[10px] bg-warning px-1.5 py-0.5 rounded-full font-medium text-black">{t(TAX.urgent.en, TAX.urgent.np)}</span>
                </div>
                <p className="text-xs opacity-80">{t(TAX.deadline.en, TAX.deadline.np)}: Ashar 30, 2081</p>
                <p className="text-sm font-medium mt-1">{t(TAX.status.en, TAX.status.np)}: {t(TAX.calculationPhase.en, TAX.calculationPhase.np)}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border bg-card p-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-accent" />
              <div>
                <p className="text-sm font-medium">{t("Audit Logs", "अडिट लगहरू")}</p>
                <p className="text-xs text-muted-foreground">{t("Track all changes", "सबै परिवर्तनहरू ट्र्याक गर्नुहोस्")}</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </div>

          <div className="rounded-xl border bg-card p-4 shadow-sm space-y-3">
            <h3 className="text-sm font-semibold">{t("Quick Actions", "द्रुत कार्यहरू")}</h3>
            <div className="grid grid-cols-2 gap-2">
              {quickActions.map((action) => (
                <a key={action.labelKey.en} href={action.href}
                  className="rounded-md border px-3 py-2 text-center text-xs font-medium transition-colors hover:bg-secondary hover:border-accent/50">
                  {t(action.labelKey.en, action.labelKey.np)}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-5 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-semibold">{t("Recent Journal Entries", "हालैका जर्नल प्रविष्टिहरू")}</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input type="text" placeholder={t(TABLE.searchEntries.en, TABLE.searchEntries.np)}
              className="h-9 w-56 rounded-md border pl-8 pr-3 text-xs outline-none focus:border-accent focus:ring-1 focus:ring-accent" />
          </div>
        </div>

        {data?.recentEntries && data.recentEntries.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  {[
                    TABLE.dateBs, TABLE.voucherNo, TABLE.particulars,
                    TABLE.accountHead, TABLE.debit, TABLE.credit, TABLE.action,
                  ].map((col) => (
                    <th key={col.en} className={`px-5 py-3 text-xs font-medium text-muted-foreground uppercase ${
                      [TABLE.debit, TABLE.credit].includes(col) ? "text-right" : col === TABLE.action ? "text-center" : "text-left"
                    }`}>
                      {t(col.en, col.np)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.recentEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-5 py-3">{entry.entryDate}</td>
                    <td className="px-5 py-3 font-medium">{entry.entryNumber}</td>
                    <td className="px-5 py-3 max-w-[200px] truncate">{entry.narration}</td>
                    <td className="px-5 py-3">{entry.accountName}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{entry.debit}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{entry.credit}</td>
                    <td className="px-5 py-3 text-center">
                      <button className="p-1 hover:bg-muted rounded transition-colors text-accent">
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center py-16 text-center">
            <Receipt className="h-10 w-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm font-medium text-muted-foreground">{t(EMPTY.noEntries.en, EMPTY.noEntries.np)}</p>
            <p className="text-xs text-muted-foreground/60 mt-1">{t(EMPTY.startRecording.en, EMPTY.startRecording.np)}</p>
          </div>
        )}

        <div className="p-4 border-t flex justify-center">
          <a href="/accounting/journal"
            className="text-xs font-medium text-accent hover:underline inline-flex items-center gap-1">
            {t(TABLE.viewAll.en, TABLE.viewAll.np)} <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
