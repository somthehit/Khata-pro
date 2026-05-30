"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function InvoicesPage() {
  return (
    <div>
      <PageHeader
        title="Invoices"
        titleNe="इनभ्वाइसहरू"
        description="IRD-compliant invoicing with VAT automation"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Invoices" },
        ]}
        actions={
          <Button size="sm">
            <Plus className="mr-1 h-4 w-4" /> New Invoice
          </Button>
        }
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Invoice list with search, filter by status, and bulk actions. Each invoice includes QR code for IRD verification.
      </div>
    </div>
  );
}
