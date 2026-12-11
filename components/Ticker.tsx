import Link from "next/link";
import type { RecentReport } from "@/lib/data";
import { formatDate } from "@/lib/status";

export default function Ticker({ reports }: { reports: RecentReport[] }) {
  if (reports.length === 0) return null;
  const items = [...reports, ...reports];
  return (
    <div className="overflow-hidden border-y border-amber-400/30 bg-[#171b2c] py-2.5" aria-label="Latest reports">
      <div className="ticker-track flex w-max items-center gap-10 whitespace-nowrap px-4">
        {items.map((r, i) => (
          <Link
            key={`${r.id}-${i}`}
            href={`/places/${r.place_slug}`}
            className="font-mono text-xs uppercase tracking-wider text-slate-300 hover:text-amber-300"
            tabIndex={i >= reports.length ? -1 : undefined}
            aria-hidden={i >= reports.length}
          >
            <span className="text-amber-300">●</span> {r.place_name} · {r.place_sector} · reported{" "}
            {formatDate(r.seen_on)}
          </Link>
        ))}
      </div>
    </div>
  );
}
