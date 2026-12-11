import { slugify } from "./status";

/** Canonical Greater Noida sectors/areas for filters and SEO pages. */
export const SECTORS = [
  "Knowledge Park I",
  "Knowledge Park II",
  "Knowledge Park III",
  "Knowledge Park V",
  "Pari Chowk",
  "Alpha I",
  "Alpha II",
  "Beta I",
  "Beta II",
  "Gamma I",
  "Gamma II",
  "Delta I",
  "Delta II",
  "Omega I",
  "Techzone IV",
  "Gaur City",
  "Sector 16B",
  "Chi Phi",
  "Pi I",
  "Pi II",
] as const;

export const AREA_CHIPS = [
  "Knowledge Park III",
  "Pari Chowk",
  "Alpha I",
  "Beta I",
  "Gamma I",
  "Gaur City",
] as const;

export function sectorSlug(sector: string): string {
  return slugify(sector);
}

export function sectorFromSlug(slug: string): string | null {
  return SECTORS.find((s) => sectorSlug(s) === slug) ?? null;
}
