import { Schema, model, models, type InferSchemaType } from "mongoose";
const safetyReportSchema = new Schema({
  reference: { type: String, required: true, unique: true, index: true },
  category: { type: String, required: true, index: true },
  severity: { type: String, enum: ["low", "medium", "high", "critical"], required: true, index: true },
  description: { type: String, required: true },
  bookingReference: { type: String, index: true },
  reporterPhone: { type: String, select: false },
  anonymous: { type: Boolean, default: false },
  location: { type: { type: String, enum: ["Point"], default: "Point" }, coordinates: { type: [Number], default: undefined }, accuracy: Number },
  status: { type: String, enum: ["new", "acknowledged", "under-review", "escalated", "resolved", "dismissed"], default: "new", index: true },
  severityScore: { type: Number, required: true },
  assignedTo: { type: Schema.Types.ObjectId, ref: "User", index: true },
  actionNotes: { type: String, default: "" },
  resolvedAt: Date,
  statusHistory: [{
    status: { type: String, enum: ["new", "acknowledged", "under-review", "escalated", "resolved", "dismissed"], required: true },
    note: { type: String, default: "" },
    changedBy: { type: Schema.Types.ObjectId, ref: "User" },
    changedAt: { type: Date, default: Date.now },
  }],
  userAgent: { type: String, select: false },
}, { timestamps: true });
safetyReportSchema.index({ location: "2dsphere" });
export type SafetyReportDocument = InferSchemaType<typeof safetyReportSchema>;
export default models.SafetyReport || model("SafetyReport", safetyReportSchema);
