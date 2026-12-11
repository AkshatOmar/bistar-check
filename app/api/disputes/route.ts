import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPlaceBySlug, isDemoMode } from "@/lib/data";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyTurnstile } from "@/lib/turnstile";
import { disputeSchema } from "@/lib/validation";

/**
 * Owner dispute intake. Owners may not have accounts, so this route
 * validates + Turnstile-checks, then inserts with the service role.
 * Disputes start `pending`; contact email is never public.
 */
export async function POST(request: NextRequest) {
  const slug = request.headers.get("x-place-slug") ?? "";
  const place = await getPlaceBySlug(slug);
  if (!place) {
    return NextResponse.json({ ok: false, message: "Place not found." }, { status: 404 });
  }

  const formData = await request.formData();
  const parsed = disputeSchema.safeParse({
    claimantName: formData.get("claimantName"),
    claimantRole: formData.get("claimantRole"),
    contactEmail: formData.get("contactEmail"),
    treatmentDate: formData.get("treatmentDate") ?? "",
    message: formData.get("message"),
  });
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." },
      { status: 400 },
    );
  }
  if (!(await verifyTurnstile(formData.get("cf-turnstile-response") as string | null))) {
    return NextResponse.json(
      { ok: false, message: "Spam check failed. Please try again." },
      { status: 400 },
    );
  }
  if (isDemoMode) {
    return NextResponse.json({
      ok: true,
      message: "Demo mode: dispute received for review. Nothing was saved.",
    });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json(
      { ok: false, message: "Server is missing SUPABASE_SERVICE_ROLE_KEY (see README)." },
      { status: 500 },
    );
  }

  // Rate limit: one dispute per place per day.
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await admin
    .from("disputes")
    .select("id", { count: "exact", head: true })
    .eq("place_id", place.id)
    .gte("created_at", dayAgo);
  if ((count ?? 0) >= 1) {
    return NextResponse.json(
      { ok: false, message: "A dispute for this place was already submitted today." },
      { status: 429 },
    );
  }

  const user = await getCurrentUser();
  const input = parsed.data;

  // Optional proof file -> private bucket.
  let proofPath: string | null = null;
  const proof = formData.get("proof");
  if (proof instanceof File && proof.size > 0) {
    if (proof.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { ok: false, message: "Proof file is larger than 10 MB." },
        { status: 400 },
      );
    }
    const ext = proof.type === "application/pdf" ? "pdf" : proof.type === "image/png" ? "png" : "jpg";
    proofPath = `${place.id}/${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await admin.storage
      .from("dispute-proofs")
      .upload(proofPath, proof, { contentType: proof.type });
    if (uploadError) {
      return NextResponse.json(
        { ok: false, message: `Proof upload failed: ${uploadError.message}` },
        { status: 500 },
      );
    }
  }

  const { error } = await admin.from("disputes").insert({
    place_id: place.id,
    submitted_by: user?.id ?? null,
    claimant_name: input.claimantName,
    claimant_role: input.claimantRole,
    contact_email: input.contactEmail,
    treatment_date: input.treatmentDate || null,
    message: input.message,
    proof_storage_path: proofPath,
    status: "pending",
  });
  if (error) {
    return NextResponse.json(
      { ok: false, message: `Could not submit dispute: ${error.message}` },
      { status: 500 },
    );
  }
  return NextResponse.json({
    ok: true,
    message:
      "Dispute submitted. A moderator will review the proof — if approved, the place is marked Treated / Resolved.",
  });
}
