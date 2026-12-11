import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Flag, ShieldCheck } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import { getPlaceBySlug, getReportsForPlace, isDemoMode } from "@/lib/data";
import { site } from "@/lib/site";
import { formatDate, PLACE_TYPE_LABELS, SEVERITY_LABELS, STATUS_META } from "@/lib/status";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const place = await getPlaceBySlug(slug);
  if (!place) return { title: "Place not found" };
  return {
    title: `${place.name}, ${place.sector} — bed-bug reports`,
    description: `${STATUS_META[place.status].label}: ${place.total_reports} report(s), latest ${formatDate(place.latest_seen_on)}. ${site.disclaimer}`,
  };
}

export default async function PlacePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const place = await getPlaceBySlug(slug);
  if (!place) notFound();
  const reports = await getReportsForPlace(place.id);
  const meta = STATUS_META[place.status];

  return (
    <div className="view-enter mx-auto max-w-4xl px-4 py-10">
      <Link href="/places" className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-[#10131f]">
        <ArrowLeft className="h-4 w-4" aria-hidden /> All places
      </Link>

      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="street-grid bg-[#10131f] px-6 py-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-amber-300">
                {PLACE_TYPE_LABELS[place.place_type]} · {place.sector}
                {place.area ? ` · ${place.area}` : ""}
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {place.name}
              </h1>
              {place.display_address && (
                <p className="mt-1.5 text-sm text-slate-400">{place.display_address}</p>
              )}
            </div>
            <StatusBadge status={place.status} pop />
          </div>
        </div>

        <div
          className="border-b border-dashed border-slate-200 px-6 py-4 text-sm leading-relaxed"
          style={{ background: meta.bg, color: meta.color }}
          role="status"
        >
          <strong>{meta.label}.</strong> {meta.description}
          {place.status === "resolved" && (
            <> Treatment date: {formatDate(place.last_treatment_date)}.</>
          )}
          {place.latest_seen_on && place.status !== "no_reports" && (
            <> Latest report: {formatDate(place.latest_seen_on)}.</>
          )}
        </div>

        <div className="grid grid-cols-3 divide-x divide-slate-100 text-center">
          {[
            { value: place.total_reports, label: "Total reports" },
            { value: place.reporters_last_90d, label: "Reporters · 90 days" },
            { value: formatDate(place.latest_seen_on), label: "Latest report" },
          ].map((stat) => (
            <div key={stat.label} className="px-2 py-5">
              <div className="font-display text-xl font-extrabold sm:text-2xl">{stat.value}</div>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href={`/report?place=${place.slug}`}
          className="flex items-center gap-2 rounded-full bg-[#10131f] px-5 py-3 font-display font-bold text-white hover:bg-[#232842]"
        >
          <Flag className="h-4 w-4" aria-hidden /> Report bed bugs here
        </Link>
        <Link
          href={`/dispute/${place.slug}`}
          className="flex items-center gap-2 rounded-full bg-white px-5 py-3 font-display font-bold text-[#10131f] ring-1 ring-slate-300 hover:ring-amber-400"
        >
          <ShieldCheck className="h-4 w-4" aria-hidden /> Owner? Dispute / mark treated
        </Link>
        {place.google_maps_url && (
          <a
            href={place.google_maps_url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-full bg-white px-5 py-3 font-display font-bold text-slate-600 ring-1 ring-slate-300 hover:ring-amber-400"
          >
            <ExternalLink className="h-4 w-4" aria-hidden /> Google Maps
          </a>
        )}
      </div>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-extrabold tracking-tight">Report timeline</h2>
        {reports.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm leading-relaxed text-slate-600">
            No reports yet — that doesn&apos;t guarantee it&apos;s bed-bug free. Check mattress
            seams, bed-frame joints and headboard corners when you visit.
          </div>
        ) : (
          <ol className="relative mt-6 space-y-4 border-l-2 border-dashed border-slate-300 pl-6">
            {reports.map((report, i) => (
              <li
                key={report.id}
                className="timeline-item relative rounded-xl border border-dashed border-slate-300 bg-white p-5"
                style={{ animationDelay: `${i * 110}ms` }}
              >
                <span
                  className="absolute -left-[31px] top-6 h-3 w-3 rounded-full border-2 border-white"
                  style={{ background: meta.color }}
                  aria-hidden
                />
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Reported by a tenant · {formatDate(report.seen_on)} ·{" "}
                  {SEVERITY_LABELS[report.severity]}
                  {report.room_type ? ` · ${report.room_type}` : ""}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{report.description}</p>
                {report.photo_urls && report.photo_urls.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {report.photo_urls.map((url) => (
                      <Image
                        key={url}
                        src={url}
                        alt="Reporter-submitted evidence photo"
                        width={220}
                        height={160}
                        className="h-32 w-44 rounded-lg object-cover"
                        unoptimized
                      />
                    ))}
                  </div>
                )}
                {isDemoMode && (
                  <p className="mt-3 font-mono text-[11px] uppercase tracking-wider text-amber-600">
                    Sample report — fictional
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
        <p className="mt-6 text-xs leading-relaxed text-slate-500">
          {site.disclaimer} Something wrong on this page?{" "}
          <Link href={`/dispute/${place.slug}`} className="font-semibold underline underline-offset-2">
            Report an error
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
