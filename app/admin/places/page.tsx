import type { Metadata } from "next";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { getPlaces } from "@/lib/data";
import { formatDate, PLACE_TYPE_LABELS } from "@/lib/status";

export const metadata: Metadata = { title: "Admin · Places" };

export default async function AdminPlacesPage() {
  const places = await getPlaces();
  return (
    <div>
      <h1 className="font-display text-4xl font-extrabold tracking-tight">Places</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
        Published directory. Seed new places with the SQL in{" "}
        <code className="font-mono text-[13px]">supabase/seed/</code> or the Supabase table
        editor; merge duplicates by moving reports to the canonical place, then deleting the
        duplicate (see README).
      </p>
      <div className="mt-7 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 font-mono text-[11px] uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Place</th>
              <th className="px-4 py-3">Sector</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Reports</th>
              <th className="px-4 py-3">Latest</th>
            </tr>
          </thead>
          <tbody>
            {places.map((place) => (
              <tr key={place.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3">
                  <Link href={`/places/${place.slug}`} className="font-semibold hover:underline">
                    {place.name}
                  </Link>
                  <span className="block font-mono text-[11px] uppercase tracking-wide text-slate-500">
                    {PLACE_TYPE_LABELS[place.place_type]}
                  </span>
                </td>
                <td className="px-4 py-3">{place.sector}</td>
                <td className="px-4 py-3"><StatusBadge status={place.status} /></td>
                <td className="px-4 py-3 font-mono">{place.total_reports}</td>
                <td className="px-4 py-3 font-mono text-[13px]">{formatDate(place.latest_seen_on)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
