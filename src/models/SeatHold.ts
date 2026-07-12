import { Schema, model, models } from "mongoose";

const seatHoldSchema = new Schema({
  lockKey: { type: String, required: true, unique: true, index: true },
  scheduleId: { type: String, required: true, index: true },
  travelDate: { type: String, required: true, index: true },
  seat: { type: String, required: true },
  bookingReference: { type: String, required: true, index: true },
  booking: { type: Schema.Types.ObjectId, ref: "Booking" },
  expiresAt: { type: Date, required: true },
}, { timestamps: true });

seatHoldSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
seatHoldSchema.index({ scheduleId: 1, travelDate: 1, seat: 1 }, { unique: true });

export const SeatHold = models.SeatHold || model("SeatHold", seatHoldSchema);
