"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function StockMovementsPage() {
  return (
    <div>
      <PageHeader
        title="Stock Movements"
        titleNe="स्टक आवागमन"
        description="All inventory ins and outs with source documents"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Stock Movements" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Complete stock movement history with receipt, sale, transfer, and adjustment tracking.
      </div>
    </div>
  );
}
