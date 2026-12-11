import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/data";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isDemoMode) {
    const user = await getCurrentUser();
    if (!user) redirect("/login?next=/admin");
    if (!user.isAdmin) {
      return (
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <h1 className="font-display text-3xl font-extrabold">Admin only</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Your account doesn&apos;t have the admin role. Run the make-admin SQL from the README
            in Supabase, then reload.
          </p>
        </div>
      );
    }
  }

  const tabs = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/reports", label: "Reports" },
    { href: "/admin/disputes", label: "Disputes" },
    { href: "/admin/places", label: "Places" },
  ];

  return (
    <div className="view-enter mx-auto max-w-4xl px-4 py-10">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-amber-600">
        Moderation desk{isDemoMode ? " · demo" : ""}
      </p>
      <nav aria-label="Admin" className="mt-4 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className="rounded-full border border-slate-300 bg-white px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-slate-600 hover:border-amber-400 hover:text-[#10131f]"
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      <div className="mt-8">{children}</div>
    </div>
  );
}
