import { Schema, model, models, type InferSchemaType } from "mongoose";

const driverTrackingSessionSchema = new Schema({
  driver: { type: Schema.Types.ObjectId, ref: "Driver", required: true, index: true },
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  schedule: { type: Schema.Types.ObjectId, ref: "Schedule", required: true, index: true },
  scheduleExternalId: { type: String, required: true, lowercase: true, index: true },
  travelDate: { type: String, index: true },
  bus: { type: Schema.Types.ObjectId, ref: "Bus", required: true, index: true },
  busPlate: { type: String, required: true, uppercase: true, index: true },
  trackingCode: { type: String, uppercase: true, trim: true, unique: true, sparse: true, index: true },
  assignmentRole: { type: String, enum: ["primary", "co_driver"], required: true },
  status: { type: String, enum: ["active", "stopped", "revoked"], default: "active", index: true },
  deviceLabel: { type: String, trim: true, maxlength: 180 },
  startedAt: { type: Date, default: Date.now },
  lastPingAt: Date,
  stoppedAt: Date,
  lastAccuracyMeters: Number,
}, { timestamps: true });

driverTrackingSessionSchema.index({ driver: 1, status: 1, startedAt: -1 });
driverTrackingSessionSchema.index({ scheduleExternalId: 1, status: 1, lastPingAt: -1 });

export type DriverTrackingSessionDocument = InferSchemaType<typeof driverTrackingSessionSchema>;
if (models.DriverTrackingSession && !models.DriverTrackingSession.schema.path("trackingCode")) {
  models.DriverTrackingSession.schema.add({ trackingCode: { type: String, uppercase: true, trim: true, unique: true, sparse: true, index: true } });
}
if (models.DriverTrackingSession && !models.DriverTrackingSession.schema.path("travelDate")) {
  models.DriverTrackingSession.schema.add({ travelDate: { type: String, index: true } });
}
export const DriverTrackingSession = models.DriverTrackingSession || model("DriverTrackingSession", driverTrackingSessionSchema);
