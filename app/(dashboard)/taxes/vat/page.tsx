"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";

export default function VATPage() {
  return (
    <div>
      <PageHeader
        title="VAT Returns"
        titleNe="भ्याट रिटर्न"
        description="Automated VAT-09 return generation and filing"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "VAT Returns" },
        ]}
        actions={
          <Button size="sm">
            <FileText className="mr-1 h-4 w-4" /> Generate VAT-09
          </Button>
        }
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Monthly VAT return management. View sales register, purchase register, and net VAT payable.
      </div>
    </div>
  );
}
