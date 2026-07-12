import { Schema, model, models, type InferSchemaType } from "mongoose";

const busSchema = new Schema({
  registrationNumber: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
  fleetNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
  manufacturer: { type: String, required: true, trim: true },
  model: { type: String, required: true, trim: true },
  year: { type: Number, required: true, min: 2000, max: new Date().getFullYear() + 1 },
  busClass: { type: String, enum: ["Classic", "Premium"], required: true, index: true },
  capacity: { type: Number, enum: [60], default: 60, required: true },
  seatLayout: { type: String, enum: ["2+2", "2+1"], required: true },
  amenities: [{ type: String, enum: ["wifi", "usb_power", "air_conditioning", "reclining_seats", "toilet", "entertainment", "luggage"] }],
  status: { type: String, enum: ["active", "maintenance", "out_of_service"], default: "active", index: true },
  lastServiceAt: Date,
  nextServiceAt: { type: Date, index: true },
  insuranceExpiresAt: Date,
  inspectionExpiresAt: Date,
}, { timestamps: true });
busSchema.pre("validate", function () { this.capacity = 60; this.seatLayout = this.busClass === "Premium" ? "2+1" : "2+2"; });
export type BusDocument = InferSchemaType<typeof busSchema>;
export const Bus = models.Bus || model("Bus", busSchema);
