"use client";

import { useAuthStore } from "@/lib/stores";
import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getOrgTypeRoutes } from "@/lib/constants/organization";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading, setUser, setLoading } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const initialized = useRef(false);
  const [orgChecked, setOrgChecked] = useState(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const supabase = createClient();

    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (user) {
        setUser({
          id: user.id,
          email: user.email ?? "",
          name: user.user_metadata?.full_name ?? user.email ?? "",
          avatarUrl: user.user_metadata?.avatar_url,
        });

        const { data: { session } } = await supabase.auth.getSession();
        if (session?.access_token) {
          try {
            const res = await fetch("/api/auth/org-type", {
              headers: { Authorization: `Bearer ${session.access_token}` },
            });
            const data = await res.json();
            if (data.orgType) {
              const routes = getOrgTypeRoutes(data.orgType);
              if (pathname === "/") {
                router.replace(routes.base);
              }
            }
          } catch {
            // ignore
          }
        }
      }
      setOrgChecked(true);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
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
  }, [router, setUser, setLoading, pathname]);

  if (isLoading && !orgChecked) {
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
