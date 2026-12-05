import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseAdminConfigured } from "@/lib/env";

let cachedClient: SupabaseClient | null = null;
let cachedKey = "";

/**
 * Server-only Supabase client with service-role privileges (reused singleton).
 * Never import this file into any Client Component.
 */
export function createSupabaseAdminClient(): SupabaseClient | null {
  if (typeof window !== "undefined") {
    throw new Error("Supabase service-role client cannot run in the browser.");
  }
  if (!isSupabaseAdminConfigured()) {
    return null;
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const cacheKey = `${url}::${serviceKey.slice(-8)}`;
  if (cachedClient && cachedKey === cacheKey) {
    return cachedClient;
  }
  cachedClient = createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
  cachedKey = cacheKey;
  return cachedClient;
}
