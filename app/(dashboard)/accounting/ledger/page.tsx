"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared";
import { DataTable, type Column } from "@/components/shared";
import { Button } from "@/components/ui";
import { FileDown, Search } from "lucide-react";

const ledgerData = [
  { id: "1", date: "2081/08/15", description: "Sales - ABC Corp", ref: "JV-00001", debit: 0, credit: 85000, balance: 85000 },
  { id: "2", date: "2081/08/14", description: "Consulting Income", ref: "JV-00004", debit: 0, credit: 120000, balance: 205000 },
  { id: "3", date: "2081/08/10", description: "Service Fees - XYZ", ref: "JV-00006", debit: 0, credit: 45000, balance: 250000 },
  { id: "4", date: "2081/08/05", description: "Product Sales - Retail", ref: "JV-00008", debit: 0, credit: 32000, balance: 282000 },
  { id: "5", date: "2081/07/28", description: "Opening Balance", ref: "OP", debit: 0, credit: 200000, balance: 200000 },
];

const columns: Column<(typeof ledgerData)[0]>[] = [
  { key: "date", header: "Date", headerNe: "मिति" },
  { key: "description", header: "Description", headerNe: "विवरण", className: "min-w-[200px]" },
  { key: "ref", header: "Ref #", headerNe: "सन्दर्भ नं.", className: "font-mono text-xs" },
  {
    key: "debit",
    header: "Debit",
    headerNe: "डेबिट",
    render: (item) =>
      item.debit > 0 ? (
        <span className="text-destructive">रू {item.debit.toLocaleString()}</span>
      ) : (
        "-"
      ),
  },
  {
    key: "credit",
    header: "Credit",
    headerNe: "क्रेडिट",
    render: (item) =>
      item.credit > 0 ? (
        <span className="text-success">रू {item.credit.toLocaleString()}</span>
      ) : (
        "-"
      ),
  },
  {
    key: "balance",
    header: "Balance",
    headerNe: "मौज्दात",
    render: (item) => (
      <span className="font-medium">रू {item.balance.toLocaleString()}</span>
    ),
  },
];

export default function LedgerPage() {
  const [selectedAccount, setSelectedAccount] = useState("Sales Revenue (4101)");

  return (
    <div>
      <PageHeader
        title="General Ledger"
        titleNe="खाता"
        description="View all transactions for a specific account"
        actions={
          <Button variant="outline" size="sm">
            <FileDown className="mr-1 h-3.5 w-3.5" />
            Export
          </Button>
        }
      />

      <div className="mb-4 flex items-center gap-3">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <select
            className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm"
            value={selectedAccount}
            onChange={(e) => setSelectedAccount(e.target.value)}
          >
            <optgroup label="Revenue Accounts">
              <option value="Sales Revenue (4101)">4101 - Sales Revenue</option>
              <option value="Service Income (4102)">4102 - Service Income</option>
            </optgroup>
            <optgroup label="Asset Accounts">
              <option value="Cash in Hand (1101)">1101 - Cash in Hand</option>
              <option value="Bank Account (1102)">1102 - Bank Account</option>
              <option value="Accounts Receivable (1103)">1103 - Accounts Receivable</option>
            </optgroup>
            <optgroup label="Expense Accounts">
              <option value="Salary Expenses (5201)">5201 - Salary Expenses</option>
              <option value="Rent Expenses (5202)">5202 - Rent Expenses</option>
            </optgroup>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            className="h-9 w-32 rounded-md border border-input bg-background px-3 text-sm"
            placeholder="From"
            defaultValue="2081/07/01"
          />
          <span className="text-xs text-muted-foreground">to</span>
          <input
            type="text"
            className="h-9 w-32 rounded-md border border-input bg-background px-3 text-sm"
            placeholder="To"
            defaultValue="2081/08/15"
          />
        </div>
      </div>

      <div className="rounded-lg border bg-card">
        <div className="border-b bg-secondary px-4 py-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{selectedAccount}</span>
            <span className="text-muted-foreground">
              Closing Balance: <span className="font-bold text-foreground">रू 2,82,000</span>
            </span>
          </div>
        </div>
        <div className="p-2">
          <DataTable columns={columns} data={ledgerData} pageSize={15} />
        </div>
      </div>
    </div>
  );
}
