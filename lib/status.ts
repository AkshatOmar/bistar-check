import type { PlaceStatus, PlaceType, Severity } from "./types";

export const STATUS_META: Record<
  PlaceStatus,
  { label: string; short: string; color: string; bg: string; description: string }
> = {
  no_reports: {
    label: "No reports",
    short: "NO REPORTS",
    color: "#5b6478",
    bg: "#e8eaf0",
    description: "Nobody has reported this place yet. That doesn't guarantee it's bed-bug free.",
  },
  reported: {
    label: "Reported",
    short: "REPORTED",
    color: "#b42318",
    bg: "#fdeceb",
    description: "One approved report in the last 90 days.",
  },
  multiple_reports: {
    label: "Multiple reports",
    short: "MULTIPLE REPORTS",
    color: "#8f1d12",
    bg: "#fbd9d4",
    description: "Two or more different people reported this place in the last 90 days.",
  },
  old_report: {
    label: "Old report",
    short: "OLD REPORT",
    color: "#92580a",
    bg: "#fdf0d5",
    description: "Latest report is older than 90 days — it may already be treated.",
  },
  resolved: {
    label: "Treated / Resolved",
    short: "RESOLVED",
    color: "#0e6b4f",
    bg: "#dcf2e8",
    description: "Owner submitted treatment proof after the latest report, approved by a moderator.",
  },
};

export const PLACE_TYPE_LABELS: Record<PlaceType, string> = {
  pg: "PG",
  hostel: "Hostel",
  society: "Society",
  rented_flat: "Rented flat",
  hotel: "Hotel",
  other: "Other",
};

export const SEVERITY_LABELS: Record<Severity, string> = {
  few_seen: "A few seen",
  bites: "Bites / marks",
  heavy_infestation: "Heavy infestation",
  not_sure: "Not sure",
};

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
