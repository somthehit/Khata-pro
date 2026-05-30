"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function CoopMembersPage() {
  return (
    <div>
      <PageHeader
        title="Cooperative Members"
        titleNe="सहकारी सदस्यहरू"
        description="Member registration with share and saving accounts"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Members" },
        ]}
      />
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Member management with KYC, share capital, saving accounts, and dividend history.
      </div>
    </div>
  );
}
