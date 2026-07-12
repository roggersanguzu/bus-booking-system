import { Schema, model, models } from "mongoose";

const busLocationSchema = new Schema({
  busPlate: { type: String, required: true, uppercase: true, index: true },
  scheduleId: { type: String, required: true, index: true },
  coordinates: { type: { type: String, enum: ["Point"], default: "Point" }, coordinates: { type: [Number], required: true } },
  speedKph: { type: Number, min: 0, max: 180, default: 0 },
  heading: { type: Number, min: 0, max: 359, default: 0 },
  accuracyMeters: { type: Number, min: 0 },
  recordedAt: { type: Date, default: Date.now },
}, { timestamps: true });

busLocationSchema.index({ coordinates: "2dsphere" });
busLocationSchema.index({ busPlate: 1, recordedAt: -1 });
busLocationSchema.index({ recordedAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

export const BusLocation = models.BusLocation || model("BusLocation", busLocationSchema);
