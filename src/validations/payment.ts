import { z } from "zod";

export const initiatePaymentSchema = z.object({
  bookingReference: z.string().min(6).max(30),
  phone: z.string().trim().regex(/^\+?256\d{9}$/),
  method: z.literal("mtn_momo").default("mtn_momo"),
});

export const verifyPaymentSchema = z.object({
  paymentReference: z.string().min(6),
});
