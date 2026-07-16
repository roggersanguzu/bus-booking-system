"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  Download,
  Home,
  MapPin,
  Printer,
  ShieldAlert,
} from "lucide-react";
import type { PublicBooking } from "@/types/booking";
import { BookingSteps } from "./BookingSteps";
import { useBookingStore } from "@/store/bookingStore";

export function SuccessClient({ reference }: { reference: string }) {
  const [booking, setBooking] = useState<PublicBooking | null>(null);
  const [qr, setQr] = useState("");
  const reset = useBookingStore((state) => state.reset);
  useEffect(() => {
    fetch(`/api/bookings/${encodeURIComponent(reference)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.booking) setBooking(data.booking);
      });
  }, [reference]);
  useEffect(() => {
    if (booking?.ticketId)
      fetch(`/api/qr/generate?ticketId=${booking.ticketId}`)
        .then((r) => r.json())
        .then((data) => data.qrCode && setQr(data.qrCode));
  }, [booking?.ticketId]);
  if (!booking)
    return (
      <div className="booking-loading">Preparing your digital ticket…</div>
    );
  return (
    <>
      <BookingSteps current={4} />
      <section className="success-card">
        <div className="success-head">
          <span>
            <CheckCircle2 />
          </span>
          <p>PAYMENT CONFIRMED</p>
          <h1>You’re booked!</h1>
          <small>Your booking reference</small>
          <strong className="booking-reference">{booking.reference}</strong>
        </div>
        <div className="ticket-preview">
          <div className="ticket-main">
            <div className="ticket-brand">
              <span>BUS BOOKING</span>
              <small>DIGITAL E-TICKET</small>
            </div>
            <div className="ticket-journey">
              <div>
                <small>FROM</small>
                <strong>{booking.trip.from}</strong>
                <span>{booking.trip.fromTerminal}</span>
              </div>
              <i />
              <div>
                <small>TO</small>
                <strong>{booking.trip.to}</strong>
                <span>{booking.trip.toTerminal}</span>
              </div>
            </div>
            <div className="ticket-facts">
              <div>
                <small>DATE</small>
                <strong>
                  {new Date(
                    `${booking.trip.travelDate}T12:00:00`,
                  ).toLocaleDateString("en-UG", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </strong>
              </div>
              <div>
                <small>DEPARTURE</small>
                <strong>{booking.trip.departureTime}</strong>
              </div>
              <div>
                <small>SEATS</small>
                <strong>{booking.seats.join(", ")}</strong>
              </div>
              <div>
                <small>COACH</small>
                <strong>{booking.trip.busPlate}</strong>
              </div>
            </div>
          </div>
          <div className="ticket-qr">
            {qr ? (
              <Image
                src={qr}
                alt="Ticket verification QR code"
                width={145}
                height={145}
                unoptimized
              />
            ) : (
              <span>Generating QR…</span>
            )}
            <small>SCAN TO VERIFY</small>
          </div>
        </div>
        {booking.trackingCode && <div className="booking-live-code"><MapPin/><span><small>LIVE COACH TRACKING CODE</small><strong>{booking.trackingCode}</strong><em>This code is attached to coach {booking.trip.busPlate}</em></span><Link href={`/tracking/${encodeURIComponent(booking.trackingCode)}`}>Track live</Link></div>}
        <div className="success-actions">
          <button className="button secondary" onClick={() => window.print()}>
            <Printer size={16} /> Print ticket
          </button>
          {qr && (
            <a
              className="button secondary"
              href={qr}
              download={`${booking.reference}-qr.png`}
            >
              <Download size={16} /> Save QR
            </a>
          )}
          {booking.ticketId && (
            <Link
              className="button secondary"
              href={`/ticket/${booking.ticketId}`}
            >
              Open full ticket
            </Link>
          )}
          <Link
            className="button primary"
            href={booking.trackingCode ? `/tracking/${encodeURIComponent(booking.trackingCode)}` : `/tracking/${booking.trip.busPlate}?booking=${booking.reference}`}
          >
            <MapPin size={16} /> Track coach
          </Link>
        </div>
        <div className="travel-notes">
          <p>
            <strong>Arrive 30 minutes early.</strong> Boarding closes 10 minutes
            before departure.
          </p>
          <p>
            <ShieldAlert size={17} />
            <span>
              See something unsafe? Your ticket is linked to our confidential{" "}
              <Link href={`/safety/report?booking=${booking.reference}`}>
                safety reporting channel
              </Link>
              .
            </span>
          </p>
        </div>
        <Link href="/" className="home-link" onClick={reset}>
          <Home size={15} /> Return home
        </Link>
      </section>
    </>
  );
}
