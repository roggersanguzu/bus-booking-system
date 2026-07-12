import { CalendarDays, Clock3, MapPin } from "lucide-react";
import type { BookingTrip } from "@/types/booking";

const money = (amount: number) => `UGX ${amount.toLocaleString("en-UG")}`;

export function BookingSummary({ trip, seats }: { trip: BookingTrip; seats: string[] }) {
  const subtotal = trip.fare * seats.length;
  return <aside className="booking-summary">
    <span className="booking-kicker">Your journey</span>
    <h2>{trip.from} <span>to</span> {trip.to}</h2>
    <div className="summary-detail"><CalendarDays size={17}/><div><small>Travel date</small><strong>{new Date(`${trip.travelDate}T12:00:00`).toLocaleDateString("en-UG", { weekday: "short", day: "numeric", month: "long", year: "numeric" })}</strong></div></div>
    <div className="summary-detail"><Clock3 size={17}/><div><small>Departure</small><strong>{trip.departureTime} · {trip.busClass}</strong></div></div>
    <div className="summary-detail"><MapPin size={17}/><div><small>Boarding</small><strong>{trip.fromTerminal}</strong></div></div>
    <div className="summary-seats"><small>Selected seats</small><div>{seats.length ? seats.map(seat => <span key={seat}>{seat}</span>) : <em>None selected</em>}</div></div>
    <div className="fare-line"><span>{seats.length} seat{seats.length === 1 ? "" : "s"}</span><strong>{money(subtotal)}</strong></div>
    <div className="fare-line free-ticket"><span>Online ticket</span><strong>FREE</strong></div>
    <div className="fare-total"><span>Total</span><strong>{money(subtotal)}</strong></div>
    <p className="summary-hold">Seats are held for 15 minutes after you confirm.</p>
  </aside>;
}
