"use client";

import { useRef, useState, useTransition } from "react";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import Turnstile from "./Turnstile";

const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200";
const labelCls = "mb-1.5 block font-mono text-xs font-semibold uppercase tracking-wider text-slate-600";

export default function DisputeForm({ slug, placeName }: { slug: string; placeName: string }) {
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        const res = await fetch("/api/disputes", {
          method: "POST",
          headers: { "x-place-slug": slug },
          body: formData,
        });
        const data = (await res.json()) as { ok: boolean; message: string };
        setResult(data);
        if (data.ok) formRef.current?.reset();
      } catch {
        setResult({ ok: false, message: "Could not submit. Please try again." });
      }
    });
  }

  if (result?.ok) {
    return (
      <div className="rounded-2xl border border-dashed border-emerald-300 bg-emerald-50 p-8 text-center">
        <ShieldCheck className="mx-auto h-12 w-12 text-emerald-700" aria-hidden />
        <h2 className="mt-4 font-display text-2xl font-extrabold">Dispute received</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">{result.message}</p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-5">
      <p className="text-sm leading-relaxed text-slate-600">
        Owner or manager of <strong>{placeName}</strong>? If the place has been treated, submit
        the pest-control bill/certificate. After moderator review the place is marked{" "}
        <strong>Treated / Resolved</strong> with the treatment date. Old reports stay in the
        history — resolution is earned with proof, never paid for.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="claimantName" className={labelCls}>Your name</label>
          <input id="claimantName" name="claimantName" required maxLength={120} className={inputCls} />
        </div>
        <div>
          <label htmlFor="claimantRole" className={labelCls}>Your role</label>
          <select id="claimantRole" name="claimantRole" required className={inputCls} defaultValue="PG manager">
            <option>Owner</option>
            <option>PG manager</option>
            <option>Hostel warden</option>
            <option>Society RWA</option>
            <option>Other</option>
          </select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contactEmail" className={labelCls}>Contact email (private)</label>
          <input id="contactEmail" name="contactEmail" type="email" required className={inputCls} />
        </div>
        <div>
          <label htmlFor="treatmentDate" className={labelCls}>Treatment date</label>
          <input id="treatmentDate" name="treatmentDate" type="date" className={inputCls} />
        </div>
      </div>
      <div>
        <label htmlFor="message" className={labelCls}>Message</label>
        <textarea
          id="message"
          name="message"
          required
          minLength={20}
          maxLength={2000}
          rows={4}
          className={inputCls}
          placeholder="What treatment was done, by whom, and any follow-up visits planned?"
        />
      </div>
      <div>
        <label htmlFor="proof" className={labelCls}>Treatment proof (bill / certificate)</label>
        <input
          id="proof"
          name="proof"
          type="file"
          accept="image/*,application/pdf"
          className="w-full rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3.5 py-3 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-[#10131f] file:px-3.5 file:py-1.5 file:text-sm file:font-semibold file:text-white"
        />
        <p className="mt-1 text-xs text-slate-500">
          Image or PDF, max 10 MB. Stored privately — only moderators see it.
        </p>
      </div>
      <Turnstile />
      {result && !result.ok && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {result.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#10131f] px-6 py-3.5 font-display text-base font-bold text-white transition hover:bg-[#232842] disabled:opacity-60"
      >
        {pending ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <CheckCircle2 className="h-5 w-5" aria-hidden />}
        {pending ? "Submitting…" : "Submit for review"}
      </button>
    </form>
  );
}
