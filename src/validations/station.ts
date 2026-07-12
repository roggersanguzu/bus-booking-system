import { z } from "zod";
export const stationSchema = z.object({
  code: z.string().trim().min(2).max(10), name: z.string().trim().min(2).max(100), city: z.string().trim().min(2).max(80), address: z.string().trim().min(3).max(250),
  longitude: z.number().min(-180).max(180), latitude: z.number().min(-90).max(90), phone: z.string().trim().optional(), openingTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).default("05:00"), closingTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).default("22:00"), facilities: z.array(z.string().max(50)).default([]), active: z.boolean().default(true),
});
export const updateStationSchema = stationSchema.partial();
