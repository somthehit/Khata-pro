"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared";
import { DataTable, type Column } from "@/components/shared";
import { Button } from "@/components/ui";
import { Badge } from "@/components/ui";
import { FileDown, RefreshCw } from "lucide-react";

const trialBalanceData = [
  { code: "1101", name: "Cash in Hand", nameNe: "हातमा नगद", type: "Asset", debit: 85000, credit: 0 },
  { code: "1102", name: "Bank Account", nameNe: "बैंक खाता", type: "Asset", debit: 425000, credit: 0 },
  { code: "1103", name: "Accounts Receivable", nameNe: "प्राप्त खाता", type: "Asset", debit: 185000, credit: 0 },
  { code: "1104", name: "Inventory", nameNe: "मौज्दात", type: "Asset", debit: 320000, credit: 0 },
  { code: "1201", name: "Fixed Assets", nameNe: "स्थिर सम्पत्ति", type: "Asset", debit: 1500000, credit: 0 },
  { code: "1202", name: "Acc. Depreciation", nameNe: "जम्मा ह्रासकट्टी", type: "Asset", debit: 0, credit: 350000 },
  { code: "2101", name: "Accounts Payable", nameNe: "भुक्तानीयोग्य खाता", type: "Liability", debit: 0, credit: 95000 },
  { code: "2102", name: "VAT Payable", nameNe: "भ्याट भुक्तानीयोग्य", type: "Liability", debit: 0, credit: 31850 },
  { code: "2103", name: "TDS Payable", nameNe: "टिडिएस भुक्तानीयोग्य", type: "Liability", debit: 0, credit: 12500 },
  { code: "3101", name: "Share Capital", nameNe: "सेयर पूँजी", type: "Equity", debit: 0, credit: 1000000 },
  { code: "3102", name: "Retained Earnings", nameNe: "जम्मा भएको मुनाफा", type: "Equity", debit: 0, credit: 500000 },
  { code: "4101", name: "Sales Revenue", nameNe: "बिक्री आम्दानी", type: "Income", debit: 0, credit: 245000 },
  { code: "5201", name: "Salary Expenses", nameNe: "तलब खर्च", type: "Expense", debit: 95000, credit: 0 },
  { code: "5202", name: "Rent Expenses", nameNe: "भाडा खर्च", type: "Expense", debit: 25000, credit: 0 },
  { code: "5203", name: "Depreciation", nameNe: "ह्रासकट्टी", type: "Expense", debit: 15000, credit: 0 },
  { code: "5204", name: "Office Expenses", nameNe: "कार्यालय खर्च", type: "Expense", debit: 12350, credit: 0 },
];

const columns: Column<(typeof trialBalanceData)[0]>[] = [
  { key: "code", header: "Code", headerNe: "कोड", className: "font-mono text-xs" },
  { key: "name", header: "Account Name", headerNe: "खाताको नाम", className: "min-w-[180px]" },
  {
    key: "type",
    header: "Type",
    headerNe: "प्रकार",
    render: (item) => (
      <Badge variant={item.type === "Asset" || item.type === "Expense" ? "default" : "secondary"}>
        {item.type}
      </Badge>
    ),
  },
  {
    key: "debit",
    header: "Debit (रू)",
    headerNe: "डेबिट",
    className: "text-right font-mono",
    render: (item) => (item.debit > 0 ? item.debit.toLocaleString() : "-"),
  },
  {
    key: "credit",
    header: "Credit (रू)",
    headerNe: "क्रेडिट",
    className: "text-right font-mono",
    render: (item) => (item.credit > 0 ? item.credit.toLocaleString() : "-"),
  },
];

export default function TrialBalancePage() {
  const [view, setView] = useState<"summary" | "detailed">("summary");

  const totalDebit = trialBalanceData.reduce((s, r) => s + r.debit, 0);
  const totalCredit = trialBalanceData.reduce((s, r) => s + r.credit, 0);

  return (
    <div>
      <PageHeader
        title="Trial Balance"
        titleNe="परीक्षण सन्तुलन"
        description={`As of ${"2081/08/15"} (Bhadra end)`}
        actions={
          <>
            <div className="flex rounded-md border">
              <button
                className={`px-3 py-1.5 text-xs font-medium ${view === "summary" ? "bg-primary text-primary-foreground" : ""}`}
                onClick={() => setView("summary")}
              >
                Summary
              </button>
              <button
                className={`px-3 py-1.5 text-xs font-medium ${view === "detailed" ? "bg-primary text-primary-foreground" : ""}`}
                onClick={() => setView("detailed")}
              >
                Detailed
              </button>
            </div>
            <Button variant="outline" size="sm">
              <RefreshCw className="mr-1 h-3.5 w-3.5" />
              Refresh
            </Button>
            <Button variant="outline" size="sm">
              <FileDown className="mr-1 h-3.5 w-3.5" />
              Export
            </Button>
          </>
        }
      />

      <div className="rounded-lg border bg-card">
        <div className="p-2">
          <DataTable columns={columns} data={trialBalanceData} pageSize={20} />
        </div>
        <div className="flex items-center justify-between border-t px-4 py-3 text-sm font-medium">
          <span>Total</span>
          <div className="flex items-center gap-8">
            <span className="font-mono">रू {totalDebit.toLocaleString()}</span>
            <span className="font-mono">रू {totalCredit.toLocaleString()}</span>
            <span
              className={`rounded px-2 py-0.5 text-xs ${
                totalDebit === totalCredit
                  ? "bg-success/10 text-success"
                  : "bg-destructive/10 text-destructive"
              }`}
            >
              {totalDebit === totalCredit ? "Balanced ✓" : `Difference: रू ${Math.abs(totalDebit - totalCredit)}`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
