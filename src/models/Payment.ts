import { Schema, model, models, type InferSchemaType } from "mongoose";

const paymentSchema = new Schema(
  {
    booking: { type: Schema.Types.ObjectId, ref: "Booking", required: true, index: true },
    reference: { type: String, required: true, unique: true, index: true },
    providerReference: { type: String, required: true, unique: true, index: true },
    method: { type: String, enum: ["mtn_momo", "cash"], default: "mtn_momo" },
    status: { type: String, enum: ["pending", "successful", "failed"], default: "pending" },
    amount: { type: Number, required: true },
    currency: { type: String, required: true, default: "UGX" },
    providerCurrency: { type: String, required: true, default: "UGX" },
    providerAmount: { type: Number },
    phone: { type: String, required: true },
    providerStatus: { type: String },
    failureReason: { type: String },
    rawResponse: { type: Schema.Types.Mixed },
  },
  { timestamps: true },
);

export type PaymentDocument = InferSchemaType<typeof paymentSchema>;
export const Payment = models.Payment || model("Payment", paymentSchema);
