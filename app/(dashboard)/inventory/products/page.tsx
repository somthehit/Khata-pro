"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function ProductsPage() {
  return (
    <div>
      <PageHeader
        title="Products"
        titleNe="उत्पादनहरू"
        description="Full product catalog with variants and pricing tiers"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Products" },
        ]}
        actions={
          <Button size="sm">
            <Plus className="mr-1 h-4 w-4" /> Add Product
          </Button>
        }
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Product catalog with SKU, barcode, batch/serial tracking, and pricing tiers.
      </div>
    </div>
  );
}
