"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ListChecks, Map as MapIcon, Siren } from "lucide-react";

const ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/places", label: "Places", icon: ListChecks },
  { href: "/map", label: "Map", icon: MapIcon },
  { href: "/report", label: "Report", icon: Siren },
];

export default function MobileNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#10131f]/97 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <div className="grid grid-cols-4">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-0.5 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                active ? "text-amber-300" : "text-slate-400"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
