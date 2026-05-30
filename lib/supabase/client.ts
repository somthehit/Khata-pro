import { createBrowserClient } from "@supabase/ssr";

// Suppress harmless IndexedDB warnings from Supabase realtime presence
// Caused by Firefox's single-transaction IndexedDB limitation
if (typeof window !== "undefined" && !("__supabase_idb_patched" in window)) {
  (window as unknown as Record<string, unknown>).__supabase_idb_patched = true;
  const origWarn = console.warn.bind(console);
  const silenced = [
    "Persisting failed",
    "Compaction failed",
    "Another write batch or compaction is already active",
  ];
  console.warn = (msg: unknown, ...args: unknown[]) => {
    if (typeof msg === "string" && silenced.some((s) => msg.includes(s))) return;
    origWarn(msg, ...args);
  };
}

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      realtime: {
        logger: () => {},
      },
    },
  );
}
