"use client";

import { useAuthStore, useUIStore } from "@/lib/stores";
import { Bell, LogOut, Languages } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function Header() {
  const { user, logout } = useAuthStore();
  const { language, setLanguage } = useUIStore();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    logout();
    router.push("/(auth)/login");
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center gap-4 lg:hidden">
        <div className="w-10" /> {/* spacer for mobile menu button */}
      </div>

      <div className="hidden lg:block" />

      <div className="flex items-center gap-2 pr-4">
        <button
          onClick={() => setLanguage(language === "en" ? "np" : "en")}
          className="flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium hover:bg-secondary"
        >
          <Languages className="h-3.5 w-3.5" />
          {language === "en" ? "नेपाली" : "English"}
        </button>

        <button className="rounded-md p-2 hover:bg-secondary">
          <Bell className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 rounded-md px-2 py-1.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-medium leading-tight">{user?.name}</p>
            <p className="text-[10px] text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        <button
          onClick={handleSignOut}
          className="rounded-md p-2 text-muted-foreground hover:bg-secondary"
          title="Sign out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
