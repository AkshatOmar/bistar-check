"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginButton({ next }: { next: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    const supabase = createClient();
    if (!supabase) {
      setError("Demo mode — login is disabled until Supabase is configured.");
      return;
    }
    setPending(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (error) {
      setError(error.message);
      setPending(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={signIn}
        disabled={pending}
        className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[#10131f] px-6 py-3.5 font-display font-bold text-white transition hover:bg-[#232842] disabled:opacity-60"
      >
        {pending ? (
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
        ) : (
          <span className="grid h-5 w-5 place-items-center rounded-full bg-white font-display text-sm font-black text-[#10131f]" aria-hidden>
            G
          </span>
        )}
        Continue with Google
      </button>
      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
