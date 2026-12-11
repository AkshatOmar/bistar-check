import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getMyReports, isDemoMode } from "@/lib/data";
import { formatDate, SEVERITY_LABELS } from "@/lib/status";

export const metadata: Metadata = { title: "My reports" };

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-700",
  removed: "bg-slate-200 text-slate-600",
};

export default async function MyReportsPage() {
  const user = await getCurrentUser();
  if (!isDemoMode && !user) redirect("/login?next=/my-reports");
  const reports = await getMyReports();

  return (
    <div className="view-enter mx-auto max-w-3xl px-4 py-10">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-amber-600">
        Your slips
      </p>
      <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight">My reports</h1>
      {user?.email && <p className="mt-1.5 font-mono text-xs text-slate-500">{user.email}</p>}

      {reports.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="font-display text-xl font-bold">No reports yet</p>
          <p className="mt-2 text-sm text-slate-600">
            Found bed bugs somewhere? Your report helps the next student.
          </p>
          <Link
            href="/report"
            className="mt-5 inline-block rounded-full bg-amber-400 px-5 py-2.5 font-display font-bold text-[#10131f] hover:bg-amber-300"
          >
            Report a place
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {reports.map((report) => (
            <li
              key={report.id}
              className="rounded-2xl border border-dashed border-slate-300 bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  {report.place_slug ? (
                    <Link href={`/places/${report.place_slug}`} className="font-display text-lg font-bold hover:underline">
                      {report.place_name}
                    </Link>
                  ) : (
                    <span className="font-display text-lg font-bold">{report.place_name ?? "Place"}</span>
                  )}
                  <p className="mt-0.5 font-mono text-xs uppercase tracking-wide text-slate-500">
                    {report.place_sector} · seen {formatDate(report.seen_on)} ·{" "}
                    {SEVERITY_LABELS[report.severity]}
                  </p>
                </div>
                <span
                  className={`sticker rounded px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${STATUS_STYLES[report.status]}`}
                >
                  {report.status}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">{report.description}</p>
              {report.status === "rejected" && report.rejection_reason && (
                <p className="mt-2 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  Moderator note: {report.rejection_reason}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
