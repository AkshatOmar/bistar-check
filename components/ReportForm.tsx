"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { Camera, CheckCircle2, Loader2 } from "lucide-react";
import { submitReport, type ActionResult } from "@/lib/actions";
import { compressImage } from "@/lib/image";
import { SECTORS } from "@/lib/sectors";
import { PLACE_TYPE_LABELS, SEVERITY_LABELS } from "@/lib/status";
import type { PlaceSummary, PlaceType, Severity } from "@/lib/types";
import Turnstile from "./Turnstile";

const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200";
const labelCls = "mb-1.5 block font-mono text-xs font-semibold uppercase tracking-wider text-slate-600";

export default function ReportForm({
  places,
  preselectedSlug,
}: {
  places: PlaceSummary[];
  preselectedSlug?: string;
}) {
  const [placeChoice, setPlaceChoice] = useState<string>(
    () => places.find((p) => p.slug === preselectedSlug)?.id ?? "",
  );
  const [photoNames, setPhotoNames] = useState<string[]>([]);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const isNewPlace = placeChoice === "__new__";

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    // Compress + strip EXIF before anything leaves the browser.
    const rawPhotos = formData
      .getAll("photos")
      .filter((f): f is File => f instanceof File && f.size > 0)
      .slice(0, 4);
    formData.delete("photos");
    for (const photo of rawPhotos) {
      formData.append("photos", await compressImage(photo));
    }
    if (isNewPlace) formData.delete("placeId");
    startTransition(async () => {
      const res = await submitReport(formData);
      setResult(res);
      if (res.ok) formRef.current?.reset();
    });
  }

  if (result?.ok) {
    return (
      <div className="rounded-2xl border border-dashed border-emerald-300 bg-emerald-50 p-8 text-center">
        <svg className="success-check mx-auto h-16 w-16" viewBox="0 0 56 56" fill="none" aria-hidden>
          <circle cx="28" cy="28" r="26" stroke="#0e6b4f" strokeWidth="3" />
          <path d="M17 29l8 8 15-16" stroke="#0e6b4f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h2 className="mt-4 font-display text-2xl font-extrabold">Submitted for review</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">{result.message}</p>
        <p className="mt-3 font-mono text-xs uppercase tracking-wider text-slate-500">
          Your name is never shown publicly
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-5">
      <div>
        <label htmlFor="placeId" className={labelCls}>Place</label>
        <select
          id="placeId"
          name="placeId"
          value={placeChoice}
          onChange={(e) => setPlaceChoice(e.target.value)}
          className={inputCls}
          required
        >
          <option value="" disabled>Choose the PG / hostel / society…</option>
          {places.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} — {p.sector}
            </option>
          ))}
          <option value="__new__">+ Place not listed — add it</option>
        </select>
      </div>

      {isNewPlace && (
        <fieldset className="space-y-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <legend className="px-1 font-mono text-xs font-semibold uppercase tracking-wider text-slate-600">
            New place
          </legend>
          <div>
            <label htmlFor="newPlaceName" className={labelCls}>Place name</label>
            <input id="newPlaceName" name="newPlaceName" required maxLength={120} className={inputCls} placeholder="e.g. Sunrise PG" />
            <p className="mt-1 text-xs text-slate-500">
              For a private house/flat, don&apos;t write the house number — sector level is enough.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="newPlaceType" className={labelCls}>Type</label>
              <select id="newPlaceType" name="newPlaceType" required className={inputCls} defaultValue="pg">
                {(Object.keys(PLACE_TYPE_LABELS) as PlaceType[]).map((t) => (
                  <option key={t} value={t}>{PLACE_TYPE_LABELS[t]}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="newPlaceSector" className={labelCls}>Sector / area</label>
              <select id="newPlaceSector" name="newPlaceSector" required className={inputCls} defaultValue="Knowledge Park III">
                {SECTORS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </fieldset>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="seenOn" className={labelCls}>Date you saw them</label>
          <input id="seenOn" name="seenOn" type="date" required max={today} defaultValue={today} className={inputCls} />
        </div>
        <div>
          <label htmlFor="severity" className={labelCls}>Severity</label>
          <select id="severity" name="severity" required className={inputCls} defaultValue="bites">
            {(Object.keys(SEVERITY_LABELS) as Severity[]).map((s) => (
              <option key={s} value={s}>{SEVERITY_LABELS[s]}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="description" className={labelCls}>What did you see?</label>
        <textarea
          id="description"
          name="description"
          required
          minLength={20}
          maxLength={2000}
          rows={4}
          className={inputCls}
          placeholder="Where exactly (mattress seam, bed frame…), since when, bites or only bugs seen. No names or phone numbers."
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="roomType" className={labelCls}>Room type (optional)</label>
          <input id="roomType" name="roomType" maxLength={60} className={inputCls} placeholder="e.g. Double sharing" />
        </div>
        <label className="flex items-center gap-2.5 self-end pb-2.5 text-sm">
          <input type="checkbox" name="stayedThere" defaultChecked className="h-4 w-4 accent-amber-500" />
          I stayed / lived there
        </label>
      </div>

      <div>
        <label htmlFor="photos" className={labelCls}>
          <Camera className="mr-1 inline h-4 w-4 align-[-2px]" aria-hidden />
          Photo evidence (up to 4, optional unless heavy)
        </label>
        <input
          id="photos"
          name="photos"
          type="file"
          accept="image/*"
          multiple
          className="w-full rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3.5 py-3 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-[#10131f] file:px-3.5 file:py-1.5 file:text-sm file:font-semibold file:text-white"
          onChange={(e) =>
            setPhotoNames(Array.from(e.target.files ?? []).slice(0, 4).map((f) => f.name))
          }
        />
        {photoNames.length > 0 && (
          <p className="mt-1.5 font-mono text-xs text-slate-500">{photoNames.join(" · ")}</p>
        )}
        <p className="mt-1 text-xs text-slate-500">
          Photos are compressed and location (EXIF/GPS) data is removed in your browser before
          upload. They stay private until a moderator approves the report.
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
        {pending ? "Submitting…" : "Submit report for review"}
      </button>
      <p className="text-center text-xs text-slate-500">
        Reports are moderated before going public. Your identity is never shown.
      </p>
    </form>
  );
}
