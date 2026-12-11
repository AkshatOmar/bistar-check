import type { ReactNode } from "react";

export default function StaticPage({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="view-enter mx-auto max-w-3xl px-4 py-12">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-amber-600">
        {eyebrow}
      </p>
      <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight">{title}</h1>
      <div className="prose-custom mt-7 space-y-5 text-[15px] leading-relaxed text-slate-700 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#10131f] [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-[#10131f]">
        {children}
      </div>
    </div>
  );
}
