"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function SalaryPage() {
  return (
    <div>
      <PageHeader
        title="Payroll Processing"
        titleNe="पेरोल प्रक्रिया"
        description="Monthly payroll run with automated TDS and SSF"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Payroll" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Process monthly payroll. Generate bilingual payslips and bank payment files.
      </div>
    </div>
  );
}
