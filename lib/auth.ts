import { isDemoMode } from "./supabase/env";
import { createClient } from "./supabase/server";

export interface CurrentUser {
  id: string;
  email: string | null;
  isAdmin: boolean;
}

/** Current signed-in user + admin flag. Null when signed out or demo mode. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (isDemoMode) return null;
  const supabase = await createClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  return { id: user.id, email: user.email ?? null, isAdmin: profile?.role === "admin" };
}
