"use client";

import { createBrowserClient } from "@supabase/ssr";
import { isDemoMode, supabaseAnonKey, supabaseUrl } from "./env";

/** Browser Supabase client. Returns null in demo mode. */
export function createClient() {
  if (isDemoMode) return null;
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
