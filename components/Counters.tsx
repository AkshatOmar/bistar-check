"use client";

import { useEffect, useRef, useState } from "react";

function Counter({ value, label }: { value: number; label: string }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const raf = requestAnimationFrame(() => setDisplay(value));
      return () => cancelAnimationFrame(raf);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - start) / 900, 1);
          setDisplay(Math.round(value * (1 - Math.pow(1 - progress, 3))));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return (
    <div ref={ref} className="text-center">
      <div className="font-display text-3xl font-extrabold text-white sm:text-4xl">{display}</div>
      <div className="mt-1 font-mono text-[11px] uppercase tracking-widest text-slate-400">
        {label}
      </div>
    </div>
  );
}

export default function Counters({
  places,
  reports,
  resolved,
  recent,
}: {
  places: number;
  reports: number;
  resolved: number;
  recent: number;
}) {
  return (
    <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
      <Counter value={places} label="Places listed" />
      <Counter value={reports} label="Reports published" />
      <Counter value={recent} label="Recent reports" />
      <Counter value={resolved} label="Treated / resolved" />
    </div>
  );
}
