"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle, ShieldCheck } from "lucide-react";
import type { BookingTrip } from "@/types/booking";
import { useBookingStore } from "@/store/bookingStore";
import { SeatSelector } from "./SeatSelector";
import { BookingSummary } from "./BookingSummary";
import { BookingSteps } from "./BookingSteps";

export function SeatBookingClient({ trip }: { trip: BookingTrip }) {
  const router = useRouter();
  const { setTrip, setSeats } = useBookingStore();
  const [selected, setSelected] = useState<string[]>([]);
  const [unavailable, setUnavailable] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setTrip(trip);
    let active = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 3200);
    fetch(`/api/bookings?scheduleId=${encodeURIComponent(trip.scheduleId)}&travelDate=${trip.travelDate}`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : Promise.reject())
      .then(data => { if (active) setUnavailable(data.unavailableSeats || []); })
      .catch(() => { if (active) setUnavailable([]); })
      .finally(() => { window.clearTimeout(timeout); if (active) setLoading(false); });
    return () => { active = false; window.clearTimeout(timeout); controller.abort(); };
  }, [trip, setTrip]);
  return <>
    <BookingSteps current={0}/>
    <div className="booking-grid">
      <section className="booking-panel">
        <div className="panel-heading"><div><span className="booking-kicker">Choose your place</span><h1>Select your seats</h1><p>Pick up to six seats. The aisle runs through the middle.</p></div><span className="secure-chip"><ShieldCheck size={16}/> Live inventory</span></div>
        <div className="coach-specs"><span><strong>{trip.busClass === "Premium" ? "2 + 1" : "2 + 2"}</strong> seating layout</span><span><strong>{trip.totalSeats}</strong> passenger capacity</span><span><strong>{trip.busPlate}</strong> assigned coach</span></div>
        {loading && <div className="inventory-syncing"><LoaderCircle className="spin"/> Syncing live availability in the background…</div>}
        <SeatSelector totalSeats={trip.totalSeats} busClass={trip.busClass} selected={selected} unavailable={unavailable} onChange={setSelected}/>
        <div className="panel-actions"><span>{selected.length ? `${selected.length} seat${selected.length > 1 ? "s" : ""} selected` : "Select at least one seat"}</span><button className="button primary" disabled={!selected.length} onClick={() => { setSeats(selected); router.push("/booking/passenger"); }}>Passenger details <ArrowRight size={16}/></button></div>
      </section>
      <BookingSummary trip={trip} seats={selected}/>
    </div>
  </>;
}
