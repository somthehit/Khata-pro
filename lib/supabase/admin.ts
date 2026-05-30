console.log("[admin] URL:", process.env.NEXT_PUBLIC_SUPABASE_URL);
console.log("[admin] SERVICE KEY EXISTS:", !!process.env.SUPABASE_SERVICE_ROLE_KEY);
console.log("[admin] SERVICE KEY PREFIX:", process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(0, 20));

const SUPABASE_BASE = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "")
  .replace(/\/rest\/v1\/?$/, "")
  .replace(/\/$/, "");
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

if (!SUPABASE_BASE || !SERVICE_KEY) {
  throw new Error("Missing Supabase environment variables");
}

const AUTH_URL = `${SUPABASE_BASE}/auth/v1`;

interface AdminUser {
  id: string;
  email: string;
}

async function adminFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${AUTH_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      ...options?.headers,
    },
  });

  const body = await res.json();

  if (!res.ok) {
    const detail = body.msg || body.error || body.message || JSON.stringify(body);
    console.error(`[adminFetch] ${res.status} ${res.url}: ${detail}`);
    throw new Error(detail);
  }

  return body as T;
}

export function createAdminClient() {
  return {
    auth: {
      admin: {
        createUser: async (params: {
          email: string;
          password: string;
          email_confirm?: boolean;
          user_metadata?: Record<string, unknown>;
        }): Promise<{ data: { user: AdminUser }; error: null }> => {
          const user = await adminFetch<AdminUser>("/admin/users", {
            method: "POST",
            body: JSON.stringify({
              email: params.email,
              password: params.password,
              email_confirm: params.email_confirm ?? true,
              user_metadata: params.user_metadata,
            }),
          });
          return { data: { user }, error: null };
        },

        deleteUser: async (userId: string): Promise<{ data: Record<string, never>; error: null }> => {
          await adminFetch(`/admin/users/${userId}`, { method: "DELETE" });
          return { data: {}, error: null };
        },

        getUserById: async (userId: string): Promise<{ data: { user: Record<string, unknown> | null }; error: null }> => {
          try {
            const user = await adminFetch<Record<string, unknown>>(`/admin/users/${userId}`);
            return { data: { user }, error: null };
          } catch {
            return { data: { user: null }, error: null };
          }
        },

        updateUser: async (userId: string, params: {
          email_confirm?: boolean;
        }): Promise<{ data: { user: Record<string, unknown> }; error: null }> => {
          const user = await adminFetch<Record<string, unknown>>(`/admin/users/${userId}`, {
            method: "PUT",
            body: JSON.stringify(params),
          });
          return { data: { user }, error: null };
        },

        listUsers: async (): Promise<{ data: { users: AdminUser[] }; error: null }> => {
          const result = await adminFetch<{ users: AdminUser[] }>("/admin/users");
          return { data: { users: result.users }, error: null };
        },
      },
    },
  };
}
