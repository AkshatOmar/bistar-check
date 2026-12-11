import type { Metadata } from "next";
import Link from "next/link";
import { getAdminCounts, getStats } from "@/lib/data";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminPage() {
  const [counts, stats] = await Promise.all([getAdminCounts(), getStats()]);
  const cards = [
    { label: "Pending reports", value: counts.pendingReports, href: "/admin/reports" },
    { label: "Pending disputes", value: counts.pendingDisputes, href: "/admin/disputes" },
    { label: "Places listed", value: stats.places, href: "/admin/places" },
    { label: "Reports published", value: stats.reports, href: "/places" },
  ];
  return (
    <div>
      <h1 className="font-display text-4xl font-extrabold tracking-tight">Dashboard</h1>
      <p className="mt-2 text-sm text-slate-600">
        Nothing goes public without approval. Target: review within 48 hours.
      </p>
      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="slip-card rounded-2xl border border-dashed border-slate-300 bg-white p-6"
          >
            <div className="font-display text-4xl font-extrabold">{card.value}</div>
            <div className="mt-1 font-mono text-xs font-semibold uppercase tracking-widest text-slate-500">
              {card.label}
            </div>
          </Link>
        ))}
      </div>
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-600">
        <h2 className="font-display text-lg font-bold text-[#10131f]">Moderation checklist</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          <li>Approve only specific reports: where seen, when, plausible date, photo matches.</li>
          <li>Reject revenge posts, duplicates, wrong place, personal data (names, phone numbers).</li>
          <li>New suggested places publish automatically when their first report is approved — check for duplicates first in Places.</li>
          <li>Disputes: verify the treatment bill shows the place name and a date after the latest report.</li>
        </ul>
      </div>
    </div>
  );
}
