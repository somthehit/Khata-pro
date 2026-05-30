"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function WarehousesPage() {
  return (
    <div>
      <PageHeader
        title="Warehouses"
        titleNe="गोदामहरू"
        description="Multi-warehouse inventory management"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Warehouses" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Manage warehouses with zone/row/bin locations and inter-branch transfers.
      </div>
    </div>
  );
}
