import { z } from "zod";
const objectId = z.string().regex(/^[a-f\d]{24}$/i);
export const scheduleSchema = z.object({
  externalId: z.string().trim().toLowerCase().min(3).max(80), route: objectId, bus: objectId, driver: objectId.optional(), coDriver: objectId.optional(),
  departureTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), direction: z.enum(["outbound", "return"]).default("outbound"), daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1),
  effectiveFrom: z.coerce.date(), effectiveTo: z.coerce.date().optional(), status: z.enum(["scheduled", "boarding", "departed", "arrived", "cancelled"]).default("scheduled"), fareOverrideUGX: z.number().int().nonnegative().optional(),
});
export const updateScheduleSchema = scheduleSchema.partial();
