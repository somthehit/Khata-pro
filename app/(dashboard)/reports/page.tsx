"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function ReportsPage() {
  return (
    <div>
      <PageHeader
        title="Financial Reports"
        titleNe="वित्तीय रिपोर्टहरू"
        description="NFRS-compliant financial statements"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Reports" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Generate Balance Sheet, P&L, Cash Flow, and Statement of Changes in Equity per NFRS.
      </div>
    </div>
  );
}
