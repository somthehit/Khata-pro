import { createServerClient } from "@supabase/ssr";
import { db } from "@/lib/db";
import { orgMembers } from "@/lib/db/schema/organization";
import { eq } from "drizzle-orm";

export async function getOrgIdFromRequest(request: Request): Promise<string | null> {
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: { getAll: () => [], setAll: () => {} },
      auth: { persistSession: false, detectSessionInUrl: false, autoRefreshToken: false },
    },
  );

  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const token = authHeader.slice(7);
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return null;

  const [member] = await db
    .select({ orgId: orgMembers.organizationId })
    .from(orgMembers)
    .where(eq(orgMembers.userId, user.id))
    .limit(1);

  return member?.orgId ?? null;
}
