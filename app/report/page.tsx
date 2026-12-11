import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import ReportForm from "@/components/ReportForm";
import { getCurrentUser } from "@/lib/auth";
import { getPlaces, isDemoMode } from "@/lib/data";

export const metadata: Metadata = {
  title: "Report bed bugs",
  description: "Report bed bugs at a PG, hostel, society or rented place in Greater Noida. Moderated, anonymous publicly.",
};

export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<{ place?: string }>;
}) {
  const { place } = await searchParams;
  const [places, user] = await Promise.all([getPlaces(), getCurrentUser()]);
  const needsLogin = !isDemoMode && !user;

  return (
    <div className="view-enter mx-auto max-w-2xl px-4 py-10">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-red-700">
        Report slip
      </p>
      <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight">
        Report bed bugs
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        Two minutes now can save the next student a month of bites. Your report is reviewed by
        a moderator before it goes public, and your name is never shown.
      </p>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {needsLogin ? (
          <div className="py-6 text-center">
            <Lock className="mx-auto h-10 w-10 text-slate-400" aria-hidden />
            <h2 className="mt-4 font-display text-xl font-bold">Log in to report</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-600">
              Login keeps drive-by fake reports out. You stay anonymous publicly — it only ever
              says “Reported by a tenant”.
            </p>
            <Link
              href={`/login?next=${encodeURIComponent(place ? `/report?place=${place}` : "/report")}`}
              className="mt-5 inline-block rounded-full bg-[#10131f] px-6 py-3 font-display font-bold text-white hover:bg-[#232842]"
            >
              Continue with Google
            </Link>
          </div>
        ) : (
          <ReportForm places={places} preselectedSlug={place} />
        )}
      </div>
    </div>
  );
}
