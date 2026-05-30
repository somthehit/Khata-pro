"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function AssetsPage() {
  return (
    <div>
      <PageHeader
        title="Fixed Assets"
        titleNe="स्थिर सम्पत्तिहरू"
        description="Asset register with pool-based depreciation"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Assets" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Asset lifecycle management with IRD-compliant declining balance depreciation (Pools A-E).
      </div>
    </div>
  );
}
