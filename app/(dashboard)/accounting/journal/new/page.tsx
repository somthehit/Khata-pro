"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared";
import { Button } from "@/components/ui";
import { Trash2, Save, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface JournalLine {
  id: string;
  accountCode: string;
  accountName: string;
  debit: string;
  credit: string;
  narration: string;
}

export default function NewJournalEntryPage() {
  const [lines, setLines] = useState<JournalLine[]>([
    { id: "1", accountCode: "", accountName: "", debit: "", credit: "", narration: "" },
    { id: "2", accountCode: "", accountName: "", debit: "", credit: "", narration: "" },
  ]);

  const removeLine = (id: string) => {
    if (lines.length <= 2) return;
    setLines(lines.filter((l) => l.id !== id));
  };

  const updateLine = (id: string, field: keyof JournalLine, value: string) => {
    setLines(lines.map((l) => (l.id === id ? { ...l, [field]: value } : l)));
  };

  const totalDebit = lines.reduce((s, l) => s + (Number(l.debit) || 0), 0);
  const totalCredit = lines.reduce((s, l) => s + (Number(l.credit) || 0), 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01;

  return (
    <div>
      <PageHeader
        title="New Journal Entry"
        titleNe="नयाँ जर्नल प्रविष्टि"
        actions={
          <Link href="/(dashboard)/accounting/journal">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-1 h-3.5 w-3.5" />
              Back
            </Button>
          </Link>
        }
      />

      <div className="space-y-6">
        <div className="rounded-lg border bg-card p-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Date (BS)
              </label>
              <input
                type="text"
                defaultValue="2081/08/15"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Transaction Type
              </label>
              <select className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option>Journal Voucher</option>
                <option>Payment Voucher</option>
                <option>Receipt Voucher</option>
                <option>Contra Voucher</option>
                <option>Sales Entry</option>
                <option>Purchase Entry</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Reference No.
              </label>
              <input
                type="text"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                placeholder="Optional"
              />
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-card">
          <div className="border-b px-4 py-3">
            <h2 className="font-semibold">Journal Lines</h2>
          </div>
          <div className="overflow-x-auto p-2">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-xs text-muted-foreground">
                  <th className="px-3 py-2 text-left font-medium">#</th>
                  <th className="px-3 py-2 text-left font-medium">Account</th>
                  <th className="px-3 py-2 text-left font-medium">Account Name</th>
                  <th className="px-3 py-2 text-right font-medium">Debit (रू)</th>
                  <th className="px-3 py-2 text-right font-medium">Credit (रू)</th>
                  <th className="px-3 py-2 text-left font-medium">Narration</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {lines.map((line, i) => (
                  <tr key={line.id} className="border-b last:border-0">
                    <td className="px-3 py-2 text-xs text-muted-foreground">{i + 1}</td>
                    <td className="px-3 py-2">
                      <input
                        className="h-8 w-24 rounded-md border border-input bg-background px-2 text-xs font-mono"
                        placeholder="1101"
                        value={line.accountCode}
                        onChange={(e) => updateLine(line.id, "accountCode", e.target.value)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <select
                        className="h-8 w-full min-w-[180px] rounded-md border border-input bg-background px-2 text-xs"
                        value={line.accountName}
                        onChange={(e) => updateLine(line.id, "accountName", e.target.value)}
                      >
                        <option value="">Select account...</option>
                        <option value="Cash in Hand">1101 - Cash in Hand</option>
                        <option value="Bank Account">1102 - Bank Account</option>
                        <option value="Accounts Receivable">1103 - Accounts Receivable</option>
                        <option value="Inventory">1104 - Inventory</option>
                        <option value="Accounts Payable">2101 - Accounts Payable</option>
                        <option value="VAT Payable">2102 - VAT Payable</option>
                        <option value="Sales Revenue">4101 - Sales Revenue</option>
                        <option value="Salary Expenses">5201 - Salary Expenses</option>
                        <option value="Rent Expenses">5202 - Rent Expenses</option>
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        className="h-8 w-28 rounded-md border border-input bg-background px-2 text-right text-xs"
                        placeholder="0.00"
                        value={line.debit}
                        onChange={(e) => updateLine(line.id, "debit", e.target.value)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        className="h-8 w-28 rounded-md border border-input bg-background px-2 text-right text-xs"
                        placeholder="0.00"
                        value={line.credit}
                        onChange={(e) => updateLine(line.id, "credit", e.target.value)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        className="h-8 w-full min-w-[120px] rounded-md border border-input bg-background px-2 text-xs"
                        placeholder="Optional"
                        value={line.narration}
                        onChange={(e) => updateLine(line.id, "narration", e.target.value)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <button
                        onClick={() => removeLine(line.id)}
                        className="rounded-md p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t font-medium">
                  <td colSpan={3} className="px-3 py-2 text-right text-xs">
                    Totals:
                  </td>
                  <td className="px-3 py-2 text-right text-xs">
                    रू {totalDebit.toLocaleString()}
                  </td>
                  <td className="px-3 py-2 text-right text-xs">
                    रू {totalCredit.toLocaleString()}
                  </td>
                  <td colSpan={2} className="px-3 py-2">
                    <span
                      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-medium ${
                        isBalanced
                          ? "bg-success/10 text-success"
                          : "bg-destructive/10 text-destructive"
                      }`}
                    >
                      {isBalanced ? "Balanced" : `Diff: रू ${Math.abs(totalDebit - totalCredit).toFixed(2)}`}
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Narration / Description
          </label>
          <textarea
            className="h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            placeholder="Enter description for this entry..."
          />
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link href="/(dashboard)/accounting/journal">
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button onClick={() => {}} disabled={!isBalanced}>
            <Save className="mr-1.5 h-4 w-4" />
            Save & Post
          </Button>
        </div>
      </div>
    </div>
  );
}
