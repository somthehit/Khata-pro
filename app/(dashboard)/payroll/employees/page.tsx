"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function EmployeesPage() {
  return (
    <div>
      <PageHeader
        title="Employees"
        titleNe="कर्मचारीहरू"
        description="Employee master data with salary structure"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Employees" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Employee management with PAN, SSF numbers, bank details, and salary templates.
      </div>
    </div>
  );
}
