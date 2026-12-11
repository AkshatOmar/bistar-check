import { getCurrentUser } from "./auth";
import {
  SAMPLE_MY_REPORTS,
  SAMPLE_PENDING_DISPUTES,
  SAMPLE_PENDING_REPORTS,
  SAMPLE_PLACES,
  SAMPLE_REPORTS,
} from "./sample-data";
import { createAdminClient } from "./supabase/admin";
import { isDemoMode } from "./supabase/env";
import { createClient } from "./supabase/server";
import type { Dispute, PlaceFilters, PlaceSummary, Report } from "./types";

export { isDemoMode };

function filterSamplePlaces(filters: PlaceFilters): PlaceSummary[] {
  const q = filters.q?.trim().toLowerCase();
  return SAMPLE_PLACES.filter((p) => {
    if (q && !`${p.name} ${p.sector} ${p.area ?? ""}`.toLowerCase().includes(q)) return false;
    if (filters.sector && p.sector !== filters.sector) return false;
    if (filters.type && p.place_type !== filters.type) return false;
    if (filters.status && p.status !== filters.status) return false;
    return true;
  }).sort((a, b) => (b.latest_seen_on ?? "").localeCompare(a.latest_seen_on ?? ""));
}

export async function getPlaces(filters: PlaceFilters = {}): Promise<PlaceSummary[]> {
  if (isDemoMode) return filterSamplePlaces(filters);
  const supabase = await createClient();
  if (!supabase) return [];
  let query = supabase.from("place_summary").select("*").limit(200);
  if (filters.q?.trim()) {
    const q = filters.q.trim().replace(/[%_]/g, "");
    query = query.or(`name.ilike.%${q}%,sector.ilike.%${q}%,area.ilike.%${q}%`);
  }
  if (filters.sector) query = query.eq("sector", filters.sector);
  if (filters.type) query = query.eq("place_type", filters.type);
  if (filters.status) query = query.eq("status", filters.status);
  const { data, error } = await query.order("latest_seen_on", {
    ascending: false,
    nullsFirst: false,
  });
  if (error) {
    console.error("getPlaces", error.message);
    return [];
  }
  return (data ?? []) as PlaceSummary[];
}

export async function getPlaceBySlug(slug: string): Promise<PlaceSummary | null> {
  if (isDemoMode) return SAMPLE_PLACES.find((p) => p.slug === slug) ?? null;
  const supabase = await createClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("place_summary")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) {
    console.error("getPlaceBySlug", error.message);
    return null;
  }
  return (data as PlaceSummary | null) ?? null;
}

export async function getReportsForPlace(placeId: string): Promise<Report[]> {
  if (isDemoMode) {
    return SAMPLE_REPORTS.filter((r) => r.place_id === placeId).sort((a, b) =>
      b.seen_on.localeCompare(a.seen_on),
    );
  }
  const supabase = await createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("reports")
    .select("id, place_id, seen_on, severity, description, stayed_there, room_type, status, created_at")
    .eq("place_id", placeId)
    .eq("status", "approved")
    .order("seen_on", { ascending: false });
  if (error) {
    console.error("getReportsForPlace", error.message);
    return [];
  }
  const reports = (data ?? []) as Report[];

  // Approved evidence photos -> short-lived signed URLs (private bucket).
  const admin = createAdminClient();
  if (admin && reports.length > 0) {
    const { data: photos } = await admin
      .from("report_photos")
      .select("report_id, storage_path")
      .in(
        "report_id",
        reports.map((r) => r.id),
      )
      .eq("is_public_approved", true);
    for (const photo of photos ?? []) {
      const { data: signed } = await admin.storage
        .from("report-evidence")
        .createSignedUrl(photo.storage_path, 60 * 60);
      if (signed?.signedUrl) {
        const report = reports.find((r) => r.id === photo.report_id);
        if (report) report.photo_urls = [...(report.photo_urls ?? []), signed.signedUrl];
      }
    }
  }
  return reports;
}

export interface RecentReport extends Report {
  place_name: string;
  place_slug: string;
  place_sector: string;
}

export async function getRecentReports(limit = 8): Promise<RecentReport[]> {
  if (isDemoMode) {
    return [...SAMPLE_REPORTS]
      .sort((a, b) => b.seen_on.localeCompare(a.seen_on))
      .slice(0, limit)
      .map((r) => {
        const p = SAMPLE_PLACES.find((x) => x.id === r.place_id)!;
        return { ...r, place_name: p.name, place_slug: p.slug, place_sector: p.sector };
      });
  }
  const supabase = await createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("reports")
    .select(
      "id, place_id, seen_on, severity, description, stayed_there, room_type, status, created_at, places(name, slug, sector)",
    )
    .eq("status", "approved")
    .order("seen_on", { ascending: false })
    .limit(limit);
  if (error) {
    console.error("getRecentReports", error.message);
    return [];
  }
  type Row = Report & { places: { name: string; slug: string; sector: string } | null };
  return ((data ?? []) as unknown as Row[])
    .filter((r) => r.places)
    .map((r) => ({
      ...r,
      place_name: r.places!.name,
      place_slug: r.places!.slug,
      place_sector: r.places!.sector,
    }));
}

export async function getStats() {
  const places = await getPlaces();
  return {
    places: places.length,
    reports: places.reduce((sum, p) => sum + p.total_reports, 0),
    resolved: places.filter((p) => p.status === "resolved").length,
    recent: places.filter(
      (p) => p.status === "reported" || p.status === "multiple_reports",
    ).length,
  };
}

export async function getMyReports(): Promise<Report[]> {
  if (isDemoMode) return SAMPLE_MY_REPORTS;
  const user = await getCurrentUser();
  if (!user) return [];
  // reporter_id is not exposed via column grants, so read own rows with the
  // service role after authenticating the caller.
  const admin = createAdminClient();
  if (!admin) return [];
  const { data, error } = await admin
    .from("reports")
    .select(
      "id, place_id, seen_on, severity, description, stayed_there, room_type, status, created_at, rejection_reason, places(name, slug, sector)",
    )
    .eq("reporter_id", user.id)
    .order("created_at", { ascending: false });
  if (error) {
    console.error("getMyReports", error.message);
    return [];
  }
  type Row = Report & { places: { name: string; slug: string; sector: string } | null };
  return ((data ?? []) as unknown as Row[]).map((r) => ({
    ...r,
    place_name: r.places?.name,
    place_slug: r.places?.slug,
    place_sector: r.places?.sector,
  }));
}

/** Admin queues. Caller must have passed the admin guard (or demo mode). */
export async function getPendingReports(): Promise<Report[]> {
  if (isDemoMode) return SAMPLE_PENDING_REPORTS;
  const admin = createAdminClient();
  if (!admin) return [];
  const { data, error } = await admin
    .from("reports")
    .select(
      "id, place_id, seen_on, severity, description, stayed_there, room_type, status, created_at, places(name, slug, sector, is_published)",
    )
    .eq("status", "pending")
    .order("created_at", { ascending: true });
  if (error) {
    console.error("getPendingReports", error.message);
    return [];
  }
  type Row = Report & {
    places: { name: string; slug: string; sector: string; is_published: boolean } | null;
  };
  const reports = ((data ?? []) as unknown as Row[]).map((r) => ({
    ...r,
    place_name: r.places?.name,
    place_slug: r.places?.slug,
    place_sector: r.places?.sector,
  }));

  // Evidence previews so the admin sees photos before approving them.
  // Pending photos are not public-approved yet, hence no is_public_approved
  // filter here; URLs are short-lived and this queue is admin-guarded.
  if (reports.length > 0) {
    const { data: photos } = await admin
      .from("report_photos")
      .select("report_id, storage_path")
      .in(
        "report_id",
        reports.map((r) => r.id),
      );
    for (const photo of photos ?? []) {
      const { data: signed } = await admin.storage
        .from("report-evidence")
        .createSignedUrl(photo.storage_path, 60 * 60);
      if (signed?.signedUrl) {
        const report = reports.find((r) => r.id === photo.report_id);
        if (report) report.photo_urls = [...(report.photo_urls ?? []), signed.signedUrl];
      }
    }
  }
  return reports;
}

export async function getPendingDisputes(): Promise<Dispute[]> {
  if (isDemoMode) return SAMPLE_PENDING_DISPUTES;
  const admin = createAdminClient();
  if (!admin) return [];
  const { data, error } = await admin
    .from("disputes")
    .select(
      "id, place_id, claimant_name, claimant_role, contact_email, treatment_date, message, status, created_at, proof_storage_path, places(name, slug, sector)",
    )
    .eq("status", "pending")
    .order("created_at", { ascending: true });
  if (error) {
    console.error("getPendingDisputes", error.message);
    return [];
  }
  type Row = Dispute & {
    proof_storage_path: string | null;
    places: { name: string; slug: string; sector: string } | null;
  };
  const disputes = await Promise.all(
    ((data ?? []) as unknown as Row[]).map(async (d) => {
      // Signed URL so the admin can open the treatment proof (image or PDF)
      // before approving; the raw storage path never reaches the client.
      let proofUrl: string | null = null;
      if (d.proof_storage_path) {
        const { data: signed } = await admin.storage
          .from("dispute-proofs")
          .createSignedUrl(d.proof_storage_path, 60 * 60);
        proofUrl = signed?.signedUrl ?? null;
      }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { proof_storage_path: _path, places: _places, ...rest } = d;
      return {
        ...rest,
        has_proof: Boolean(d.proof_storage_path),
        proof_url: proofUrl,
        place_name: d.places?.name,
        place_slug: d.places?.slug,
        place_sector: d.places?.sector,
      };
    }),
  );
  return disputes;
}

export async function getAdminCounts() {
  const [reports, disputes] = await Promise.all([getPendingReports(), getPendingDisputes()]);
  return { pendingReports: reports.length, pendingDisputes: disputes.length };
}
