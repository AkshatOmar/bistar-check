import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import LoginButton from "@/components/LoginButton";
import { getCurrentUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/data";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/my-reports";
  const user = await getCurrentUser();
  if (user) redirect(safeNext);

  return (
    <div className="view-enter mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-amber-600">
          {site.name}
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight">Log in</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Login is only needed to submit reports — it keeps fake drive-by reports out. Your name
          is never shown publicly.
        </p>
        <div className="mt-6">
          <LoginButton next={safeNext} />
        </div>
        {isDemoMode && (
          <p className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Demo mode: Supabase isn&apos;t configured, so login is disabled. You can still try
            the <Link href="/report" className="font-bold underline">report form</Link> and{" "}
            <Link href="/admin" className="font-bold underline">admin queue</Link> with sample
            data.
          </p>
        )}
      </div>
    </div>
  );
}
