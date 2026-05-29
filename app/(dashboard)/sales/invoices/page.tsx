"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared";
import { DataTable, type Column } from "@/components/shared";
import { Button, Badge } from "@/components/ui";
import { Plus, FileDown, Filter } from "lucide-react";
import Link from "next/link";

const invoices = [
  { id: "1", number: "INV-2081/82-00001", date: "2081/08/15", customer: "ABC Corp", pan: "123456789", total: 96050, vat: 11050, status: "paid", method: "Bank" },
  { id: "2", number: "INV-2081/82-00002", date: "2081/08/14", customer: "Nepal Traders", pan: "987654321", total: 45200, vat: 5200, status: "unpaid", method: "Credit" },
  { id: "3", number: "INV-2081/82-00003", date: "2081/08/12", customer: "Himalayan Supplies", pan: "456789123", total: 124500, vat: 14300, status: "unpaid", method: "Credit" },
  { id: "4", number: "INV-2081/82-00004", date: "2081/08/10", customer: "Walk-in Customer", pan: "", total: 5650, vat: 650, status: "paid", method: "Cash" },
  { id: "5", number: "INV-2081/82-00005", date: "2081/08/08", customer: "City Mart", pan: "789123456", total: 33900, vat: 3900, status: "draft", method: "" },
];

const columns: Column<(typeof invoices)[0]>[] = [
  { key: "number", header: "Invoice #", headerNe: "बीजक नं.", className: "font-mono text-xs min-w-[140px]" },
  { key: "date", header: "Date", headerNe: "मिति" },
  { key: "customer", header: "Customer", headerNe: "ग्राहक", className: "min-w-[150px]" },
  { key: "pan", header: "PAN", headerNe: "पान", className: "font-mono text-xs" },
  {
    key: "total",
    header: "Total",
    headerNe: "जम्मा",
    render: (item) => (
      <span className="font-medium">रू {item.total.toLocaleString()}</span>
    ),
  },
  {
    key: "vat",
    header: "VAT (13%)",
    headerNe: "भ्याट",
    render: (item) => (
      <span className="text-muted-foreground">रू {item.vat.toLocaleString()}</span>
    ),
  },
  {
    key: "status",
    header: "Status",
    headerNe: "स्थिति",
    render: (item) => (
      <Badge
        variant={
          item.status === "paid"
            ? "success"
            : item.status === "unpaid"
              ? "warning"
              : "secondary"
        }
      >
        {item.status}
      </Badge>
    ),
  },
  {
    key: "method",
    header: "Payment",
    headerNe: "भुक्तानी",
    render: (item) => (
      <span className="text-xs text-muted-foreground">
        {item.method || "-"}
      </span>
    ),
  },
];

export default function InvoiceListPage() {
  const [data] = useState(invoices);

  return (
    <div>
      <PageHeader
        title="Invoices"
        titleNe="बीजकहरू"
        description="IRD-compliant sales invoices with VAT"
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
            <Link href="/(dashboard)/sales/invoices/new">
              <Button size="sm">
                <Plus className="mr-1 h-3.5 w-3.5" />
                New Invoice
              </Button>
            </Link>
          </>
        }
      />

      <div className="rounded-lg border bg-card">
        <div className="p-2">
          <DataTable
            columns={columns}
            data={data}
            pageSize={10}
            searchable
            searchKeys={["number", "customer"]}
          />
        </div>
      </div>
    </div>
  );
}
