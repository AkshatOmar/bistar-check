import Link from "next/link";
import { formatDate, PLACE_TYPE_LABELS, STATUS_META } from "@/lib/status";
import type { PlaceSummary } from "@/lib/types";
import StatusBadge from "./StatusBadge";

export default function PlaceCard({ place }: { place: PlaceSummary }) {
  const meta = STATUS_META[place.status];
  return (
    <Link
      href={`/places/${place.slug}`}
      className="slip-card block rounded-xl border border-dashed border-slate-300 bg-white p-4 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold leading-tight">{place.name}</h3>
          <p className="mt-0.5 font-mono text-xs uppercase tracking-wide text-slate-500">
            {PLACE_TYPE_LABELS[place.place_type]} · {place.sector}
          </p>
        </div>
        <StatusBadge status={place.status} />
      </div>
      <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
        <span
          className="pin-dot inline-block h-2.5 w-2.5 shrink-0"
          style={{ background: meta.color, color: meta.color }}
          aria-hidden
        />
        {place.status === "no_reports" ? (
          <span>No reports yet — that doesn&apos;t guarantee it&apos;s bed-bug free.</span>
        ) : place.status === "resolved" ? (
          <span>
            Treated {formatDate(place.last_treatment_date)} · {place.total_reports} earlier{" "}
            {place.total_reports === 1 ? "report" : "reports"}
          </span>
        ) : (
          <span>
            {place.total_reports} {place.total_reports === 1 ? "report" : "reports"} · latest{" "}
            {formatDate(place.latest_seen_on)}
          </span>
        )}
      </div>
    </Link>
  );
}
