"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function TDSPage() {
  return (
    <div>
      <PageHeader
        title="TDS Management"
        titleNe="टिडिएस व्यवस्थापन"
        description="Slab-based TDS calculation with e-filing export"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "TDS" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        TDS deduction tracking, certificate generation (Form 26/29), and e-TDS export.
      </div>
    </div>
  );
}
