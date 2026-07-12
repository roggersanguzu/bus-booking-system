/* Populated Mongoose documents are normalized immediately into public types. */
/* eslint-disable @typescript-eslint/no-explicit-any */
import QRCode from "qrcode";
import { connectDatabase } from "@/lib/mongodb";
import { Ticket } from "@/models/Ticket";
import { serializeBooking } from "@/services/booking.service";
import type { PublicTicket } from "@/types/booking";
import { canUseDevelopmentStore, findDevTicket, warnDevelopmentStore } from "@/lib/dev-store";

function serializeTicket(ticket: Record<string, any>): PublicTicket {
  return {
    id: String(ticket._id),
    ticketNumber: ticket.ticketNumber,
    verificationCode: ticket.verificationCode,
    status: ticket.status,
    issuedAt: new Date(ticket.issuedAt).toISOString(),
    booking: serializeBooking(ticket.booking),
  };
}

export async function getTicket(identifier: string): Promise<PublicTicket | null> {
  try { await connectDatabase(); }
  catch (error) { if (!canUseDevelopmentStore()) throw error; warnDevelopmentStore(error); return findDevTicket(identifier); }
  const query = /^[a-f\d]{24}$/i.test(identifier)
    ? { _id: identifier }
    : { $or: [{ ticketNumber: identifier.toUpperCase() }, { verificationCode: identifier }] };
  const ticket = await Ticket.findOne(query).populate("booking").lean();
  return ticket ? serializeTicket(ticket as Record<string, any>) : null;
}

export async function verifyTicket(code: string): Promise<PublicTicket | null> {
  return getTicket(code.trim());
}

export function ticketVerificationUrl(ticket: Pick<PublicTicket, "verificationCode">) {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return `${base}/verify-ticket?code=${encodeURIComponent(ticket.verificationCode)}`;
}

export async function generateTicketQr(ticket: Pick<PublicTicket, "verificationCode">) {
  return QRCode.toDataURL(ticketVerificationUrl(ticket), {
    width: 420,
    margin: 2,
    errorCorrectionLevel: "H",
    color: { dark: "#0B4F6C", light: "#FFFFFF" },
  });
}
