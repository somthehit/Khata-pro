import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { db } from "@/lib/db";
import { orgMembers } from "@/lib/db/schema/organization";
import { organizations } from "@/lib/db/schema/organization";
import { eq } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => [],
          setAll: () => {},
        },
        auth: {
          persistSession: false,
          detectSessionInUrl: false,
          autoRefreshToken: false,
        },
      },
    );

    const authHeader = request.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.slice(7);
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (error || !user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const [member] = await db
        .select({ orgId: orgMembers.organizationId })
        .from(orgMembers)
        .where(eq(orgMembers.userId, user.id))
        .limit(1);

      if (!member) {
        return NextResponse.json({ orgType: null });
      }

      const [org] = await db
        .select({ organizationType: organizations.organizationType })
        .from(organizations)
        .where(eq(organizations.id, member.orgId))
        .limit(1);

      return NextResponse.json({ orgType: org?.organizationType ?? "proprietorship" });
    }

    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  } catch (err) {
    return NextResponse.json({ error: "Failed to get org type" }, { status: 500 });
  }
}
