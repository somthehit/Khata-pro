"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Search, Globe, LogOut, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore, useUIStore, useOrganizationStore } from "@/lib/stores";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/utils/language";
import { HEADER } from "@/lib/translations";

export function Header() {
  const { user } = useAuthStore();
  const { language } = useUIStore();
  const { t, toggle } = useLanguage();
  const { currentFiscalYear } = useOrganizationStore();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-4 border-b bg-background px-4 md:px-6">
      {/* Search */}
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          placeholder={t(HEADER.searchAnything.en, HEADER.searchAnything.np)}
          className="h-9 w-full rounded-md border border-input bg-background pl-8 pr-3 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent"
        />
      </div>

      <div className="flex items-center gap-2 ml-auto">
        {/* Fiscal Year */}
        {currentFiscalYear && (
          <span className="hidden md:inline-flex items-center rounded-md bg-secondary px-2 py-1 text-xs font-medium text-muted-foreground">
            {t(HEADER.fy.en, HEADER.fy.np)} {currentFiscalYear.label}
          </span>
        )}

        {/* Language Toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={toggle}
          className="gap-1 text-xs"
        >
          <Globe className="h-4 w-4" />
          <span className="hidden sm:inline">{language === "en" ? "नेपाली" : "English"}</span>
        </Button>

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive" />
        </Button>

        {/* User Menu */}
        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className="gap-2"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
              {user?.name?.charAt(0)?.toUpperCase() ?? "U"}
            </div>
            <span className="hidden md:inline text-sm max-w-[120px] truncate">
              {user?.name}
            </span>
          </Button>

          {userMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setUserMenuOpen(false)}
              />
              <div className="absolute right-0 top-full z-20 mt-1 w-48 rounded-md border bg-card p-1 shadow-lg">
                <div className="border-b px-2 py-1.5">
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
                <button
                  className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-secondary"
                  onClick={() => { setUserMenuOpen(false); router.push("/settings"); }}
                >
                  <Settings className="h-4 w-4" />
                  {t(HEADER.settings.en, HEADER.settings.np)}
                </button>
                <button
                  className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-destructive hover:bg-destructive/10"
                  onClick={handleSignOut}
                >
                  <LogOut className="h-4 w-4" />
                  {t(HEADER.signOut.en, HEADER.signOut.np)}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
