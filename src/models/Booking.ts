import { Schema, model, models, type InferSchemaType } from "mongoose";

const passengerSchema = new Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    idType: { type: String, enum: ["national_id", "passport", "other"], required: true },
    idNumber: { type: String, required: true, trim: true },
    emergencyName: { type: String, required: true, trim: true },
    emergencyPhone: { type: String, required: true, trim: true },
    specialRequests: { type: String, trim: true, maxlength: 500 },
  },
  { _id: false },
);

const tripSchema = new Schema(
  {
    scheduleId: { type: String, required: true, index: true },
    routeSlug: { type: String, required: true },
    from: { type: String, required: true },
    to: { type: String, required: true },
    fromTerminal: { type: String, required: true },
    toTerminal: { type: String, required: true },
    departureTime: { type: String, required: true },
    busClass: { type: String, enum: ["Classic", "Premium"], required: true },
    busPlate: { type: String, required: true },
    totalSeats: { type: Number, required: true },
    fare: { type: Number, required: true },
    travelDate: { type: String, required: true, index: true },
  },
  { _id: false },
);

const bookingSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    status: {
      type: String,
      enum: ["pending_payment", "confirmed", "cancelled", "expired"],
      default: "pending_payment",
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "pending", "paid", "failed"],
      default: "unpaid",
    },
    trip: { type: tripSchema, required: true },
    seats: { type: [String], required: true },
    passengers: { type: [passengerSchema], required: true },
    subtotal: { type: Number, required: true },
    serviceFee: { type: Number, required: true },
    total: { type: Number, required: true },
    expiresAt: { type: Date, required: true, index: true },
    ticketId: { type: Schema.Types.ObjectId, ref: "Ticket" },
  },
  { timestamps: true },
);

bookingSchema.index({ "trip.scheduleId": 1, "trip.travelDate": 1, seats: 1 });

export type BookingDocument = InferSchemaType<typeof bookingSchema>;
export const Booking = models.Booking || model("Booking", bookingSchema);
