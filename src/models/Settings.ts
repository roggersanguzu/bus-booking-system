import { Schema, model, models } from "mongoose";
const settingsSchema = new Schema({
  key: { type: String, default: "platform", unique: true },
  bookingHoldMinutes: { type: Number, default: 15, min: 5, max: 60 }, maxSeatsPerBooking: { type: Number, default: 6, min: 1, max: 10 },
  serviceFeeUGX: { type: Number, default: 0, min: 0 }, boardingLeadMinutes: { type: Number, default: 30, min: 10, max: 120 },
  paymentMethods: [{ type: String, enum: ["mtn_momo", "cash"] }],
  safetyEscalationThreshold: { type: Number, default: 3, min: 1 }, maintenanceMode: { type: Boolean, default: false },
}, { timestamps: true });
export const Settings = models.Settings || model("Settings", settingsSchema);
