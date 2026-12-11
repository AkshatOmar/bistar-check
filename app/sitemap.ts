import type { MetadataRoute } from "next";
import { getPlaces } from "@/lib/data";
import { SECTORS, sectorSlug } from "@/lib/sectors";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const places = await getPlaces();
  const base = site.url.replace(/\/$/, "");
  const staticRoutes = ["", "/places", "/map", "/report", "/about", "/guidelines", "/privacy", "/terms"];
  return [
    ...staticRoutes.map((route) => ({
      url: `${base}${route}`,
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.7,
    })),
    ...SECTORS.map((sector) => ({
      url: `${base}/areas/${sectorSlug(sector)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...places.map((place) => ({
      url: `${base}/places/${place.slug}`,
      lastModified: place.latest_seen_on ?? undefined,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
