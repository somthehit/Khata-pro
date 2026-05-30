"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function BOMPage() {
  return (
    <div>
      <PageHeader
        title="Bill of Materials"
        titleNe="सामग्रीको विवरण"
        description="BOM management and production order tracking"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "BOM & Production" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Define BOMs for finished goods, manage production orders, and track WIP.
      </div>
    </div>
  );
}
