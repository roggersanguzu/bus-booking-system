import { z } from "zod";
const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ID");
const stop = z.object({ station: objectId.optional(), name: z.string().min(2).max(100), offsetMinutes: z.number().int().min(0), kind: z.enum(["origin", "waypoint", "risk", "destination"]), riskNote: z.string().max(500).optional() });
const routeObjectSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), name: z.string().trim().min(3).max(120), origin: objectId, destination: objectId,
  distanceKm: z.number().positive(), durationMinutes: z.number().int().min(30), classicFareUGX: z.number().int().nonnegative(), premiumFareUGX: z.number().int().nonnegative(),
  crossBorder: z.boolean().default(false), stops: z.array(stop).min(2), safetyNotes: z.array(z.string().max(500)).default([]), active: z.boolean().default(true),
});
export const routeSchema = routeObjectSchema.refine(value => value.origin !== value.destination, { message: "Origin and destination must differ", path: ["destination"] });
export const updateRouteSchema = routeObjectSchema.partial().refine(value => !value.origin || !value.destination || value.origin !== value.destination, { message: "Origin and destination must differ", path: ["destination"] });
