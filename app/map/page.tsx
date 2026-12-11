import type { Metadata } from "next";
import MapSection from "@/components/MapSection";
import { getPlaces } from "@/lib/data";

export const metadata: Metadata = {
  title: "Map",
  description: "Map of PGs, hostels and societies in Greater Noida with bed-bug report status pins.",
};

export default async function MapPage() {
  const places = await getPlaces();
  return (
    <div className="view-enter mx-auto max-w-6xl px-4 py-10">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-red-700">
        Night map
      </p>
      <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight">
        Greater Noida, pin by pin
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
        Pins are coloured by report status. Private homes are fuzzed to sector/block level —
        never exact addresses.
      </p>
      <div className="mt-7">
        <MapSection places={places} />
      </div>
    </div>
  );
}
