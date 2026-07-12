import { randomBytes, randomUUID } from "crypto";
import type { PassengerDetails, PublicBooking, PublicTicket } from "@/types/booking";
import type { PublicPayment } from "@/types/payment";
import type { BookingTrip } from "@/types/booking";

type DevPayment = PublicPayment & { bookingReference: string };
type Store = { bookings: Map<string, PublicBooking>; payments: Map<string, DevPayment>; tickets: Map<string, PublicTicket>; warned: boolean };
const globalStore = globalThis as typeof globalThis & { nileStarDevStore?: Store };
const store = globalStore.nileStarDevStore ?? { bookings: new Map(), payments: new Map(), tickets: new Map(), warned: false };
globalStore.nileStarDevStore = store;

const objectId = () => randomBytes(12).toString("hex");
const reference = (prefix: string) => `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}`;

export function canUseDevelopmentStore() { return process.env.NODE_ENV !== "production" && process.env.ALLOW_IN_MEMORY_DB_FALLBACK !== "false"; }
export function warnDevelopmentStore(error: unknown) {
  if (!store.warned) { console.warn("MongoDB is unavailable; using the development-only in-memory store. Data resets when the dev server restarts.", error instanceof Error ? error.message : error); store.warned = true; }
}

export function createDevBooking(input: { trip: BookingTrip; seats: string[]; passengers: PassengerDetails[]; serviceFee: number }): PublicBooking {
  const now = Date.now();
  for (const [key, booking] of store.bookings) if (booking.status === "pending_payment" && new Date(booking.expiresAt).getTime() <= now) store.bookings.set(key, { ...booking, status: "expired" });
  const conflict = [...store.bookings.values()].some(booking => booking.trip.scheduleId === input.trip.scheduleId && booking.trip.travelDate === input.trip.travelDate && (booking.status === "confirmed" || (booking.status === "pending_payment" && new Date(booking.expiresAt).getTime() > now)) && booking.seats.some((seat: string) => input.seats.includes(seat)));
  if (conflict) throw new Error("SEAT_UNAVAILABLE");
  const subtotal = input.trip.fare * input.seats.length;
  const booking: PublicBooking = { id: objectId(), reference: reference("NSC"), status: "pending_payment", paymentStatus: "unpaid", trip: input.trip, seats: input.seats, passengers: input.passengers, subtotal, serviceFee: input.serviceFee, total: subtotal + input.serviceFee, expiresAt: new Date(now + 15 * 60_000).toISOString() };
  store.bookings.set(booking.reference, booking); return booking;
}
export function findDevBooking(identifier: string) { return [...store.bookings.values()].find(item => item.reference === identifier.toUpperCase() || item.id === identifier) || null; }
export function unavailableDevSeats(scheduleId: string, travelDate: string) { const now=Date.now();return [...new Set([...store.bookings.values()].filter(b=>b.trip.scheduleId===scheduleId&&b.trip.travelDate===travelDate&&(b.status==="confirmed"||(b.status==="pending_payment"&&new Date(b.expiresAt).getTime()>now))).flatMap(b=>b.seats))]; }
export function updateDevBooking(booking: PublicBooking) { store.bookings.set(booking.reference, booking); return booking; }

export function createDevPayment(booking: PublicBooking, phone: string): PublicPayment {
  const payment: DevPayment = { id: objectId(), reference: reference("PAY"), providerReference: randomUUID(), status: "pending", method: "mtn_momo", amount: booking.total, phone, bookingReference: booking.reference };
  store.payments.set(payment.reference, payment); updateDevBooking({ ...booking, paymentStatus: "pending" }); return payment;
}
export function completeDevPayment(paymentReference: string) {
  const payment = store.payments.get(paymentReference); if (!payment) throw new Error("PAYMENT_NOT_FOUND");
  const booking = findDevBooking(payment.bookingReference); if (!booking) throw new Error("BOOKING_NOT_FOUND");
  const successful: DevPayment = { ...payment, status: "successful" }; store.payments.set(payment.reference, successful);
  let ticket = [...store.tickets.values()].find(item => item.booking.reference === booking.reference);
  if (!ticket) { const confirmed={...booking,status:"confirmed" as const,paymentStatus:"paid" as const}; ticket={id:objectId(),ticketNumber:reference("TKT"),verificationCode:randomBytes(12).toString("hex"),status:"valid",issuedAt:new Date().toISOString(),booking:confirmed};store.tickets.set(ticket.id,ticket);updateDevBooking({...confirmed,ticketId:ticket.id}); }
  return { payment: successful as PublicPayment, bookingReference: booking.reference, ticketId: ticket.id };
}
export function findDevTicket(identifier: string) { return [...store.tickets.values()].find(item => item.id === identifier || item.ticketNumber === identifier.toUpperCase() || item.verificationCode === identifier) || null; }
