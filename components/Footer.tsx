import Link from "next/link";
import { site } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="bg-[#10131f] pb-24 pt-12 text-slate-300 md:pb-12">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:grid-cols-3">
        <div>
          <p className="font-display text-xl font-extrabold text-white">{site.name}</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            {site.tagline} Bed-bug reports for PGs, hostels and rented places in {site.city},
            moderated before they go public.
          </p>
        </div>
        <nav aria-label="Explore">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-300">
            Explore
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/places">All places</Link></li>
            <li><Link className="hover:text-white" href="/map">Map</Link></li>
            <li><Link className="hover:text-white" href="/report">Report bed bugs</Link></li>
            <li><Link className="hover:text-white" href="/areas/knowledge-park-iii">Knowledge Park III</Link></li>
            <li><Link className="hover:text-white" href="/areas/pari-chowk">Pari Chowk</Link></li>
          </ul>
        </nav>
        <nav aria-label="Trust">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-300">
            Trust &amp; safety
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/about">About</Link></li>
            <li><Link className="hover:text-white" href="/guidelines">Reporting guidelines</Link></li>
            <li><Link className="hover:text-white" href="/privacy">Privacy</Link></li>
            <li><Link className="hover:text-white" href="/terms">Terms</Link></li>
          </ul>
        </nav>
      </div>
      <div className="mx-auto mt-10 max-w-6xl border-t border-white/10 px-4 pt-5 text-xs leading-relaxed text-slate-500">
        {site.disclaimer} Private homes are shown at sector/block level only — never exact
        addresses.
      </div>
    </footer>
  );
}
