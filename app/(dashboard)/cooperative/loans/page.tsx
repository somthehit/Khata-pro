"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function CoopLoansPage() {
  return (
    <div>
      <PageHeader
        title="Loan Management"
        titleNe="ऋण व्यवस्थापन"
        description="Full loan lifecycle from application to closure"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Loans" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Loan processing with reducing balance EMI, amortization schedules, and overdue tracking.
      </div>
    </div>
  );
}
