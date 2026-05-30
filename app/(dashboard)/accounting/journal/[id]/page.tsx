"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/utils/language";
import Link from "next/link";
import {
  Loader2, ArrowLeft, AlertTriangle, FileText,
} from "lucide-react";

interface JournalItem {
  id: string;
  accountId: string;
  debit: string;
  credit: string;
  narration: string | null;
  accountCode: string;
  accountName: string;
  accountNameNe: string | null;
}

interface JournalEntry {
  id: string;
  entryNumber: string | null;
  entryDate: string;
  entryDateAd: string;
  transactionType: string;
  reference: string | null;
  narration: string | null;
  narrationNe: string | null;
  chequeNo: string | null;
  status: string;
  isPosted: boolean;
  createdAt: string;
  items: JournalItem[];
}

const typeLabels: Record<string, { label: string; labelNe: string }> = {
  journal: { label: "Journal Voucher", labelNe: "जर्नल भाउचर" },
  payment: { label: "Payment Voucher", labelNe: "भुक्तानी भाउचर" },
  receipt: { label: "Receipt Voucher", labelNe: "प्राप्ति भाउचर" },
  contra: { label: "Contra Voucher", labelNe: "कन्ट्रा भाउचर" },
  sales: { label: "Sales Entry", labelNe: "बिक्री प्रविष्टि" },
  purchase: { label: "Purchase Entry", labelNe: "खरिद प्रविष्टि" },
};

export default function JournalDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { t } = useLanguage();
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/journal/${params.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) { setError(data.error); return; }
        setEntry(data.entry);
      })
      .catch(() => setError("Failed to load journal entry"))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !entry) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <AlertTriangle className="h-12 w-12 text-destructive" />
        <p className="text-lg font-medium">{error || t("Entry not found", "प्रविष्टि फेला परेन")}</p>
        <Button variant="outline" size="sm" onClick={() => router.push("/accounting/journal")}>
          <ArrowLeft className="mr-1 h-4 w-4" /> {t("Back to Journal", "जर्नलमा फर्कनुहोस्")}
        </Button>
      </div>
    );
  }

  const totalDebit = entry.items.reduce((s, i) => s + Number(i.debit), 0);
  const totalCredit = entry.items.reduce((s, i) => s + Number(i.credit), 0);

  return (
    <div>
      <PageHeader
        title={entry.entryNumber || "Journal Entry"}
        titleNe="जर्नल प्रविष्टि"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Journal Entries", href: "/accounting/journal" },
          { label: entry.entryNumber || "Detail" },
        ]}
        actions={
          <Link href="/accounting/journal">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-1 h-3.5 w-3.5" />
              {t("Back", "फर्कनुहोस्")}
            </Button>
          </Link>
        }
      />

      <div className="mb-6 rounded-lg border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold">{entry.entryNumber || "-"}</h2>
              {entry.status === "approved" ? (
                <Badge variant="success" className="text-[10px]">{t("Approved", "स्वीकृत")}</Badge>
              ) : entry.status === "rejected" ? (
                <Badge variant="destructive" className="text-[10px]">{t("Rejected", "अस्वीकृत")}</Badge>
              ) : (
                <Badge variant="secondary" className="text-[10px]">{t("Draft", "मस्यौदा")}</Badge>
              )}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span>{t("Date", "मिति")}: {entry.entryDate}</span>
              <span>
                {t("Type", "प्रकार")}: {t(typeLabels[entry.transactionType]?.label ?? entry.transactionType, typeLabels[entry.transactionType]?.labelNe ?? entry.transactionType)}
              </span>
              {entry.reference && <span>{t("Ref", "सन्दर्भ")}: {entry.reference}</span>}
              {entry.chequeNo && <span>{t("Cheque", "चेक")}: {entry.chequeNo}</span>}
            </div>
          </div>
        </div>
        {entry.narration && (
          <p className="mt-3 text-sm text-muted-foreground border-t pt-3">{entry.narration}</p>
        )}
      </div>

      <div className="rounded-lg border bg-card">
        <div className="border-b px-5 py-3">
          <h3 className="font-semibold">{t("Journal Lines", "जर्नल लाइनहरू")}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-xs text-muted-foreground">
                <th className="px-5 py-3 text-left font-medium">#</th>
                <th className="px-5 py-3 text-left font-medium">{t("Account Code", "खाता कोड")}</th>
                <th className="px-5 py-3 text-left font-medium">{t("Account Name", "खाता नाम")}</th>
                <th className="px-5 py-3 text-right font-medium">{t("Debit", "डेबिट")}</th>
                <th className="px-5 py-3 text-right font-medium">{t("Credit", "क्रेडिट")}</th>
                <th className="px-5 py-3 text-left font-medium">{t("Narration", "विवरण")}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {entry.items.map((item, i) => (
                <tr key={item.id} className="hover:bg-secondary/20">
                  <td className="px-5 py-3 text-xs text-muted-foreground">{i + 1}</td>
                  <td className="px-5 py-3 font-mono text-xs">{item.accountCode}</td>
                  <td className="px-5 py-3">{item.accountName}</td>
                  <td className="px-5 py-3 text-right font-mono text-xs">
                    {Number(item.debit) > 0 ? `रू ${Number(item.debit).toLocaleString()}` : "-"}
                  </td>
                  <td className="px-5 py-3 text-right font-mono text-xs">
                    {Number(item.credit) > 0 ? `रू ${Number(item.credit).toLocaleString()}` : "-"}
                  </td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{item.narration || "-"}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t bg-secondary/20 font-medium">
                <td colSpan={3} className="px-5 py-3 text-right text-xs text-muted-foreground">
                  {t("Totals", "जम्मा")}:
                </td>
                <td className="px-5 py-3 text-right font-mono text-xs">
                  रू {totalDebit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
                <td className="px-5 py-3 text-right font-mono text-xs">
                  रू {totalCredit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
