"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "./auth";
import { slugify } from "./status";
import { createAdminClient } from "./supabase/admin";
import { isDemoMode } from "./supabase/env";
import { createClient } from "./supabase/server";
import { verifyTurnstile } from "./turnstile";
import { moderationSchema, reportSchema } from "./validation";

export interface ActionResult {
  ok: boolean;
  message: string;
}

const demoResult = (message: string): ActionResult => ({
  ok: true,
  message: `Demo mode: ${message} Nothing was saved.`,
});

/**
 * Submit a bed-bug report. Real mode: login required, report is created as
 * `pending` (nothing public without moderation), photos go to the private
 * `report-evidence` bucket under {user_id}/{report_id}/.
 */
export async function submitReport(formData: FormData): Promise<ActionResult> {
  const parsed = reportSchema.safeParse({
    placeId: (formData.get("placeId") as string) || undefined,
    newPlaceName: (formData.get("newPlaceName") as string) || undefined,
    newPlaceType: (formData.get("newPlaceType") as string) || undefined,
    newPlaceSector: (formData.get("newPlaceSector") as string) || undefined,
    seenOn: formData.get("seenOn"),
    severity: formData.get("severity"),
    description: formData.get("description"),
    stayedThere: formData.get("stayedThere") === "on" || formData.get("stayedThere") === "true",
    roomType: (formData.get("roomType") as string) || undefined,
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." };
  }
  const input = parsed.data;
  if (!input.placeId && !(input.newPlaceName && input.newPlaceType && input.newPlaceSector)) {
    return { ok: false, message: "Choose a place, or add a new place with name, type and sector." };
  }
  if (input.severity === "heavy_infestation") {
    const photos = formData.getAll("photos").filter((f) => f instanceof File && f.size > 0);
    if (photos.length === 0) {
      return { ok: false, message: "A photo is required for a heavy-infestation report." };
    }
  }
  if (!(await verifyTurnstile(formData.get("cf-turnstile-response") as string | null))) {
    return { ok: false, message: "Spam check failed. Please try again." };
  }
  if (isDemoMode) return demoResult("report received and queued for review.");

  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Please log in to submit a report." };
  const supabase = await createClient();
  const admin = createAdminClient();
  if (!supabase) return { ok: false, message: "Supabase is not configured." };
  if (!admin) {
    return { ok: false, message: "Server is missing SUPABASE_SERVICE_ROLE_KEY (see README)." };
  }

  // Rate limits: max 3 reports/day, one per place per 30 days.
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count: todayCount } = await admin
    .from("reports")
    .select("id", { count: "exact", head: true })
    .eq("reporter_id", user.id)
    .gte("created_at", dayAgo);
  if ((todayCount ?? 0) >= 3) {
    return { ok: false, message: "Daily report limit reached. Please try tomorrow." };
  }

  let placeId = input.placeId;
  if (!placeId) {
    const slug = `${slugify(input.newPlaceName!)}-${slugify(input.newPlaceSector!)}-${Math.random().toString(36).slice(2, 7)}`;
    const { data: place, error } = await supabase
      .from("places")
      .insert({
        name: input.newPlaceName,
        slug,
        place_type: input.newPlaceType,
        sector: input.newPlaceSector,
        display_address: input.newPlaceSector,
        is_published: false,
        created_by: user.id,
      })
      .select("id")
      .single();
    if (error || !place) {
      return { ok: false, message: `Could not add the place: ${error?.message ?? "unknown error"}` };
    }
    placeId = place.id as string;
  } else {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const { count } = await admin
      .from("reports")
      .select("id", { count: "exact", head: true })
      .eq("reporter_id", user.id)
      .eq("place_id", placeId)
      .gte("created_at", thirtyDaysAgo);
    if ((count ?? 0) > 0) {
      return { ok: false, message: "You already reported this place in the last 30 days." };
    }
  }

  const { data: report, error } = await supabase
    .from("reports")
    .insert({
      place_id: placeId,
      reporter_id: user.id,
      seen_on: input.seenOn,
      severity: input.severity,
      description: input.description,
      stayed_there: input.stayedThere,
      room_type: input.roomType ?? null,
      status: "pending",
    })
    .select("id")
    .single();
  if (error || !report) {
    return { ok: false, message: `Could not submit report: ${error?.message ?? "unknown error"}` };
  }

  // Evidence photos (already compressed + EXIF-stripped in the browser).
  const photos = formData
    .getAll("photos")
    .filter((f): f is File => f instanceof File && f.size > 0)
    .slice(0, 4);
  let photoFailures = 0;
  for (const photo of photos) {
    if (photo.size > 5 * 1024 * 1024 || !photo.type.startsWith("image/")) {
      photoFailures += 1;
      continue;
    }
    const ext = photo.type === "image/png" ? "png" : "jpg";
    const path = `${user.id}/${report.id}/${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("report-evidence")
      .upload(path, photo, { contentType: photo.type });
    if (uploadError) {
      photoFailures += 1;
      continue;
    }
    const { error: rowError } = await supabase
      .from("report_photos")
      .insert({ report_id: report.id, storage_path: path });
    if (rowError) photoFailures += 1;
  }

  revalidatePath("/my-reports");
  return {
    ok: true,
    message:
      photoFailures > 0
        ? "Report submitted for review. Some photos could not be uploaded."
        : "Report submitted. A moderator will review it before it goes public.",
  };
}

async function requireAdmin() {
  if (isDemoMode) return { demo: true as const, user: null, admin: null };
  const user = await getCurrentUser();
  if (!user?.isAdmin) return null;
  const admin = createAdminClient();
  if (!admin) return null;
  return { demo: false as const, user, admin };
}

/** Approve/reject a pending report. Approving also publishes a suggested place. */
export async function moderateReport(
  id: string,
  decision: "approved" | "rejected",
  note?: string,
): Promise<ActionResult> {
  const parsed = moderationSchema.safeParse({ id, decision, note });
  if (!parsed.success) return { ok: false, message: "Invalid moderation request." };
  const ctx = await requireAdmin();
  if (!ctx) return { ok: false, message: "Admin access required." };
  if (ctx.demo) return demoResult(`report ${decision}.`);

  const { admin, user } = ctx;
  const { data: report, error } = await admin
    .from("reports")
    .update({
      status: decision,
      reviewed_by: user!.id,
      reviewed_at: new Date().toISOString(),
      rejection_reason: decision === "rejected" ? (note ?? null) : null,
    })
    .eq("id", id)
    .eq("status", "pending")
    .select("place_id")
    .single();
  if (error || !report) {
    return { ok: false, message: `Could not update report: ${error?.message ?? "not pending"}` };
  }
  if (decision === "approved") {
    await admin.from("places").update({ is_published: true }).eq("id", report.place_id);
    await admin
      .from("report_photos")
      .update({ is_public_approved: true })
      .eq("report_id", id);
  }
  await admin.from("moderation_actions").insert({
    admin_id: user!.id,
    entity_type: "report",
    entity_id: id,
    action: decision,
    note: note ?? null,
  });
  revalidatePath("/admin/reports");
  revalidatePath("/places");
  return { ok: true, message: `Report ${decision}.` };
}

/** Approve/reject an owner dispute. Approving marks the place treated/resolved. */
export async function moderateDispute(
  id: string,
  decision: "approved" | "rejected",
  note?: string,
): Promise<ActionResult> {
  const parsed = moderationSchema.safeParse({ id, decision, note });
  if (!parsed.success) return { ok: false, message: "Invalid moderation request." };
  const ctx = await requireAdmin();
  if (!ctx) return { ok: false, message: "Admin access required." };
  if (ctx.demo) return demoResult(`dispute ${decision}.`);

  const { admin, user } = ctx;
  const { data: dispute, error } = await admin
    .from("disputes")
    .update({
      status: decision,
      reviewed_by: user!.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("status", "pending")
    .select("place_id, treatment_date")
    .single();
  if (error || !dispute) {
    return { ok: false, message: `Could not update dispute: ${error?.message ?? "not pending"}` };
  }
  if (decision === "approved") {
    await admin
      .from("places")
      .update({
        is_published: true,
        resolved_at: new Date().toISOString(),
        last_treatment_date: dispute.treatment_date,
      })
      .eq("id", dispute.place_id);
  }
  await admin.from("moderation_actions").insert({
    admin_id: user!.id,
    entity_type: "dispute",
    entity_id: id,
    action: decision,
    note: note ?? null,
  });
  revalidatePath("/admin/disputes");
  revalidatePath("/places");
  return { ok: true, message: `Dispute ${decision}.` };
}
