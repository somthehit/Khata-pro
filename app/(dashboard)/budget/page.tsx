"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function BudgetPage() {
  return (
    <div>
      <PageHeader
        title="Budget Management"
        titleNe="बजेट व्यवस्थापन"
        description="Budget planning, variance analysis, and forecasting"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Budget" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Create annual/department/project budgets. Monitor budget vs actual with real-time alerts.
      </div>
    </div>
  );
}
