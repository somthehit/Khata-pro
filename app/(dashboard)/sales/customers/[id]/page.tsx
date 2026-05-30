"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/utils/language";
import {
  Loader2, ArrowLeft, Phone, Mail, MapPin, FileText,
  DollarSign, Receipt, TrendingUp, AlertTriangle,
  ChevronRight, ExternalLink,
} from "lucide-react";
import Link from "next/link";

interface Customer {
  id: string;
  name: string;
  nameNe: string | null;
  email: string | null;
  phone: string | null;
  pan: string | null;
  vatNumber: string | null;
  address: string | null;
  creditLimit: string;
  paymentTerms: number | null;
  isActive: boolean;
  createdAt: string;
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  totalAmount: string;
  paymentStatus: string;
  status: string;
}

interface Payment {
  id: string;
  invoiceId: string;
  amount: string;
  paymentMethod: string;
  paymentDate: string;
}

interface Stats {
  totalInvoiced: number;
  totalPaid: number;
  outstanding: number;
  invoiceCount: number;
  paidCount: number;
}

export default function CustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { t } = useLanguage();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/customers/${params.id}/detail`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) { setError(data.error); return; }
        setCustomer(data.customer);
        setInvoices(data.invoices);
        setPayments(data.payments);
        setStats(data.stats);
      })
      .catch(() => setError("Failed to load customer"))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <AlertTriangle className="h-12 w-12 text-destructive" />
        <p className="text-lg font-medium">{error || t("Customer not found", "ग्राहक फेला परेन")}</p>
        <Button variant="outline" size="sm" onClick={() => router.push("/sales/customers")}>
          <ArrowLeft className="mr-1 h-4 w-4" /> {t("Back to Customers", "ग्राहकहरूमा फर्कनुहोस्")}
        </Button>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={customer.name}
        titleNe={customer.nameNe ?? undefined}
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Customers", href: "/sales/customers" },
          { label: customer.name },
        ]}
        actions={
          <Link href="/sales/customers">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-1 h-3.5 w-3.5" />
              {t("Back", "फर्कनुहोस्")}
            </Button>
          </Link>
        }
      />

      {/* Customer Info Card */}
      <div className="mb-6 rounded-lg border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold">{customer.name}</h2>
              {customer.nameNe && (
                <span className="text-sm text-muted-foreground">({customer.nameNe})</span>
              )}
              {customer.isActive ? (
                <Badge variant="success" className="text-[10px]">{t("Active", "सक्रिय")}</Badge>
              ) : (
                <Badge variant="destructive" className="text-[10px]">{t("Inactive", "निष्क्रिय")}</Badge>
              )}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {customer.phone && (
                <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> {customer.phone}</span>
              )}
              {customer.email && (
                <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> {customer.email}</span>
              )}
              {customer.address && (
                <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {customer.address}</span>
              )}
            </div>
          </div>
          <div className="flex gap-4 text-sm">
            {customer.pan && (
              <div className="text-right">
                <p className="text-xs text-muted-foreground">{t("PAN", "पान")}</p>
                <p className="font-mono font-medium">{customer.pan}</p>
              </div>
            )}
            {customer.vatNumber && (
              <div className="text-right">
                <p className="text-xs text-muted-foreground">{t("VAT", "भ्याट")}</p>
                <p className="font-mono font-medium">{customer.vatNumber}</p>
              </div>
            )}
            {Number(customer.creditLimit) > 0 && (
              <div className="text-right">
                <p className="text-xs text-muted-foreground">{t("Credit Limit", "क्रेडिट सीमा")}</p>
                <p className="font-medium">रू {Number(customer.creditLimit).toLocaleString()}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title={t("Total Invoiced", "कुल बीजक")}
            value={`रू ${stats.totalInvoiced.toLocaleString()}`}
            icon={Receipt}
            variant="default"
          />
          <StatCard
            title={t("Total Paid", "कुल भुक्तानी")}
            value={`रू ${stats.totalPaid.toLocaleString()}`}
            icon={TrendingUp}
            variant="success"
          />
          <StatCard
            title={t("Outstanding", "बक्यौता")}
            value={`रू ${stats.outstanding.toLocaleString()}`}
            icon={DollarSign}
            variant={stats.outstanding > 0 ? "warning" : "success"}
          />
          <StatCard
            title={t("Invoices", "बीजकहरू")}
            value={String(stats.invoiceCount)}
            description={`${stats.paidCount} ${t("paid", "भुक्तानी भएको")}`}
            icon={FileText}
          />
        </div>
      )}

      {/* Invoices Table */}
      <div className="mb-6 rounded-lg border bg-card">
        <div className="border-b px-5 py-3">
          <h3 className="font-semibold">{t("Invoice History", "बीजक इतिहास")}</h3>
        </div>
        {invoices.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-muted-foreground">
            {t("No invoices yet", "अहिलेसम्म कुनै बीजक छैन")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-xs text-muted-foreground">
                  <th className="px-5 py-3 text-left font-medium">{t("Invoice No.", "बीजक नं.")}</th>
                  <th className="px-5 py-3 text-left font-medium">{t("Date", "मिति")}</th>
                  <th className="px-5 py-3 text-right font-medium">{t("Amount", "रकम")}</th>
                  <th className="px-5 py-3 text-center font-medium">{t("Payment", "भुक्तानी")}</th>
                  <th className="px-5 py-3 text-center font-medium">{t("Status", "स्थिति")}</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-secondary/30 transition-colors">
                    <td className="px-5 py-3 font-medium">{inv.invoiceNumber}</td>
                    <td className="px-5 py-3 text-muted-foreground">{inv.invoiceDate}</td>
                    <td className="px-5 py-3 text-right font-mono">
                      रू {Number(inv.totalAmount).toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-center">
                      {inv.paymentStatus === "paid" ? (
                        <Badge variant="success" className="text-[10px]">
                          {t("Paid", "भुक्तानी भयो")}
                        </Badge>
                      ) : inv.paymentStatus === "partial" ? (
                        <Badge variant="warning" className="text-[10px]">
                          {t("Partial", "आंशिक")}
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="text-[10px]">
                          {t("Unpaid", "भुक्तानी बाँकी")}
                        </Badge>
                      )}
                    </td>
                    <td className="px-5 py-3 text-center">
                      {inv.status === "cancelled" ? (
                        <Badge variant="destructive" className="text-[10px]">
                          {t("Cancelled", "रद्द")}
                        </Badge>
                      ) : inv.status === "confirmed" ? (
                        <Badge variant="success" className="text-[10px]">
                          {t("Confirmed", "पुष्टि")}
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px]">
                          {t("Draft", "मस्यौदा")}
                        </Badge>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <ChevronRight className="h-4 w-4 inline text-muted-foreground" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Payments */}
      {payments.length > 0 && (
        <div className="rounded-lg border bg-card">
          <div className="border-b px-5 py-3">
            <h3 className="font-semibold">{t("Payment History", "भुक्तानी इतिहास")}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-xs text-muted-foreground">
                  <th className="px-5 py-3 text-left font-medium">{t("Date", "मिति")}</th>
                  <th className="px-5 py-3 text-left font-medium">{t("Method", "विधि")}</th>
                  <th className="px-5 py-3 text-right font-medium">{t("Amount", "रकम")}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-secondary/30 transition-colors">
                    <td className="px-5 py-3 text-muted-foreground">
                      {new Date(p.paymentDate).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3 capitalize">{p.paymentMethod}</td>
                    <td className="px-5 py-3 text-right font-mono">
                      रू {Number(p.amount).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
