"use client";

import { useEffect, useRef } from "react";
import { turnstileSiteKey } from "@/lib/supabase/env";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => void;
    };
  }
}

/** Cloudflare Turnstile widget; renders nothing when no site key is set. */
export default function Turnstile() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!turnstileSiteKey || !ref.current) return;
    const render = () => {
      if (window.turnstile && ref.current) {
        window.turnstile.render(ref.current, { sitekey: turnstileSiteKey });
      }
    };
    if (window.turnstile) {
      render();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = render;
    document.head.appendChild(script);
  }, []);

  if (!turnstileSiteKey) return null;
  return <div ref={ref} className="cf-turnstile" />;
}
