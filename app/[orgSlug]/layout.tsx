"use client";

import { useAuthStore, useOrganizationStore } from "@/lib/stores";
import { useEffect, useRef, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function OrgSlugLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading, setUser, setLoading } = useAuthStore();
  const { setCurrentFiscalYear, setFiscalYears } = useOrganizationStore();
  const router = useRouter();
  const params = useParams<{ orgSlug: string }>();
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const supabase = createClient();

    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) {
        router.push("/login");
        return;
      }

      setUser({
        id: user.id,
        email: user.email ?? "",
        name: user.user_metadata?.full_name ?? user.email ?? "",
        avatarUrl: user.user_metadata?.avatar_url,
      });

      try {
        const res = await fetch(`/api/org/${params.orgSlug}`);
        if (!res.ok) {
          router.push("/overview");
          return;
        }
        const data = await res.json();

        if (data.fiscalYear) {
          setCurrentFiscalYear({
            id: data.fiscalYear.id,
            label: data.fiscalYear.label,
            bsYear: data.fiscalYear.bsYear,
            isLocked: data.fiscalYear.isLocked,
            isActive: data.fiscalYear.isActive,
          });
        }
      } catch {
        router.push("/overview");
      } finally {
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email ?? "",
          name: session.user.user_metadata?.full_name ?? session.user.email ?? "",
          avatarUrl: session.user.user_metadata?.avatar_url,
        });
      } else {
        setUser(null);
        router.push("/login");
      }
    });

    return () => subscription.unsubscribe();
  }, [router, setUser, setLoading, setCurrentFiscalYear, params.orgSlug]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return <DashboardShell>{children}</DashboardShell>;
}
