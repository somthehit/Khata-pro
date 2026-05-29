"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared";
import { DataTable, type Column } from "@/components/shared";
import { Badge } from "@/components/ui";
import { Button } from "@/components/ui";
import { Plus, FileDown, Filter } from "lucide-react";
import Link from "next/link";

const journalEntries = [
  { id: "1", number: "JV-2081/82-00001", date: "2081/08/15", narration: "Office Supplies Purchase", type: "Journal", debit: 15000, credit: 15000, status: "approved" },
  { id: "2", number: "JV-2081/82-00002", date: "2081/08/15", narration: "Sales Revenue - ABC Corp", type: "Sales", debit: 85000, credit: 85000, status: "approved" },
  { id: "3", number: "JV-2081/82-00003", date: "2081/08/14", narration: "Electricity Bill Payment", type: "Payment", debit: 8500, credit: 8500, status: "approved" },
  { id: "4", number: "JV-2081/82-00004", date: "2081/08/13", narration: "Consulting Income Received", type: "Receipt", debit: 120000, credit: 120000, status: "approved" },
  { id: "5", number: "JV-2081/82-00005", date: "2081/08/12", narration: "Inventory Purchase - Nepal Traders", type: "Purchase", debit: 45000, credit: 45000, status: "draft" },
];

const columns: Column<(typeof journalEntries)[0]>[] = [
  { key: "number", header: "Entry No.", headerNe: "प्रविष्टि नं.", className: "font-mono text-xs" },
  { key: "date", header: "Date (BS)", headerNe: "मिति" },
  { key: "narration", header: "Narration", headerNe: "विवरण", className: "min-w-[200px]" },
  { key: "type", header: "Type", headerNe: "प्रकार" },
  {
    key: "debit",
    header: "Total Debit",
    headerNe: "जम्मा डेबिट",
    render: (item) => `रू ${item.debit.toLocaleString()}`,
  },
  {
    key: "credit",
    header: "Total Credit",
    headerNe: "जम्मा क्रेडिट",
    render: (item) => `रू ${item.credit.toLocaleString()}`,
  },
  {
    key: "status",
    header: "Status",
    headerNe: "स्थिति",
    render: (item) => (
      <Badge variant={item.status === "approved" ? "success" : "warning"}>
        {item.status}
      </Badge>
    ),
  },
];

export default function JournalPage() {
  const [entries] = useState(journalEntries);

  return (
    <div>
      <PageHeader
        title="Journal Entries"
        titleNe="जर्नल प्रविष्टिहरू"
        description="Record and manage all financial transactions"
        actions={
          <>
            <Button variant="outline" size="sm">
              <Filter className="mr-1 h-3.5 w-3.5" />
              Filter
            </Button>
            <Button variant="outline" size="sm">
              <FileDown className="mr-1 h-3.5 w-3.5" />
              Export
            </Button>
            <Link href="/(dashboard)/accounting/journal/new">
              <Button size="sm">
                <Plus className="mr-1 h-3.5 w-3.5" />
                New Entry
              </Button>
            </Link>
          </>
        }
      />

      <div className="rounded-lg border bg-card">
        <div className="p-2">
          <DataTable
            columns={columns}
            data={entries}
            pageSize={10}
            searchable
            searchKeys={["number", "narration"]}
          />
        </div>
      </div>
    </div>
  );
}
