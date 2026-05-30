"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function CoopSavingsPage() {
  return (
    <div>
      <PageHeader
        title="Saving Accounts"
        titleNe="बचत खाताहरू"
        description="Member saving accounts with interest calculation"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Savings" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Mandatory and voluntary saving accounts with daily balance interest calculation.
      </div>
    </div>
  );
}
