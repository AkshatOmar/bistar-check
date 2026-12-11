import { z } from "zod";

export const reportSchema = z.object({
  placeId: z.string().uuid().optional(),
  newPlaceName: z.string().trim().min(2).max(120).optional(),
  newPlaceType: z
    .enum(["pg", "hostel", "society", "rented_flat", "hotel", "other"])
    .optional(),
  newPlaceSector: z.string().trim().min(2).max(80).optional(),
  seenOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick the date you saw them")
    .refine((v) => v <= new Date().toISOString().slice(0, 10), "Date cannot be in the future"),
  severity: z.enum(["few_seen", "bites", "heavy_infestation", "not_sure"]),
  description: z
    .string()
    .trim()
    .min(20, "Please write at least 20 characters — where and when you saw them")
    .max(2000),
  stayedThere: z.boolean(),
  roomType: z.string().trim().max(60).optional(),
});

export const disputeSchema = z.object({
  claimantName: z.string().trim().min(2).max(120),
  claimantRole: z.string().trim().min(2).max(60),
  contactEmail: z.string().trim().email("Enter a valid email"),
  treatmentDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal("")),
  message: z.string().trim().min(20, "Please write at least 20 characters").max(2000),
});

export const moderationSchema = z.object({
  id: z.string().min(1),
  decision: z.enum(["approved", "rejected"]),
  note: z.string().trim().max(500).optional(),
});
