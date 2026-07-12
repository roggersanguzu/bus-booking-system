import { z } from "zod";
export const busSchema = z.object({
  registrationNumber: z.string().trim().min(5).max(20), fleetNumber: z.string().trim().min(2).max(20),
  manufacturer: z.string().trim().min(2).max(50), model: z.string().trim().min(1).max(50), year: z.number().int().min(2000).max(new Date().getFullYear() + 1),
  busClass: z.enum(["Classic", "Premium"]), capacity: z.literal(60).default(60),
  amenities: z.array(z.enum(["wifi", "usb_power", "air_conditioning", "reclining_seats", "toilet", "entertainment", "luggage"])).default([]),
  status: z.enum(["active", "maintenance", "out_of_service"]).default("active"),
  lastServiceAt: z.coerce.date().optional(), nextServiceAt: z.coerce.date().optional(), insuranceExpiresAt: z.coerce.date().optional(), inspectionExpiresAt: z.coerce.date().optional(),
});
export const updateBusSchema = busSchema.partial();
