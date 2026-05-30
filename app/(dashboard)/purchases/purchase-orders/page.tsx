"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function PurchaseOrdersPage() {
  return (
    <div>
      <PageHeader
        title="Purchase Orders"
        titleNe="खरीद आदेशहरू"
        description="Create and track purchase orders"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Purchase Orders" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Purchase order workflow from draft to received. Auto-generates GRN.
      </div>
    </div>
  );
}
