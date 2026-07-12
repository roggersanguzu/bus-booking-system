import { Schema, model, models, type InferSchemaType } from "mongoose";

const stationSchema = new Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true, maxlength: 10 },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  city: { type: String, required: true, trim: true, index: true },
  address: { type: String, required: true, trim: true, maxlength: 250 },
  location: { type: { type: String, enum: ["Point"], default: "Point" }, coordinates: { type: [Number], required: true, validate: { validator: (value: number[]) => value.length === 2, message: "Coordinates must be [longitude, latitude]" } } },
  phone: { type: String, trim: true },
  openingTime: { type: String, default: "05:00" },
  closingTime: { type: String, default: "22:00" },
  facilities: [{ type: String, trim: true }],
  active: { type: Boolean, default: true, index: true },
}, { timestamps: true });
stationSchema.index({ location: "2dsphere" });
export type StationDocument = InferSchemaType<typeof stationSchema>;
export const Station = models.Station || model("Station", stationSchema);
