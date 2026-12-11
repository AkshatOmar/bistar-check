import Link from "next/link";
import { BedDouble } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { site } from "@/lib/site";
import { isDemoMode } from "@/lib/supabase/env";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/places", label: "Places" },
  { href: "/map", label: "Map" },
  { href: "/report", label: "Report" },
  { href: "/guidelines", label: "Guidelines" },
];

export default async function Header() {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-40 bg-[#10131f]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5 text-white">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-amber-400 text-[#10131f]">
            <BedDouble className="h-5 w-5" aria-hidden />
          </span>
          <span className="leading-none">
            <span className="font-display text-lg font-extrabold tracking-tight">{site.name}</span>
            <span className="block font-mono text-[10px] uppercase tracking-widest text-amber-300">
              {site.city}
            </span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3.5 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {user?.isAdmin && (
            <Link
              href="/admin"
              className="hidden rounded-full border border-amber-400/60 px-3.5 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-amber-300 sm:block"
            >
              Admin
            </Link>
          )}
          <Link
            href={user || isDemoMode ? "/my-reports" : "/login"}
            className="rounded-full bg-amber-400 px-4 py-2 text-sm font-bold text-[#10131f] transition hover:bg-amber-300"
          >
            {user ? "My reports" : isDemoMode ? "Demo" : "Log in"}
          </Link>
        </div>
      </div>
    </header>
  );
}
