import type { Metadata } from "next";
import Link from "next/link";
import PlaceCard from "@/components/PlaceCard";
import Reveal from "@/components/Reveal";
import SearchBar from "@/components/SearchBar";
import { getPlaces } from "@/lib/data";
import { SECTORS } from "@/lib/sectors";
import { PLACE_TYPE_LABELS, STATUS_META } from "@/lib/status";
import type { PlaceStatus, PlaceType } from "@/lib/types";

export const metadata: Metadata = {
  title: "Places",
  description: "Search PGs, hostels, societies and rented places in Greater Noida by bed-bug report status.",
};

const selectCls =
  "rounded-full border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-amber-500";

export default async function PlacesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sector?: string; type?: string; status?: string }>;
}) {
  const params = await searchParams;
  const places = await getPlaces(params);

  return (
    <div className="view-enter mx-auto max-w-6xl px-4 py-10">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-red-700">
        Directory
      </p>
      <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight">
        Places in Greater Noida
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
        Search before you shift. Status comes from dated, moderated tenant reports — “no
        reports” is not a guarantee.
      </p>

      <div className="mt-7 max-w-xl">
        <SearchBar defaultValue={params.q ?? ""} />
      </div>

      <form method="get" action="/places" className="mt-5 flex flex-wrap items-center gap-2.5">
        {params.q && <input type="hidden" name="q" value={params.q} />}
        <label className="sr-only" htmlFor="sector">Sector</label>
        <select id="sector" name="sector" defaultValue={params.sector ?? ""} className={selectCls}>
          <option value="">All sectors</option>
          {SECTORS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <label className="sr-only" htmlFor="type">Type</label>
        <select id="type" name="type" defaultValue={params.type ?? ""} className={selectCls}>
          <option value="">All types</option>
          {(Object.keys(PLACE_TYPE_LABELS) as PlaceType[]).map((t) => (
            <option key={t} value={t}>{PLACE_TYPE_LABELS[t]}</option>
          ))}
        </select>
        <label className="sr-only" htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={params.status ?? ""} className={selectCls}>
          <option value="">All statuses</option>
          {(Object.keys(STATUS_META) as PlaceStatus[]).map((s) => (
            <option key={s} value={s}>{STATUS_META[s].label}</option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-full bg-[#10131f] px-4 py-2 text-sm font-bold text-white hover:bg-[#232842]"
        >
          Filter
        </button>
        {(params.q || params.sector || params.type || params.status) && (
          <Link href="/places" className="text-sm font-semibold text-slate-500 underline underline-offset-4">
            Clear
          </Link>
        )}
      </form>

      <p className="mt-6 font-mono text-xs uppercase tracking-wider text-slate-500">
        {places.length} {places.length === 1 ? "place" : "places"}
        {params.q ? ` matching “${params.q}”` : ""}
      </p>

      {places.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="font-display text-xl font-bold">No places found</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            This place isn&apos;t in the directory yet. That doesn&apos;t mean it&apos;s clean —
            check the room yourself, and if you find bed bugs, be the first to report it.
          </p>
          <Link
            href="/report"
            className="mt-5 inline-block rounded-full bg-amber-400 px-5 py-2.5 font-display font-bold text-[#10131f] hover:bg-amber-300"
          >
            Report a place
          </Link>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {places.map((place, i) => (
            <Reveal key={place.id} delay={(i % 6) * 60}>
              <PlaceCard place={place} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
