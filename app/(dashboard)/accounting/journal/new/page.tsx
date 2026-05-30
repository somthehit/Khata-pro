"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { NepaliDatePicker } from "@/components/shared/nepali-date-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/lib/utils/language";
import { getTodayBs, parseBsDate, bsToAd } from "@/lib/utils/date";
import { Trash2, Save, ArrowLeft, Plus, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface COAAccount {
  id: string;
  code: string;
  name: string;
  nameNe: string | null;
  type: string;
  level: number;
}

interface JournalLine {
  id: string;
  accountId: string;
  accountCode: string;
  accountName: string;
  debit: string;
  credit: string;
  narration: string;
}

const defaultLine = (): JournalLine => ({
  id: crypto.randomUUID(),
  accountId: "",
  accountCode: "",
  accountName: "",
  debit: "",
  credit: "",
  narration: "",
});

const transactionTypes = [
  { value: "journal", label: "Journal Voucher", labelNe: "जर्नल भाउचर" },
  { value: "payment", label: "Payment Voucher", labelNe: "भुक्तानी भाउचर" },
  { value: "receipt", label: "Receipt Voucher", labelNe: "प्राप्ति भाउचर" },
  { value: "contra", label: "Contra Voucher", labelNe: "कन्ट्रा भाउचर" },
  { value: "sales", label: "Sales Entry", labelNe: "बिक्री प्रविष्टि" },
  { value: "purchase", label: "Purchase Entry", labelNe: "खरिद प्रविष्टि" },
];

export default function NewJournalEntryPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [accounts, setAccounts] = useState<COAAccount[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [lines, setLines] = useState<JournalLine[]>([defaultLine(), defaultLine()]);
  const [transactionType, setTransactionType] = useState("journal");
  const [entryDate, setEntryDate] = useState(getTodayBs());
  const [reference, setReference] = useState("");
  const [narration, setNarration] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/coa")
      .then((res) => res.json())
      .then((data) => {
        if (data.accounts) setAccounts(data.accounts.filter((a: COAAccount) => a.level >= 2));
      })
      .catch(console.error)
      .finally(() => setAccountsLoading(false));
  }, []);

  const addLine = () => setLines([...lines, defaultLine()]);
  const removeLine = (id: string) => {
    if (lines.length <= 2) return;
    setLines(lines.filter((l) => l.id !== id));
  };

  const updateLine = (id: string, field: keyof JournalLine, value: string) => {
    setLines(lines.map((l) => {
      if (l.id !== id) return l;
      const updated = { ...l, [field]: value };
      if (field === "accountId") {
        const acct = accounts.find((a) => a.id === value);
        if (acct) {
          updated.accountCode = acct.code;
          updated.accountName = acct.name;
        }
      }
      return updated;
    }));
  };

  const totalDebit = lines.reduce((s, l) => s + (Number(l.debit) || 0), 0);
  const totalCredit = lines.reduce((s, l) => s + (Number(l.credit) || 0), 0);
  const diff = Math.abs(totalDebit - totalCredit);
  const isBalanced = diff < 0.01;
  const hasEmptyAccount = lines.some((l) => !l.accountId);
  const hasZeroAmount = lines.every((l) => !Number(l.debit) && !Number(l.credit));

  async function handleSave() {
    setError("");
    if (hasEmptyAccount) {
      setError(t("Please select an account for each line", "प्रत्येक लाइनको लागि खाता चयन गर्नुहोस्"));
      return;
    }
    if (hasZeroAmount) {
      setError(t("At least one line must have a debit or credit amount", "कम्तिमा एउटा लाइनमा डेबिट वा क्रेडिट रकम हुनुपर्छ"));
      return;
    }
    if (!isBalanced) {
      setError(t("Debit and credit totals must be equal", "डेबिट र क्रेडिट जम्मा बराबर हुनुपर्छ"));
      return;
    }

    setSaving(true);
    try {
      const body = {
        entryDate,
        entryDateAd: (() => {
          const parsed = parseBsDate(entryDate);
          const ad = parsed ? bsToAd(parsed.year, parsed.month, parsed.day) : null;
          return ad ? new Date(ad.year, ad.month - 1, ad.day).toISOString() : new Date().toISOString();
        })(),
        transactionType,
        reference: reference || undefined,
        narration: narration || undefined,
        items: lines
          .filter((l) => l.accountId && (Number(l.debit) || Number(l.credit)))
          .map((l) => ({
            accountId: l.accountId,
            debit: l.debit || "0",
            credit: l.credit || "0",
            narration: l.narration || undefined,
          })),
      };

      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || t("Failed to save", "बचत गर्न असफल"));
        return;
      }

      router.push("/accounting/journal");
      router.refresh();
    } catch {
      setError(t("Failed to save", "बचत गर्न असफल"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="New Journal Entry"
        titleNe="नयाँ जर्नल प्रविष्टि"
        description={t("Record a financial transaction with balanced debit and credit", "डेबिट र क्रेडिट सन्तुलित गरी वित्तीय कारोबार रेकर्ड गर्नुहोस्")}
        actions={
          <Link href="/accounting/journal">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-1 h-3.5 w-3.5" />
              {t("Back", "फर्कनुहोस्")}
            </Button>
          </Link>
        }
      />

      <div className="space-y-6">
        {error && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="rounded-lg border bg-card p-4">
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="space-y-1.5">
              <NepaliDatePicker
                value={entryDate}
                onChange={setEntryDate}
                label="Date (BS)"
                labelNe="मिति (बीएस)"
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t("Transaction Type", "कारोबार प्रकार")}</Label>
              <Select value={transactionType} onValueChange={setTransactionType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {transactionTypes.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {t(opt.label, opt.labelNe)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>{t("Reference No.", "सन्दर्भ नं.")}</Label>
              <Input value={reference} onChange={(e) => setReference(e.target.value)} placeholder={t("Optional", "वैकल्पिक")} />
            </div>
            <div className="space-y-1.5">
              <Label>&nbsp;</Label>
              <div className="flex h-10 items-center gap-2 rounded-md border border-success/30 bg-success/5 px-3 text-xs font-medium text-success">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {t(isBalanced ? "Balanced" : "Unbalanced", isBalanced ? "सन्तुलित" : "असन्तुलित")}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-card">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="font-semibold">{t("Journal Lines", "जर्नल लाइनहरू")}</h2>
            <Button variant="outline" size="sm" onClick={addLine}>
              <Plus className="mr-1 h-3.5 w-3.5" /> {t("Add Line", "लाइन थप्नुहोस्")}
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-xs text-muted-foreground">
                  <th className="px-3 py-2 text-left font-medium w-8">#</th>
                  <th className="px-3 py-2 text-left font-medium min-w-[200px]">{t("Account", "खाता")}</th>
                  <th className="px-3 py-2 text-right font-medium w-32">{t("Debit (रू)", "डेबिट (रू)")}</th>
                  <th className="px-3 py-2 text-right font-medium w-32">{t("Credit (रू)", "क्रेडिट (रू)")}</th>
                  <th className="px-3 py-2 text-left font-medium min-w-[150px]">{t("Narration", "विवरण")}</th>
                  <th className="px-3 py-2 w-10" />
                </tr>
              </thead>
              <tbody>
                {lines.map((line, i) => (
                  <tr key={line.id} className="border-b last:border-0 hover:bg-secondary/20">
                    <td className="px-3 py-2 text-xs text-muted-foreground text-center">{i + 1}</td>
                    <td className="px-3 py-2">
                      {accountsLoading ? (
                        <div className="flex h-8 items-center gap-2 text-xs text-muted-foreground">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          {t("Loading...", "लोड हुँदै...")}
                        </div>
                      ) : (
                        <Select
                          value={line.accountId}
                          onValueChange={(v) => updateLine(line.id, "accountId", v)}
                        >
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue placeholder={t("Select account...", "खाता चयन गर्नुहोस्...")} />
                          </SelectTrigger>
                          <SelectContent>
                            {accounts.map((acct) => (
                              <SelectItem key={acct.id} value={acct.id} className="text-xs">
                                {acct.code} - {acct.name}{acct.nameNe ? ` (${acct.nameNe})` : ""}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                      {line.accountCode && (
                        <span className="ml-2 text-[10px] text-muted-foreground">{line.accountCode}</span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        type="number"
                        step="0.01"
                        className="h-8 text-right text-xs"
                        placeholder="0.00"
                        value={line.debit}
                        onChange={(e) => {
                          updateLine(line.id, "debit", e.target.value);
                          if (Number(e.target.value) > 0) {
                            updateLine(line.id, "credit", "");
                          }
                        }}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        type="number"
                        step="0.01"
                        className="h-8 text-right text-xs"
                        placeholder="0.00"
                        value={line.credit}
                        onChange={(e) => {
                          updateLine(line.id, "credit", e.target.value);
                          if (Number(e.target.value) > 0) {
                            updateLine(line.id, "debit", "");
                          }
                        }}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        className="h-8 text-xs"
                        placeholder={t("Optional", "वैकल्पिक")}
                        value={line.narration}
                        onChange={(e) => updateLine(line.id, "narration", e.target.value)}
                      />
                    </td>
                    <td className="px-3 py-2 text-center">
                      <button
                        onClick={() => removeLine(line.id)}
                        className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-30"
                        disabled={lines.length <= 2}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t bg-secondary/20 font-medium">
                  <td colSpan={2} className="px-3 py-2 text-right text-xs text-muted-foreground">
                    {t("Totals", "जम्मा")}:
                  </td>
                  <td className="px-3 py-2 text-right text-xs font-mono">
                    रू {totalDebit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-3 py-2 text-right text-xs font-mono">
                    रू {totalCredit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td colSpan={2} className="px-3 py-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium ${
                        isBalanced
                          ? "bg-success/10 text-success"
                          : "bg-destructive/10 text-destructive"
                      }`}
                    >
                      {isBalanced
                        ? <><CheckCircle2 className="h-3 w-3" /> {t("Balanced", "सन्तुलित")}</>
                        : <><AlertCircle className="h-3 w-3" /> {t("Diff", "फरक")}: रू {diff.toFixed(2)}</>
                      }
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <Label className="mb-1.5 block">{t("Narration / Description", "विवरण / वर्णन")}</Label>
          <textarea
            className="h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-ring"
            placeholder={t("Enter description for this entry...", "यो प्रविष्टिको लागि विवरण प्रविष्ट गर्नुहोस्...")}
            value={narration}
            onChange={(e) => setNarration(e.target.value)}
          />
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link href="/accounting/journal">
            <Button variant="outline">{t("Cancel", "रद्द गर्नुहोस्")}</Button>
          </Link>
          <Button onClick={handleSave} disabled={saving || !isBalanced || hasEmptyAccount || hasZeroAmount}>
            {saving ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Save className="mr-1.5 h-4 w-4" />}
            {t("Save & Post", "सुरक्षित गर्नुहोस् र पोस्ट गर्नुहोस्")}
          </Button>
        </div>
      </div>
    </div>
  );
}
