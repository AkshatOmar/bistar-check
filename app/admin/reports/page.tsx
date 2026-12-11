import type { Metadata } from "next";
import AdminQueue from "@/components/AdminQueue";
import { getPendingReports } from "@/lib/data";

export const metadata: Metadata = { title: "Admin · Reports" };

export default async function AdminReportsPage() {
  const reports = await getPendingReports();
  return (
    <div>
      <h1 className="font-display text-4xl font-extrabold tracking-tight">Pending reports</h1>
      <p className="mt-2 text-sm text-slate-600">
        Approving publishes the report (and the place, if it was newly suggested) and makes its
        evidence photos public.
      </p>
      <div className="mt-7">
        <AdminQueue items={reports.map((data) => ({ kind: "report" as const, data }))} />
      </div>
    </div>
  );
}
