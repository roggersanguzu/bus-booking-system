import { Schema, model, models, type InferSchemaType } from "mongoose";

const ticketSchema = new Schema(
  {
    booking: { type: Schema.Types.ObjectId, ref: "Booking", required: true, unique: true },
    ticketNumber: { type: String, required: true, unique: true, index: true },
    verificationCode: { type: String, required: true, unique: true, index: true },
    status: { type: String, enum: ["valid", "used", "cancelled"], default: "valid" },
    issuedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export type TicketDocument = InferSchemaType<typeof ticketSchema>;
export const Ticket = models.Ticket || model("Ticket", ticketSchema);
