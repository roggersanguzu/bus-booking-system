import { z } from "zod";

export const trackingSessionSchema = z.object({
  scheduleId: z.string().trim().min(3).max(80),
  deviceLabel: z.string().trim().max(180).optional(),
  claimUnassigned: z.boolean().default(false),
});

export const driverLocationSchema = z.object({
  trackingSessionId: z.string().regex(/^[a-f\d]{24}$/i),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracyMeters: z.number().min(0).max(10_000),
  speedKph: z.number().min(0).max(180).default(0),
  heading: z.number().min(0).max(359).default(0),
  recordedAt: z.coerce.date().optional(),
});
