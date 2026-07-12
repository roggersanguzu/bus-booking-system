import { Schema, model, models, type InferSchemaType } from "mongoose";

const stopSchema = new Schema({ station: { type: Schema.Types.ObjectId, ref: "Station" }, name: { type: String, required: true }, offsetMinutes: { type: Number, required: true, min: 0 }, kind: { type: String, enum: ["origin", "waypoint", "risk", "destination"], required: true }, riskNote: String }, { _id: false });
const routeSchema = new Schema({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  name: { type: String, required: true, trim: true },
  origin: { type: Schema.Types.ObjectId, ref: "Station", required: true, index: true },
  destination: { type: Schema.Types.ObjectId, ref: "Station", required: true, index: true },
  distanceKm: { type: Number, required: true, min: 1 },
  durationMinutes: { type: Number, required: true, min: 30 },
  classicFareUGX: { type: Number, required: true, min: 0 },
  premiumFareUGX: { type: Number, required: true, min: 0 },
  crossBorder: { type: Boolean, default: false },
  stops: { type: [stopSchema], default: [] },
  safetyNotes: [{ type: String, maxlength: 500 }],
  active: { type: Boolean, default: true, index: true },
}, { timestamps: true });
routeSchema.index({ origin: 1, destination: 1, active: 1 });
export type RouteDocument = InferSchemaType<typeof routeSchema>;
export const Route = models.Route || model("Route", routeSchema);
