import { Schema, model, models, type InferSchemaType } from "mongoose";
const scheduleSchema = new Schema({
  externalId: { type: String, required: true, unique: true, lowercase: true, index: true },
  route: { type: Schema.Types.ObjectId, ref: "Route", required: true, index: true },
  bus: { type: Schema.Types.ObjectId, ref: "Bus", required: true, index: true },
  driver: { type: Schema.Types.ObjectId, ref: "Driver", index: true }, coDriver: { type: Schema.Types.ObjectId, ref: "Driver" },
  departureTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  direction: { type: String, enum: ["outbound", "return"], default: "outbound" },
  daysOfWeek: [{ type: Number, min: 0, max: 6 }],
  effectiveFrom: { type: Date, required: true }, effectiveTo: Date,
  status: { type: String, enum: ["scheduled", "boarding", "departed", "arrived", "cancelled"], default: "scheduled", index: true },
  fareOverrideUGX: { type: Number, min: 0 },
}, { timestamps: true });
scheduleSchema.index({ route: 1, departureTime: 1, direction: 1 });
scheduleSchema.index({ bus: 1, departureTime: 1, status: 1 });
export type ScheduleDocument = InferSchemaType<typeof scheduleSchema>;
export const Schedule = models.Schedule || model("Schedule", scheduleSchema);
