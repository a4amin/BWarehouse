import { z } from "zod";
import { categories, conditions, stateCodes } from "./types";
export const uuid = z.string().uuid();
const email = z.string().trim().toLowerCase().email().max(254);
export const otpRequestSchema = z.union([
  z.object({ email, mode: z.literal("sign-in") }),
  z.object({
    email,
    mode: z.literal("register").default("register"),
    name: z.string().trim().min(2).max(80),
    role: z.enum(["buyer", "seller"]),
  }),
]);
export const otpVerifySchema = z.object({
  challengeId: uuid,
  code: z.string().regex(/^\d{6}$/),
});
export const listingSchema = z
  .object({
    title: z.string().trim().min(3).max(100),
    description: z.string().trim().min(20).max(5000),
    price_cents: z.literal(0).optional(),
    category: z.enum(categories),
    condition: z.enum(conditions),
    suburb: z.string().trim().min(2).max(80),
    postcode: z.string().regex(/^\d{4}$/),
    state: z.enum(stateCodes),
    images: z.array(uuid).min(1, "Add at least one photo").max(5),
  })
  .refine(
    (x) => new Set(x.images).size === x.images.length,
    "Photos must be unique",
  );
export const purchaseSchema = z.object({
  listing_id: uuid,
  buyer_note: z.string().trim().max(1000).default(""),
});
export const purchaseUpdateSchema = z.object({
  status: z.enum(["confirmed", "completed", "cancelled"]),
  collection_details: z.string().trim().max(1500).default(""),
});
export function canTransitionPurchase(
  role: string,
  current: string,
  next: string,
) {
  if (current === "completed" || current === "cancelled") return false;
  if (next === "cancelled")
    return ["buyer", "seller", "superadmin"].includes(role);
  if (!["seller", "superadmin"].includes(role)) return false;
  return (
    (current === "requested" && next === "confirmed") ||
    (current === "confirmed" && next === "completed")
  );
}
