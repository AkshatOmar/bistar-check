import Link from "next/link";
import { ArrowRight, ClipboardCheck, MapPin, SearchCheck, ShieldCheck, Siren } from "lucide-react";
import Counters from "@/components/Counters";
import PlaceCard from "@/components/PlaceCard";
import Reveal from "@/components/Reveal";
import SearchBar from "@/components/SearchBar";
import StatusBadge from "@/components/StatusBadge";
import Ticker from "@/components/Ticker";
import { getPlaces, getRecentReports, getStats } from "@/lib/data";
import { AREA_CHIPS, sectorSlug } from "@/lib/sectors";
import { site } from "@/lib/site";
import { formatDate, STATUS_META } from "@/lib/status";
import type { PlaceStatus } from "@/lib/types";

const HERO_PINS = [
  { top: "16%", left: "72%", color: "#d92d20", delay: "0s" },
  { top: "34%", left: "86%", color: "#f5b942", delay: "0.5s" },
  { top: "58%", left: "78%", color: "#12b76a", delay: "1s" },
  { top: "72%", left: "90%", color: "#d92d20", delay: "0.3s" },
  { top: "24%", left: "58%", color: "#f5b942", delay: "0.8s" },
];

const STEPS = [
  {
    icon: SearchCheck,
    title: "Search the place",
    text: "Type the PG, hostel or society name — or pick your sector. Knowledge Park, Pari Chowk, Alpha, Beta, Gaur City and more.",
  },
  {
    icon: ClipboardCheck,
    title: "Check status + date",
    text: "Every place shows a status based on dated, moderated reports — never an undated claim. No reports doesn't mean guaranteed clean.",
  },
  {
    icon: Siren,
    title: "Report what you find",
    text: "Found bed bugs? Report with a photo. A moderator reviews it before it goes public, and your name is never shown.",
  },
];

const FAQS = [
  {
    q: "Are these reports verified?",
    a: "Reports are submitted by tenants and reviewed by a moderator for detail, date and photo evidence before going public — but they are not independently verified inspections. Always check the room yourself before shifting.",
  },
  {
    q: "A place shows “No reports”. Is it safe?",
    a: "Not necessarily. It only means nobody has reported it here yet. Use the inspection checklist in our guidelines when you visit.",
  },
  {
    q: "I'm a PG owner. A report about my place is old / treated. What can I do?",
    a: "Use the “Owner? Dispute / mark treated” link on your place page and submit the pest-control bill. After review, your place gets a Treated / Resolved badge with the treatment date. Resolution is free and earned with proof — never paid.",
  },
  {
    q: "Will my name be shown if I report?",
    a: "No. Publicly it only says “Reported by a tenant” with the date. Photo location data is stripped in your browser before upload.",
  },
  {
    q: "Do you list exact house addresses?",
    a: "Never for private homes. Houses and flats are shown at sector/block level only.",
  },
];

export default async function HomePage() {
  const [stats, recent, places] = await Promise.all([
    getStats(),
    getRecentReports(8),
    getPlaces(),
  ]);
  const latest = places
    .filter((p) => p.latest_seen_on)
    .sort((a, b) => (b.latest_seen_on ?? "").localeCompare(a.latest_seen_on ?? ""))
    .slice(0, 3);

  return (
    <div className="view-enter">
      {/* Hero */}
      <section className="street-grid relative overflow-hidden bg-[#10131f]">
        {HERO_PINS.map((pin, i) => (
          <span
            key={i}
            className="pin-dot absolute hidden h-3.5 w-3.5 md:block"
            style={{ top: pin.top, left: pin.left, background: pin.color, color: pin.color }}
            aria-hidden
          />
        ))}
        <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-14 sm:pt-20">
          <p className="rise font-mono text-xs font-semibold uppercase tracking-[0.25em] text-amber-300">
            {site.city} · PGs · Hostels · Societies
          </p>
          <h1 className="rise rise-1 mt-4 max-w-2xl font-display text-5xl font-black leading-[1.02] tracking-tight text-white sm:text-6xl">
            Check before
            <br />
            you <span className="text-amber-400">shift.</span>
          </h1>
          <p className="rise rise-2 mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {site.tagline} See dated bed-bug reports for places in {site.city} before you pay
            the deposit — reported by tenants, moderated before they go public.
          </p>
          <div className="rise rise-3 mt-8 max-w-xl">
            <SearchBar large />
            <div className="mt-4 flex flex-wrap gap-2">
              {AREA_CHIPS.map((area) => (
                <Link
                  key={area}
                  href={`/areas/${sectorSlug(area)}`}
                  className="rounded-full border border-white/25 px-3.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-wide text-slate-200 transition hover:border-amber-400 hover:text-amber-300"
                >
                  <MapPin className="mr-1 inline h-3.5 w-3.5 align-[-2px]" aria-hidden />
                  {area}
                </Link>
              ))}
            </div>
          </div>
          <div className="mt-12 max-w-xl border-t border-white/10 pt-8">
            <Counters {...stats} />
          </div>
        </div>
      </section>

      <Ticker reports={recent} />

      {/* Latest reports slip */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-red-700">
                Inspection slip · latest
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight">
                Recently reported places
              </h2>
            </div>
            <Link
              href="/places"
              className="flex items-center gap-1.5 font-semibold text-[#10131f] underline decoration-amber-400 decoration-2 underline-offset-4 hover:text-slate-600"
            >
              Browse all places <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </Reveal>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((place, i) => (
            <Reveal key={place.id} delay={i * 90}>
              <PlaceCard place={place} />
            </Reveal>
          ))}
        </div>
        {recent[0] && (
          <p className="mt-5 font-mono text-xs uppercase tracking-wide text-slate-500">
            Latest report: {recent[0].place_name}, {recent[0].place_sector} ·{" "}
            {formatDate(recent[0].seen_on)}
          </p>
        )}
      </section>

      {/* How it works */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-amber-600">
              How it works
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight">
              Three checks before the deposit
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <Reveal key={step.title} delay={i * 90}>
                <div className="h-full rounded-2xl border border-slate-200 bg-[#f4f5f7] p-6">
                  <div className="flex items-center justify-between">
                    <step.icon className="h-7 w-7 text-[#10131f]" aria-hidden />
                    <span className="font-mono text-sm font-semibold text-slate-400">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Status codes */}
      <section className="street-grid bg-[#10131f] py-14">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-amber-300">
              Status codes
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white">
              What each badge means
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(Object.keys(STATUS_META) as PlaceStatus[]).map((status, i) => (
              <Reveal key={status} delay={i * 70}>
                <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-5">
                  <StatusBadge status={status} />
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {STATUS_META[status].description}
                  </p>
                </div>
              </Reveal>
            ))}
            <Reveal delay={350}>
              <div className="flex h-full flex-col justify-between rounded-2xl bg-amber-400 p-5">
                <ShieldCheck className="h-7 w-7 text-[#10131f]" aria-hidden />
                <div>
                  <h3 className="mt-3 font-display text-xl font-extrabold text-[#10131f]">
                    Owners can earn the green badge
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#10131f]/80">
                    Treated the place? Submit the bill, get marked Resolved. Free, with proof.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-14">
        <Reveal>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-amber-600">
            FAQ
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight">
            Before you ask
          </h2>
        </Reveal>
        <div className="mt-7 space-y-3">
          {FAQS.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-xl border border-dashed border-slate-300 bg-white px-5 py-4"
            >
              <summary className="cursor-pointer list-none font-display font-bold marker:hidden">
                {faq.q}
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{faq.a}</p>
            </details>
          ))}
        </div>
        <Reveal className="mt-10">
          <div className="rounded-2xl bg-[#10131f] p-7 text-center">
            <h2 className="font-display text-2xl font-extrabold text-white">
              Found bed bugs somewhere?
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-300">
              One report can save the next student a month of bites. It takes two minutes and
              your name stays private.
            </p>
            <Link
              href="/report"
              className="mt-5 inline-block rounded-full bg-amber-400 px-6 py-3 font-display font-bold text-[#10131f] transition hover:bg-amber-300"
            >
              Report a place
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
