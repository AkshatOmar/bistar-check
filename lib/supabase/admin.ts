import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { isDemoMode, supabaseUrl } from "./env";

/**
 * Service-role client (server only). Bypasses RLS — only use after
 * verifying the caller (admin guard, authenticated user, Turnstile).
 * Returns null in demo mode or when the key is not configured.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (isDemoMode || !key) return null;
  return createSupabaseClient(supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
