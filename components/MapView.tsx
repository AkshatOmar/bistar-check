"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { STATUS_META } from "@/lib/status";
import type { PlaceSummary } from "@/lib/types";

const GREATER_NOIDA: [number, number] = [28.4744, 77.503];

/** Leaflet + OpenStreetMap with pulsing status pins. Client-only. */
export default function MapView({ places }: { places: PlaceSummary[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!containerRef.current) return;
    const map = L.map(containerRef.current, { scrollWheelZoom: false }).setView(
      GREATER_NOIDA,
      12,
    );
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(map);

    const bounds: [number, number][] = [];
    for (const place of places) {
      if (place.public_latitude == null || place.public_longitude == null) continue;
      const meta = STATUS_META[place.status];
      const icon = L.divIcon({
        className: "map-pin",
        html: `<span class="pin-dot" style="display:block;width:16px;height:16px;background:${meta.color};color:${meta.color}"></span>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });
      const marker = L.marker([place.public_latitude, place.public_longitude], { icon }).addTo(map);
      marker.bindPopup(
        `<strong>${place.name}</strong><br/>${place.sector}<br/>${meta.label}` +
          (place.latest_seen_on ? `<br/>Latest report: ${place.latest_seen_on}` : "") +
          `<br/><a href="/places/${place.slug}">View place</a>`,
      );
      marker.on("dblclick", () => router.push(`/places/${place.slug}`));
      bounds.push([place.public_latitude, place.public_longitude]);
    }
    if (bounds.length > 1) map.fitBounds(bounds, { padding: [36, 36] });

    return () => {
      map.remove();
    };
  }, [places, router]);

  return (
    <div
      ref={containerRef}
      className="h-[420px] w-full overflow-hidden rounded-2xl border border-slate-200 shadow-sm sm:h-[520px]"
      role="application"
      aria-label="Map of reported places in Greater Noida"
    />
  );
}
