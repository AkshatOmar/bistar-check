import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PlaceCard from "@/components/PlaceCard";
import Reveal from "@/components/Reveal";
import { getPlaces } from "@/lib/data";
import { SECTORS, sectorFromSlug, sectorSlug } from "@/lib/sectors";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return SECTORS.map((sector) => ({ sector: sectorSlug(sector) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sector: string }>;
}): Promise<Metadata> {
  const { sector: slug } = await params;
  const sector = sectorFromSlug(slug);
  if (!sector) return { title: "Area not found" };
  return {
    title: `Bed-bug reports in ${sector}, ${site.city}`,
    description: `Check dated bed-bug reports for PGs, hostels and societies in ${sector}, ${site.city} before you shift.`,
  };
}

export default async function AreaPage({ params }: { params: Promise<{ sector: string }> }) {
  const { sector: slug } = await params;
  const sector = sectorFromSlug(slug);
  if (!sector) notFound();
  const places = await getPlaces({ sector });
  const reported = places.filter(
    (p) => p.status === "reported" || p.status === "multiple_reports",
  ).length;

  return (
    <div className="view-enter">
      <section className="street-grid bg-[#10131f]">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-amber-300">
            Area check
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            {sector}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {places.length} {places.length === 1 ? "place" : "places"} listed · {reported} with
            recent reports. Check before you shift — status is based on dated, moderated tenant
            reports.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-10">
        {places.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="font-display text-xl font-bold">No places listed here yet</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              Be the first to add a place in {sector} — report bed bugs, or check another area.
            </p>
            <Link
              href="/report"
              className="mt-5 inline-block rounded-full bg-amber-400 px-5 py-2.5 font-display font-bold text-[#10131f] hover:bg-amber-300"
            >
              Report a place
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {places.map((place, i) => (
              <Reveal key={place.id} delay={(i % 6) * 60}>
                <PlaceCard place={place} />
              </Reveal>
            ))}
          </div>
        )}
        <nav aria-label="Other areas" className="mt-10 flex flex-wrap gap-2">
          {SECTORS.filter((s) => s !== sector).map((s) => (
            <Link
              key={s}
              href={`/areas/${sectorSlug(s)}`}
              className="rounded-full border border-slate-300 bg-white px-3.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-wide text-slate-600 hover:border-amber-400 hover:text-[#10131f]"
            >
              {s}
            </Link>
          ))}
        </nav>
      </section>
    </div>
  );
}
