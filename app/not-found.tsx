import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-red-700">
        404 · Not on the map
      </p>
      <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight">
        This place isn&apos;t listed
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        It may not be in the directory yet. Search for it, or report it if you found bed bugs.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/places" className="rounded-full bg-[#10131f] px-5 py-2.5 font-display font-bold text-white hover:bg-[#232842]">
          Search places
        </Link>
        <Link href="/report" className="rounded-full bg-amber-400 px-5 py-2.5 font-display font-bold text-[#10131f] hover:bg-amber-300">
          Report
        </Link>
      </div>
    </div>
  );
}
