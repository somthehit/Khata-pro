"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function POSPage() {
  return (
    <div>
      <PageHeader
        title="Point of Sale"
        titleNe="बिक्री केन्द्र"
        description="Fast retail billing with barcode scanning"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "POS" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        POS mode with barcode scanning, instant receipt printing, and cash drawer integration.
      </div>
    </div>
  );
}
