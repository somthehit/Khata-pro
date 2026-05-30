"use client";

import { useEffect, useState, useCallback } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/lib/utils/language";
import Link from "next/link";
import {
  Plus, Loader2, Search, ChevronRight, Eye, FileText,
} from "lucide-react";

interface JournalItem {
  id: string;
  journalEntryId: string;
  accountId: string;
  debit: string;
  credit: string;
  narration: string | null;
  accountCode: string;
  accountName: string;
}

interface JournalEntry {
  id: string;
  entryNumber: string | null;
  entryDate: string;
  transactionType: string;
  reference: string | null;
  narration: string | null;
  status: string;
  isPosted: boolean;
  createdAt: string;
  items: JournalItem[];
  totalDebit: number;
  totalCredit: number;
}

const typeOptions = [
  { value: "all", label: "All Types", labelNe: "सबै प्रकार" },
  { value: "journal", label: "Journal Voucher", labelNe: "जर्नल भाउचर" },
  { value: "payment", label: "Payment Voucher", labelNe: "भुक्तानी भाउचर" },
  { value: "receipt", label: "Receipt Voucher", labelNe: "प्राप्ति भाउचर" },
  { value: "contra", label: "Contra Voucher", labelNe: "कन्ट्रा भाउचर" },
  { value: "sales", label: "Sales Entry", labelNe: "बिक्री प्रविष्टि" },
  { value: "purchase", label: "Purchase Entry", labelNe: "खरिद प्रविष्टि" },
];

const statusOptions = [
  { value: "all", label: "All Status", labelNe: "सबै स्थिति" },
  { value: "draft", label: "Draft", labelNe: "मस्यौदा" },
  { value: "approved", label: "Approved", labelNe: "स्वीकृत" },
  { value: "rejected", label: "Rejected", labelNe: "अस्वीकृत" },
];

const typeLabels: Record<string, { label: string; labelNe: string }> = {
  journal: { label: "Journal", labelNe: "जर्नल" },
  payment: { label: "Payment", labelNe: "भुक्तानी" },
  receipt: { label: "Receipt", labelNe: "प्राप्ति" },
  contra: { label: "Contra", labelNe: "कन्ट्रा" },
  sales: { label: "Sales", labelNe: "बिक्री" },
  purchase: { label: "Purchase", labelNe: "खरिद" },
};

export default function JournalPage() {
  const { t } = useLanguage();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [total, setTotal] = useState(0);

  const fetchEntries = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (typeFilter !== "all") params.set("type", typeFilter);
    if (statusFilter !== "all") params.set("status", statusFilter);

    fetch(`/api/journal?${params}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.entries) setEntries(data.entries);
        if (data.total !== undefined) setTotal(data.total);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [search, typeFilter, statusFilter]);

  useEffect(() => { fetchEntries(); }, [fetchEntries]);

  return (
    <div>
      <PageHeader
        title="Journal Entries"
        titleNe="जर्नल प्रविष्टिहरू"
        description="Record and manage all financial transactions"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Journal Entries" },
        ]}
        actions={
          <Link href="/accounting/journal/new">
            <Button size="sm">
              <Plus className="mr-1 h-4 w-4" /> {t("New Entry", "नयाँ प्रविष्टि")}
            </Button>
          </Link>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative max-w-xs flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t("Search entries...", "प्रविष्टिहरू खोज्नुहोस्...")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {typeOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {t(opt.label, opt.labelNe)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {t(opt.label, opt.labelNe)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-xs text-muted-foreground">
          {total} {t("entries", "प्रविष्टिहरू")}
        </span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : entries.length === 0 ? (
        <div className="rounded-lg border p-12 text-center">
          <FileText className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm font-medium text-muted-foreground">
            {t("No journal entries found", "कुनै जर्नल प्रविष्टि फेला परेन")}
          </p>
          <Link href="/accounting/journal/new">
            <Button variant="outline" size="sm" className="mt-3">
              <Plus className="mr-1 h-4 w-4" /> {t("Create first entry", "पहिलो प्रविष्टि सिर्जना गर्नुहोस्")}
            </Button>
          </Link>
        </div>
      ) : (
        <div className="rounded-lg border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-xs text-muted-foreground bg-secondary/30">
                  <th className="px-4 py-3 text-left font-medium">{t("Voucher No.", "भाउचर नं.")}</th>
                  <th className="px-4 py-3 text-left font-medium">{t("Date", "मिति")}</th>
                  <th className="px-4 py-3 text-left font-medium">{t("Type", "प्रकार")}</th>
                  <th className="px-4 py-3 text-left font-medium">{t("Narration", "विवरण")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("Debit", "डेबिट")}</th>
                  <th className="px-4 py-3 text-right font-medium">{t("Credit", "क्रेडिट")}</th>
                  <th className="px-4 py-3 text-center font-medium">{t("Status", "स्थिति")}</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y">
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-medium">
                      {entry.entryNumber || "-"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{entry.entryDate}</td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className="text-[10px]">
                        {t(typeLabels[entry.transactionType]?.label ?? entry.transactionType, typeLabels[entry.transactionType]?.labelNe ?? entry.transactionType)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 max-w-[200px] truncate text-muted-foreground">
                      {entry.narration || "-"}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs">
                      {entry.totalDebit > 0 ? `रू ${entry.totalDebit.toLocaleString()}` : "-"}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs">
                      {entry.totalCredit > 0 ? `रू ${entry.totalCredit.toLocaleString()}` : "-"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {entry.status === "approved" ? (
                        <Badge variant="success" className="text-[10px]">
                          {t("Approved", "स्वीकृत")}
                        </Badge>
                      ) : entry.status === "rejected" ? (
                        <Badge variant="destructive" className="text-[10px]">
                          {t("Rejected", "अस्वीकृत")}
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px]">
                          {t("Draft", "मस्यौदा")}
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/accounting/journal/${entry.id}`}
                        className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
                      >
                        {t("View", "हेर्नुहोस्")} <ChevronRight className="h-3 w-3" />
                      </Link>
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
