"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { STATUS_META } from "@/lib/status";
import type { PlaceStatus, PlaceSummary } from "@/lib/types";
import StatusBadge from "./StatusBadge";

const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => (
    <div className="grid h-[420px] place-items-center rounded-2xl border border-slate-200 bg-slate-100 font-mono text-sm text-slate-500 sm:h-[520px]">
      Loading map…
    </div>
  ),
});

export default function MapSection({ places }: { places: PlaceSummary[] }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <MapView places={places} />
      <div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-slate-500">
            Legend
          </h2>
          <ul className="mt-3 space-y-2.5">
            {(Object.keys(STATUS_META) as PlaceStatus[]).map((status) => (
              <li key={status} className="flex items-center gap-2.5 text-sm">
                <span
                  className="pin-dot inline-block h-3 w-3 shrink-0"
                  style={{ background: STATUS_META[status].color, color: STATUS_META[status].color }}
                  aria-hidden
                />
                {STATUS_META[status].label}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Pins for private homes are fuzzed to sector/block level. Tap a pin for details.
          </p>
        </div>
        <ul className="mt-4 space-y-2">
          {places.slice(0, 8).map((place) => (
            <li key={place.id}>
              <Link
                href={`/places/${place.slug}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-white px-3.5 py-2.5 text-sm hover:border-amber-400"
              >
                <span>
                  <span className="font-semibold">{place.name}</span>
                  <span className="block font-mono text-[11px] uppercase tracking-wide text-slate-500">
                    {place.sector}
                  </span>
                </span>
                <StatusBadge status={place.status} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
