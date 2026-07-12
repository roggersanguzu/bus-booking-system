import { Schema, model, models, type InferSchemaType } from "mongoose";
const driverSchema = new Schema({
  employeeId: { type: String, required: true, unique: true, uppercase: true, index: true },
  firstName: { type: String, required: true, trim: true }, lastName: { type: String, required: true, trim: true },
  phone: { type: String, required: true, unique: true }, email: { type: String, lowercase: true, trim: true },
  licenseNumber: { type: String, required: true, unique: true, uppercase: true }, licenseClass: { type: String, required: true }, licenseExpiresAt: { type: Date, required: true, index: true },
  status: { type: String, enum: ["active", "suspended", "leave", "inactive"], default: "active", index: true },
  safetyScore: { type: Number, min: 0, max: 100, default: 100 }, totalTrips: { type: Number, min: 0, default: 0 },
  emergencyContact: { name: String, phone: String },
}, { timestamps: true });
export type DriverDocument = InferSchemaType<typeof driverSchema>;
export const Driver = models.Driver || model("Driver", driverSchema);
