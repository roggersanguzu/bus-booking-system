/* Mongoose documents are dynamic at the provider persistence boundary. */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { randomBytes } from "crypto";
import { connectDatabase } from "@/lib/mongodb";
import { Booking } from "@/models/Booking";
import { Payment } from "@/models/Payment";
import { Ticket } from "@/models/Ticket";
import { SeatHold } from "@/models/SeatHold";
import { getMomoPaymentStatus, requestMomoPayment } from "@/services/momo.service";
import type { PublicPayment } from "@/types/payment";
import { canUseDevelopmentStore, completeDevPayment, createDevPayment, findDevBooking, warnDevelopmentStore } from "@/lib/dev-store";

function ref(prefix: string) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

function serialize(payment: Record<string, any>): PublicPayment {
  return { id: String(payment._id), reference: payment.reference, providerReference: payment.providerReference, status: payment.status, method: payment.method, amount: payment.amount, phone: payment.phone };
}

export async function initiatePayment(bookingReference: string, phone: string): Promise<PublicPayment> {
  try { await connectDatabase(); }
  catch (error) {
    if (!canUseDevelopmentStore()) throw error;
    warnDevelopmentStore(error);
    const booking = findDevBooking(bookingReference);
    if (!booking) throw new Error("BOOKING_NOT_FOUND");
    if (booking.status === "confirmed") throw new Error("BOOKING_ALREADY_PAID");
    if (new Date(booking.expiresAt).getTime() <= Date.now()) throw new Error("BOOKING_EXPIRED");
    return createDevPayment(booking, phone);
  }
  const booking = await Booking.findOne({ reference: bookingReference.toUpperCase() });
  if (!booking) throw new Error("BOOKING_NOT_FOUND");
  if (booking.status === "confirmed") {
    const previous = await Payment.findOne({ booking: booking._id, status: "successful" }).lean();
    if (previous) return serialize(previous as Record<string, any>);
  }
  if (booking.expiresAt.getTime() <= Date.now()) {
    booking.status = "expired";
    await booking.save();
    throw new Error("BOOKING_EXPIRED");
  }

  const request = await requestMomoPayment({ amount: booking.total, phone, reference: booking.reference, description: `${booking.trip.from} to ${booking.trip.to}` });
  const payment = await Payment.create({
    booking: booking._id,
    reference: ref("PAY"),
    providerReference: request.providerReference,
    amount: booking.total,
    currency: "UGX",
    providerCurrency: request.providerCurrency || "UGX",
    providerAmount: booking.total,
    phone,
    providerStatus: request.status,
    rawResponse: { simulated: request.simulated, providerCurrency: request.providerCurrency || "UGX" },
  });
  booking.paymentStatus = "pending";
  await booking.save();
  return serialize(payment.toObject());
}

export async function verifyPayment(paymentReference: string): Promise<{ payment: PublicPayment; bookingReference: string; ticketId?: string }> {
  try { await connectDatabase(); }
  catch (error) { if (!canUseDevelopmentStore()) throw error; warnDevelopmentStore(error); return completeDevPayment(paymentReference); }
  const payment = await Payment.findOne({ reference: paymentReference }).populate("booking");
  if (!payment) throw new Error("PAYMENT_NOT_FOUND");
  const booking: any = payment.booking;
  if (payment.status !== "successful") {
    const provider = await getMomoPaymentStatus(payment.providerReference);
    payment.providerStatus = provider.status;
    payment.rawResponse = provider;
    if (provider.status === "SUCCESSFUL") {
      payment.status = "successful";
      booking.status = "confirmed";
      booking.paymentStatus = "paid";
      const ticket = await Ticket.findOneAndUpdate(
        { booking: booking._id },
        { $setOnInsert: { ticketNumber: ref("TKT"), verificationCode: randomBytes(12).toString("hex") } },
        { upsert: true, new: true },
      );
      booking.ticketId = ticket._id;
      const travelEnd = new Date(`${booking.trip.travelDate}T${booking.trip.departureTime}:00+03:00`);
      travelEnd.setDate(travelEnd.getDate() + 1);
      await SeatHold.updateMany({ booking: booking._id }, { expiresAt: travelEnd });
    } else if (["FAILED", "REJECTED", "EXPIRED"].includes(provider.status)) {
      payment.status = "failed";
      payment.failureReason = ("reason" in provider && provider.reason) || provider.status;
      booking.paymentStatus = "failed";
    }
    await Promise.all([payment.save(), booking.save()]);
  }
  return { payment: serialize(payment.toObject()), bookingReference: booking.reference, ticketId: booking.ticketId ? String(booking.ticketId) : undefined };
}
