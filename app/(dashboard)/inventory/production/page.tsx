"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function ProductionPage() {
  return (
    <div>
      <PageHeader
        title="Production Orders"
        titleNe="उत्पादन आदेशहरू"
        description="Manufacturing order management"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Production" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Create and track production orders with raw material consumption and finished goods receipt.
      </div>
    </div>
  );
}
