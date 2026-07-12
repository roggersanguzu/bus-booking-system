"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BadgeCheck, LoaderCircle, ShieldCheck } from "lucide-react";
import { BookingSteps } from "@/components/booking/BookingSteps";
import { BookingSummary } from "@/components/booking/BookingSummary";
import { useBookingStore } from "@/store/bookingStore";

export default function ConfirmationPage() {
  const router = useRouter();
  const { hydrated, trip, seats, passengers, booking, setBooking } = useBookingStore();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { if (hydrated && (!trip || !seats.length || passengers.length !== seats.length)) router.replace("/booking"); }, [hydrated, trip, seats.length, passengers.length, router]);
  if (!hydrated || !trip || !seats.length || passengers.length !== seats.length) return <div className="booking-loading">Loading your booking…</div>;
  const confirm = async () => {
    if (booking) return router.push("/booking/payment");
    setSubmitting(true); setError("");
    try {
      const response = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ scheduleId: trip.scheduleId, travelDate: trip.travelDate, seats, passengers }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to reserve seats");
      setBooking(data.booking); router.push("/booking/payment");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to reserve seats"); setSubmitting(false); }
  };
  return <><BookingSteps current={2}/><div className="booking-grid"><section className="booking-panel">
    <div className="panel-heading"><div><span className="booking-kicker">Almost there</span><h1>Review your booking</h1><p>Check the journey and passenger details before we hold your seats.</p></div><span className="secure-chip"><ShieldCheck size={16}/> Secure checkout</span></div>
    <div className="review-route"><div><small>FROM</small><strong>{trip.from}</strong><span>{trip.fromTerminal}</span></div><i/><div><small>TO</small><strong>{trip.to}</strong><span>{trip.toTerminal}</span></div></div>
    <div className="review-passengers"><h2>Passengers</h2>{passengers.map((p,i) => <div key={seats[i]}><span className="review-avatar">{p.firstName[0]}{p.lastName[0]}</span><span><strong>{p.firstName} {p.lastName}</strong><small>{p.phone} · {p.email}</small></span><em>Seat {seats[i]}</em><BadgeCheck size={17}/></div>)}</div>
    <label className="terms-check"><input type="checkbox" required defaultChecked/> <span>I confirm these details are correct and accept the passenger and cancellation terms.</span></label>
    {error && <p className="booking-error" role="alert">{error}</p>}
    <div className="panel-actions"><Link href="/booking/passenger" className="button secondary"><ArrowLeft size={16}/> Edit passengers</Link><button className="button primary" disabled={submitting} onClick={confirm}>{submitting ? <><LoaderCircle className="spin" size={16}/> Reserving…</> : <>Continue to payment <ArrowRight size={16}/></>}</button></div>
  </section><BookingSummary trip={trip} seats={seats}/></div></>;
}
