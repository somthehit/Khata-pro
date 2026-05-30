"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function VendorBillsPage() {
  return (
    <div>
      <PageHeader
        title="Vendor Bills"
        titleNe="विक्रेता बिलहरू"
        description="Track and manage all vendor invoices"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Vendor Bills" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Vendor bill management with PO matching and payment scheduling.
      </div>
    </div>
  );
}
