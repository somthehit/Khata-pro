"use client";

import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { useOrganizationStore } from "@/lib/stores";
import { cn } from "@/lib/utils";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { sidebarOpen } = useOrganizationStore();

  return (
    <div className="relative min-h-screen">
      <Sidebar />
      <div
        className={cn(
          "transition-all duration-300",
          sidebarOpen ? "ml-60" : "ml-16",
        )}
      >
        <Header />
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
