"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function AttendancePage() {
  return (
    <div>
      <PageHeader
        title="Attendance"
        titleNe="उपस्थिति"
        description="Employee attendance tracking"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Attendance" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Import attendance from biometric systems or manual entry. Tracks overtime for payroll.
      </div>
    </div>
  );
}
