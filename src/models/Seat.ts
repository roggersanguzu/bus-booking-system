import { Schema, model, models, type InferSchemaType } from "mongoose";
const seatSchema = new Schema({
  bus: { type: Schema.Types.ObjectId, ref: "Bus", required: true, index: true },
  seatNumber: { type: String, required: true, uppercase: true }, row: { type: Number, required: true, min: 1, max: 20 }, column: { type: String, enum: ["A", "B", "C", "D"], required: true },
  type: { type: String, enum: ["standard", "premium", "accessible", "crew"], default: "standard" },
  position: { type: String, enum: ["window", "aisle"], required: true }, active: { type: Boolean, default: true },
}, { timestamps: true });
seatSchema.index({ bus: 1, seatNumber: 1 }, { unique: true });
export type SeatDocument = InferSchemaType<typeof seatSchema>;
export const Seat = models.Seat || model("Seat", seatSchema);
