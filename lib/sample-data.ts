import type { Dispute, PlaceSummary, Report } from "./types";

/**
 * FICTIONAL sample data for demo mode only. Names are invented
 * ("Sample PG A" etc.) — never present these as real places or reports.
 */

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

function place(
  p: Partial<PlaceSummary> & Pick<PlaceSummary, "id" | "name" | "slug" | "place_type" | "sector" | "status">,
): PlaceSummary {
  return {
    area: null,
    display_address: null,
    google_maps_url: null,
    public_latitude: null,
    public_longitude: null,
    total_reports: 0,
    reporters_last_90d: 0,
    latest_seen_on: null,
    last_treatment_date: null,
    resolved_at: null,
    ...p,
  };
}

export const SAMPLE_PLACES: PlaceSummary[] = [
  place({ id: "sample-1", name: "Sample PG A", slug: "sample-pg-a", place_type: "pg", sector: "Knowledge Park III", area: "Knowledge Park", display_address: "Knowledge Park III (sample)", public_latitude: 28.465, public_longitude: 77.49, status: "multiple_reports", total_reports: 3, reporters_last_90d: 3, latest_seen_on: daysAgo(6) }),
  place({ id: "sample-2", name: "Sample Hostel B", slug: "sample-hostel-b", place_type: "hostel", sector: "Knowledge Park II", area: "Knowledge Park", display_address: "Knowledge Park II (sample)", public_latitude: 28.462, public_longitude: 77.485, status: "reported", total_reports: 1, reporters_last_90d: 1, latest_seen_on: daysAgo(12) }),
  place({ id: "sample-3", name: "Sample PG C", slug: "sample-pg-c", place_type: "pg", sector: "Pari Chowk", area: "Pari Chowk", display_address: "Near Pari Chowk (sample)", public_latitude: 28.465, public_longitude: 77.508, status: "resolved", total_reports: 2, reporters_last_90d: 0, latest_seen_on: daysAgo(64), last_treatment_date: daysAgo(20), resolved_at: daysAgo(19) }),
  place({ id: "sample-4", name: "Sample Society D", slug: "sample-society-d", place_type: "society", sector: "Alpha I", area: "Alpha", display_address: "Alpha I (sample)", public_latitude: 28.478, public_longitude: 77.508, status: "old_report", total_reports: 1, reporters_last_90d: 0, latest_seen_on: daysAgo(210) }),
  place({ id: "sample-5", name: "Sample PG E", slug: "sample-pg-e", place_type: "pg", sector: "Beta I", area: "Beta", display_address: "Beta I (sample)", public_latitude: 28.485, public_longitude: 77.522, status: "no_reports" }),
  place({ id: "sample-6", name: "Sample Hostel F", slug: "sample-hostel-f", place_type: "hostel", sector: "Knowledge Park I", area: "Knowledge Park", display_address: "Knowledge Park I (sample)", public_latitude: 28.459, public_longitude: 77.482, status: "reported", total_reports: 2, reporters_last_90d: 1, latest_seen_on: daysAgo(28) }),
  place({ id: "sample-7", name: "Sample Rented Flat G", slug: "sample-rented-flat-g", place_type: "rented_flat", sector: "Gamma I", area: "Gamma", display_address: "Gamma I, block level only (sample)", public_latitude: 28.492, public_longitude: 77.505, status: "reported", total_reports: 1, reporters_last_90d: 1, latest_seen_on: daysAgo(9) }),
  place({ id: "sample-8", name: "Sample PG H", slug: "sample-pg-h", place_type: "pg", sector: "Gaur City", area: "Greater Noida West", display_address: "Gaur City (sample)", public_latitude: 28.603, public_longitude: 77.43, status: "multiple_reports", total_reports: 4, reporters_last_90d: 2, latest_seen_on: daysAgo(15) }),
  place({ id: "sample-9", name: "Sample Society I", slug: "sample-society-i", place_type: "society", sector: "Omega I", area: "Omega", display_address: "Omega I (sample)", public_latitude: 28.44, public_longitude: 77.515, status: "no_reports" }),
  place({ id: "sample-10", name: "Sample Hotel J", slug: "sample-hotel-j", place_type: "hotel", sector: "Pari Chowk", area: "Pari Chowk", display_address: "Near Pari Chowk (sample)", public_latitude: 28.468, public_longitude: 77.512, status: "old_report", total_reports: 1, reporters_last_90d: 0, latest_seen_on: daysAgo(160) }),
  place({ id: "sample-11", name: "Sample PG K", slug: "sample-pg-k", place_type: "pg", sector: "Knowledge Park V", area: "Knowledge Park", display_address: "Knowledge Park V (sample)", public_latitude: 28.455, public_longitude: 77.475, status: "no_reports" }),
  place({ id: "sample-12", name: "Sample Hostel L", slug: "sample-hostel-l", place_type: "hostel", sector: "Techzone IV", area: "Greater Noida West", display_address: "Techzone IV (sample)", public_latitude: 28.59, public_longitude: 77.445, status: "resolved", total_reports: 1, reporters_last_90d: 0, latest_seen_on: daysAgo(80), last_treatment_date: daysAgo(30), resolved_at: daysAgo(29) }),
];

const r = (
  id: string,
  placeId: string,
  seenDaysAgo: number,
  severity: Report["severity"],
  description: string,
  roomType: string,
): Report => ({
  id,
  place_id: placeId,
  seen_on: daysAgo(seenDaysAgo),
  severity,
  description,
  stayed_there: true,
  room_type: roomType,
  status: "approved",
  created_at: daysAgo(seenDaysAgo),
});

export const SAMPLE_REPORTS: Report[] = [
  r("sr-1", "sample-1", 6, "heavy_infestation", "Sample report: bugs visible along mattress seams in a double-sharing room, bites for three nights in a row.", "Double sharing"),
  r("sr-2", "sample-1", 21, "bites", "Sample report: woke up with bite marks; found dark spots near the bed frame.", "Double sharing"),
  r("sr-3", "sample-1", 48, "few_seen", "Sample report: saw two bugs near the pillow during a room visit.", "Triple sharing"),
  r("sr-4", "sample-2", 12, "bites", "Sample report: bites after the first week; warden was informed.", "Dorm bed"),
  r("sr-5", "sample-3", 64, "few_seen", "Sample report: a few bugs seen near the headboard. Owner later submitted treatment proof.", "Single room"),
  r("sr-6", "sample-3", 90, "bites", "Sample report: bite marks on arms after sleeping.", "Single room"),
  r("sr-7", "sample-4", 210, "few_seen", "Sample report: old report from a previous tenant; no recent reports since.", "2BHK"),
  r("sr-8", "sample-6", 28, "heavy_infestation", "Sample report: bugs in mattress folds across two beds in the same room.", "Four sharing"),
  r("sr-9", "sample-6", 140, "bites", "Sample report: earlier bites reported last semester.", "Four sharing"),
  r("sr-10", "sample-7", 9, "bites", "Sample report: bites started within days of shifting; previous tenant had left the mattress behind.", "1BHK"),
  r("sr-11", "sample-8", 15, "heavy_infestation", "Sample report: visible bugs on the bed frame and wall corner.", "Double sharing"),
  r("sr-12", "sample-8", 33, "bites", "Sample report: repeated bites; roommate also affected.", "Double sharing"),
  r("sr-13", "sample-10", 160, "few_seen", "Sample report: one bug seen on the bedsheet during a short stay.", "Deluxe room"),
  r("sr-14", "sample-12", 80, "bites", "Sample report: bites reported; hostel later shared treatment proof.", "Dorm bed"),
];

export const SAMPLE_PENDING_REPORTS: Report[] = [
  { ...r("sp-1", "sample-2", 2, "bites", "Sample pending report: bites again this week, photo attached for moderator review.", "Dorm bed"), status: "pending", place_name: "Sample Hostel B", place_slug: "sample-hostel-b", place_sector: "Knowledge Park II" },
  { ...r("sp-2", "sample-5", 4, "few_seen", "Sample pending report: saw a bug near the cot during a visit; checking before booking.", "Double sharing"), status: "pending", place_name: "Sample PG E", place_slug: "sample-pg-e", place_sector: "Beta I" },
  { ...r("sp-3", "sample-1", 1, "heavy_infestation", "Sample pending report: mattress seams full of dark spots, needs urgent review.", "Double sharing"), status: "pending", place_name: "Sample PG A", place_slug: "sample-pg-a", place_sector: "Knowledge Park III" },
];

export const SAMPLE_PENDING_DISPUTES: Dispute[] = [
  {
    id: "sd-1",
    place_id: "sample-6",
    claimant_name: "Sample Manager",
    claimant_role: "Hostel manager",
    contact_email: "manager@example.com",
    treatment_date: daysAgo(3),
    message: "Sample dispute: full treatment done this week, bill attached. Please mark the place treated after review.",
    status: "pending",
    created_at: daysAgo(2),
    place_name: "Sample Hostel F",
    place_slug: "sample-hostel-f",
    place_sector: "Knowledge Park I",
    has_proof: true,
  },
];

export const SAMPLE_MY_REPORTS: Report[] = [
  { ...r("sm-1", "sample-2", 12, "bites", "Sample report: bites after the first week; warden was informed.", "Dorm bed"), place_name: "Sample Hostel B", place_slug: "sample-hostel-b", place_sector: "Knowledge Park II" },
  { ...r("sm-2", "sample-5", 4, "few_seen", "Sample pending report: saw a bug near the cot during a visit.", "Double sharing"), status: "pending", place_name: "Sample PG E", place_slug: "sample-pg-e", place_sector: "Beta I" },
];
