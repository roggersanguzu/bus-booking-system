import { z } from "zod";
import { safetyCategories } from "@/types/safety";
export const safetyReportSchema = z.object({
  category: z.enum(safetyCategories),
  severity: z.enum(["low", "medium", "high", "critical"]),
  description: z.string().trim().min(20).max(2000),
  bookingReference: z.string().trim().max(40).optional().default(""),
  phone: z.string().trim().max(30).optional().default(""),
  anonymous: z.boolean().default(false),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  accuracy: z.number().nonnegative().optional(),
});
export type SafetyReportInput = z.infer<typeof safetyReportSchema>;
