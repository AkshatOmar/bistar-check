"use client";

import { useState, useTransition } from "react";
import { Check, ExternalLink, Loader2, X } from "lucide-react";
import { moderateDispute, moderateReport } from "@/lib/actions";
import { formatDate, SEVERITY_LABELS } from "@/lib/status";
import type { Dispute, Report } from "@/lib/types";

type Item =
  | { kind: "report"; data: Report }
  | { kind: "dispute"; data: Dispute };

export default function AdminQueue({ items: initial }: { items: Item[] }) {
  const [items, setItems] = useState(initial);
  const [leaving, setLeaving] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function decide(item: Item, decision: "approved" | "rejected") {
    const note =
      decision === "rejected"
        ? window.prompt("Rejection reason (shown to the reporter for reports):") ?? undefined
        : undefined;
    if (decision === "rejected" && note === undefined) return;
    setLeaving(item.data.id);
    startTransition(async () => {
      const res =
        item.kind === "report"
          ? await moderateReport(item.data.id, decision, note)
          : await moderateDispute(item.data.id, decision, note);
      setMessage(res.message);
      if (res.ok) {
        setTimeout(() => {
          setItems((prev) => prev.filter((i) => i.data.id !== item.data.id));
          setLeaving(null);
        }, 380);
      } else {
        setLeaving(null);
      }
    });
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="font-display text-xl font-bold">Queue clear 🎉</p>
        <p className="mt-1 text-sm text-slate-500">Nothing waiting for review.</p>
        {message && <p className="mt-3 font-mono text-xs text-slate-500">{message}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {message && (
        <p className="rounded-lg bg-slate-100 px-4 py-2.5 font-mono text-xs text-slate-600">{message}</p>
      )}
      {items.map((item) => {
        const d = item.data;
        return (
          <article
            key={d.id}
            className={`rounded-2xl border border-dashed border-slate-300 bg-white p-5 shadow-sm ${
              leaving === d.id ? "card-out" : ""
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold">
                  {d.place_name ?? "Unknown place"}
                  <span className="ml-2 font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {d.place_sector}
                  </span>
                </h3>
                <p className="mt-0.5 font-mono text-xs uppercase tracking-wide text-slate-500">
                  {item.kind === "report"
                    ? `Report · seen ${formatDate((d as Report).seen_on)} · ${SEVERITY_LABELS[(d as Report).severity]}`
                    : `Dispute · ${(d as Dispute).claimant_role} · treatment ${formatDate((d as Dispute).treatment_date)}${(d as Dispute).has_proof ? " · proof attached" : " · no proof"}`}
                </p>
              </div>
              <span className="sticker rounded bg-amber-100 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-amber-800">
                PENDING
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              {item.kind === "report" ? (d as Report).description : (d as Dispute).message}
            </p>
            {item.kind === "dispute" && (
              <p className="mt-2 font-mono text-xs text-slate-500">
                {(d as Dispute).claimant_name} · {(d as Dispute).contact_email}
              </p>
            )}
            {item.kind === "report" && (d as Report).photo_urls?.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {(d as Report).photo_urls!.map((url, i) => (
                  <a key={url} href={url} target="_blank" rel="noreferrer" title="Open full size">
                    {/* Signed URLs expire; next/image optimisation is not useful here. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Evidence photo ${i + 1} for ${d.place_name ?? "this report"}`}
                      className="h-28 w-28 rounded-xl object-cover ring-1 ring-slate-200 transition hover:opacity-90"
                    />
                  </a>
                ))}
              </div>
            ) : null}
            {item.kind === "dispute" && (d as Dispute).proof_url && (
              <a
                href={(d as Dispute).proof_url!}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1.5 text-sm font-bold text-slate-700 transition hover:bg-slate-200"
              >
                <ExternalLink className="h-4 w-4" aria-hidden />
                View treatment proof
              </a>
            )}
            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                disabled={pending}
                onClick={() => decide(item, "approved")}
                className="flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-600 disabled:opacity-60"
              >
                {pending && leaving === d.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                ) : (
                  <Check className="h-4 w-4" aria-hidden />
                )}
                Approve
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => decide(item, "rejected")}
                className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-bold text-red-700 ring-1 ring-red-300 transition hover:bg-red-50 disabled:opacity-60"
              >
                <X className="h-4 w-4" aria-hidden />
                Reject
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
