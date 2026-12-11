import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import DisputeForm from "@/components/DisputeForm";
import { getPlaceBySlug } from "@/lib/data";

export const metadata: Metadata = {
  title: "Owner dispute / mark treated",
  description: "PG and hostel owners can submit treatment proof to mark a place treated/resolved.",
};

export default async function DisputePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const place = await getPlaceBySlug(slug);
  if (!place) notFound();

  return (
    <div className="view-enter mx-auto max-w-2xl px-4 py-10">
      <Link
        href={`/places/${place.slug}`}
        className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-[#10131f]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> {place.name}
      </Link>
      <p className="mt-6 font-mono text-xs font-semibold uppercase tracking-[0.25em] text-emerald-700">
        Owner desk
      </p>
      <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight">
        Dispute / mark treated
      </h1>
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <DisputeForm slug={place.slug} placeName={place.name} />
      </div>
    </div>
  );
}
