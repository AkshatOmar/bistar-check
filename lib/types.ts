export type PlaceType = "pg" | "hostel" | "society" | "rented_flat" | "hotel" | "other";

export type PlaceStatus =
  | "no_reports"
  | "reported"
  | "multiple_reports"
  | "old_report"
  | "resolved";

export type Severity = "few_seen" | "bites" | "heavy_infestation" | "not_sure";
export type ReportStatus = "pending" | "approved" | "rejected" | "removed";
export type DisputeStatus = "pending" | "approved" | "rejected";

export interface PlaceSummary {
  id: string;
  name: string;
  slug: string;
  place_type: PlaceType;
  sector: string;
  area: string | null;
  display_address: string | null;
  google_maps_url: string | null;
  public_latitude: number | null;
  public_longitude: number | null;
  total_reports: number;
  reporters_last_90d: number;
  latest_seen_on: string | null;
  last_treatment_date: string | null;
  resolved_at: string | null;
  status: PlaceStatus;
}

export interface Report {
  id: string;
  place_id: string;
  seen_on: string;
  severity: Severity;
  description: string;
  stayed_there: boolean;
  room_type: string | null;
  status: ReportStatus;
  created_at: string;
  rejection_reason?: string | null;
  /** Signed URLs for approved evidence photos (real mode only). */
  photo_urls?: string[];
  /** Joined place info for lists/queues. */
  place_name?: string;
  place_slug?: string;
  place_sector?: string;
}

export interface Dispute {
  id: string;
  place_id: string;
  claimant_name: string;
  claimant_role: string;
  contact_email: string;
  treatment_date: string | null;
  message: string;
  status: DisputeStatus;
  created_at: string;
  place_name?: string;
  place_slug?: string;
  place_sector?: string;
  has_proof?: boolean;
  /** Signed URL for the treatment proof (admin queue only). */
  proof_url?: string | null;
}

export interface PlaceFilters {
  q?: string;
  sector?: string;
  type?: string;
  status?: string;
}
