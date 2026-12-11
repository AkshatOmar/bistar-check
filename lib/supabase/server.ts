import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { isDemoMode, supabaseAnonKey, supabaseUrl } from "./env";

/** Server Supabase client bound to the request cookies. Null in demo mode. */
export async function createClient() {
  if (isDemoMode) return null;
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component — session refresh happens in proxy.
        }
      },
    },
  });
}
