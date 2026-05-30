"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export default function TrialBalancePage() {
  return (
    <div>
      <PageHeader
        title="Trial Balance"
        titleNe="परीक्षण मौज्दात"
        description="Debit and credit totals for all accounts"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Trial Balance" },
        ]}
        actions={
          <Button variant="outline" size="sm">
            <Download className="mr-1 h-4 w-4" /> Export
          </Button>
        }
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Trial balance report with adjusted and unadjusted versions. Export to PDF, Excel, or CSV.
      </div>
    </div>
  );
}
