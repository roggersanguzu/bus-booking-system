import { z } from "zod";

const ugPhone = /^\+?256\d{9}$/;

export const passengerSchema = z.object({
  firstName: z.string().trim().min(2).max(50),
  lastName: z.string().trim().min(2).max(50),
  phone: z.string().trim().regex(ugPhone, "Use a Ugandan number such as +256772123456"),
  email: z.string().trim().email(),
  idType: z.enum(["national_id", "passport", "other"]),
  idNumber: z.string().trim().min(4).max(40),
  emergencyName: z.string().trim().min(2).max(100),
  emergencyPhone: z.string().trim().regex(ugPhone, "Use a Ugandan number such as +256772123456"),
  specialRequests: z.string().trim().max(500).optional(),
});

export const createBookingSchema = z.object({
  scheduleId: z.string().min(1),
  travelDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  seats: z.array(z.string().regex(/^[A-D](?:[1-9]|1\d|20)$/)).min(1).max(6),
  passengers: z.array(passengerSchema).min(1).max(6),
}).refine((value) => value.seats.length === value.passengers.length, {
  message: "Each selected seat requires one passenger",
  path: ["passengers"],
});
