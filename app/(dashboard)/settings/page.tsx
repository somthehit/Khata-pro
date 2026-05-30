"use client";

import { PageHeader } from "@/components/shared/page-header";

export default function SettingsPage() {
  return (
    <div>
      <PageHeader
        title="Settings"
        titleNe="सेटिङ्हरू"
        description="Organization configuration and user management"
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Settings" },
        ]}
      />
      <div className="space-y-4">
        <div className="rounded-lg border p-6">
          <h3 className="mb-2 text-sm font-semibold">Organization Profile</h3>
          <p className="text-sm text-muted-foreground">
            Manage your organization details, PAN, VAT registration, and fiscal year settings.
          </p>
        </div>
        <div className="rounded-lg border p-6">
          <h3 className="mb-2 text-sm font-semibold">Users & Roles</h3>
          <p className="text-sm text-muted-foreground">
            Manage user access with RBAC (Super Admin, Owner, Accountant, Cashier, Auditor, Viewer).
          </p>
        </div>
      </div>
    </div>
  );
}
