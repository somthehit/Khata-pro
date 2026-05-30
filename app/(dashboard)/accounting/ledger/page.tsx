"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function LedgerPage() {
  return (
    <div>
      <PageHeader
        title="General Ledger"
        titleNe="सामान्य लेजर"
        description="View all transactions for each account"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Ledger" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Select an account to view its ledger. All transactions with drill-down capability.
      </div>
    </div>
  );
}
