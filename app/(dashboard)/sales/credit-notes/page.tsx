"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function CreditNotesPage() {
  return (
    <div>
      <PageHeader
        title="Credit Notes"
        titleNe="क्रेडिट नोटहरू"
        description="Full or partial credit against issued invoices"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Credit Notes" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Create and manage credit notes linked to invoices.
      </div>
    </div>
  );
}
