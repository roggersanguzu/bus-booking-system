import { randomBytes } from "crypto";
import { connectDatabase } from "@/lib/mongodb";
import { SERVICE_FEE } from "@/lib/booking/catalog";
import {findAvailableTrip} from "@/services/public-catalog.service";
import { Booking } from "@/models/Booking";
import { SeatHold } from "@/models/SeatHold";
import { canUseDevelopmentStore, createDevBooking, findDevBooking, unavailableDevSeats, warnDevelopmentStore } from "@/lib/dev-store";
import type { PublicBooking } from "@/types/booking";
import type { z } from "zod";
import type { createBookingSchema } from "@/validations/booking";
import { findActiveTrackingForTrip } from "@/services/tracking-code.service";

type CreateInput = z.infer<typeof createBookingSchema>;
export type StoredBooking = Omit<PublicBooking,"id"|"expiresAt"|"ticketId">&{_id:unknown;expiresAt:string|Date;ticketId?:unknown};

function reference(prefix: string) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export function serializeBooking(document: StoredBooking): PublicBooking {
  return {
    id: String(document._id),
    reference: document.reference,
    status: document.status,
    paymentStatus: document.paymentStatus,
    trip: document.trip,
    seats: document.seats,
    passengers: document.passengers,
    subtotal: document.subtotal,
    serviceFee: document.serviceFee,
    total: document.total,
    expiresAt: new Date(document.expiresAt).toISOString(),
    ticketId: document.ticketId ? String(document.ticketId) : undefined,
  };
}

export async function attachLiveTrackingCode(booking: PublicBooking): Promise<PublicBooking> {
  try {
    const live = await findActiveTrackingForTrip(
      booking.trip.scheduleId,
      booking.trip.busPlate,
      booking.trip.travelDate,
    );
    return live ? { ...booking, trackingCode: live.trackingCode } : booking;
  } catch {
    return booking;
  }
}

export async function createBooking(input: CreateInput): Promise<PublicBooking> {
  const trip = await findAvailableTrip(input.scheduleId, input.travelDate);
  if (!trip) throw new Error("SCHEDULE_NOT_FOUND");
  if (new Date(`${input.travelDate}T${trip.departureTime}:00+03:00`).getTime() <= Date.now()) {
    throw new Error("DEPARTURE_PASSED");
  }

  const duplicateSeats = input.seats.length !== new Set(input.seats).size;
  if (duplicateSeats) throw new Error("DUPLICATE_SEATS");

  const seatPattern = /^[A-D](?:[1-9]|1\d|20)$/;
  if (input.seats.some((seat) => !seatPattern.test(seat))) throw new Error("INVALID_SEAT");

  try { await connectDatabase(); }
  catch (error) {
    if (!canUseDevelopmentStore()) throw error;
    warnDevelopmentStore(error);
    return createDevBooking({ trip, seats: input.seats, passengers: input.passengers, serviceFee: SERVICE_FEE });
  }

  const conflicting = await Booking.findOne({
    "trip.scheduleId": input.scheduleId,
    "trip.travelDate": input.travelDate,
    seats: { $in: input.seats },
    $or: [
      { status: "confirmed" },
      { status: "pending_payment", expiresAt: { $gt: new Date() } },
    ],
  }).select("seats").lean();
  if (conflicting) throw new Error("SEAT_UNAVAILABLE");

  const subtotal = trip.fare * input.seats.length;
  const bookingReference = reference("NSC");
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
  const lockKeys = input.seats.map(seat => `${input.scheduleId}|${input.travelDate}|${seat}`);
  await SeatHold.deleteMany({ lockKey: { $in: lockKeys }, expiresAt: { $lte: new Date() } });
  try {
    await SeatHold.insertMany(input.seats.map((seat, index) => ({ lockKey: lockKeys[index], scheduleId: input.scheduleId, travelDate: input.travelDate, seat, bookingReference, expiresAt })), { ordered: true });
  } catch {
    await SeatHold.deleteMany({ bookingReference });
    throw new Error("SEAT_UNAVAILABLE");
  }
  try {
    const created = await Booking.create({ reference: bookingReference, trip, seats: input.seats, passengers: input.passengers, subtotal, serviceFee: SERVICE_FEE, total: subtotal + SERVICE_FEE, expiresAt });
    await SeatHold.updateMany({ bookingReference }, { booking: created._id });
    return attachLiveTrackingCode(serializeBooking(created.toObject() as unknown as StoredBooking));
  } catch (error) {
    await SeatHold.deleteMany({ bookingReference });
    throw error;
  }
}

export async function getBooking(identifier: string): Promise<PublicBooking | null> {
  try { await connectDatabase(); }
  catch (error) { if (!canUseDevelopmentStore()) throw error; warnDevelopmentStore(error); return findDevBooking(identifier); }
  const query = /^[a-f\d]{24}$/i.test(identifier) ? { _id: identifier } : { reference: identifier.toUpperCase() };
  const found = await Booking.findOne(query).lean();
  return found ? attachLiveTrackingCode(serializeBooking(found as unknown as StoredBooking)) : null;
}

export async function getUnavailableSeats(scheduleId: string, travelDate: string): Promise<string[]> {
  try { await connectDatabase(); }
  catch (error) { if (!canUseDevelopmentStore()) throw error; warnDevelopmentStore(error); return unavailableDevSeats(scheduleId, travelDate); }
  await SeatHold.deleteMany({ scheduleId, travelDate, expiresAt: { $lte: new Date() } });
  const holds = await SeatHold.find({ scheduleId, travelDate, expiresAt: { $gt: new Date() } }).select("seat -_id").lean();
  const records = await Booking.find({
    "trip.scheduleId": scheduleId,
    "trip.travelDate": travelDate,
    $or: [
      { status: "confirmed" },
      { status: "pending_payment", expiresAt: { $gt: new Date() } },
    ],
  }).select("seats -_id").lean();
  return [...new Set([...holds.map(hold => hold.seat as string), ...records.flatMap((record) => record.seats as string[])])];
}
