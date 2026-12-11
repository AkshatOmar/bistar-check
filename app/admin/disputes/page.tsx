import type { Metadata } from "next";
import AdminQueue from "@/components/AdminQueue";
import { getPendingDisputes } from "@/lib/data";

export const metadata: Metadata = { title: "Admin · Disputes" };

export default async function AdminDisputesPage() {
  const disputes = await getPendingDisputes();
  return (
    <div>
      <h1 className="font-display text-4xl font-extrabold tracking-tight">Pending disputes</h1>
      <p className="mt-2 text-sm text-slate-600">
        Approving marks the place Treated / Resolved with the treatment date. Proof files are in
        the private <code className="font-mono text-[13px]">dispute-proofs</code> bucket —
        open them from the Supabase dashboard.
      </p>
      <div className="mt-7">
        <AdminQueue items={disputes.map((data) => ({ kind: "dispute" as const, data }))} />
      </div>
    </div>
  );
}
