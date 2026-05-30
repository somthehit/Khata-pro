"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function VendorsPage() {
  return (
    <div>
      <PageHeader
        title="Vendors"
        titleNe="विक्रेताहरू"
        description="Manage vendor database with TDS configuration"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Vendors" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Vendor list with PAN, TDS categories, and purchase history.
      </div>
    </div>
  );
}
