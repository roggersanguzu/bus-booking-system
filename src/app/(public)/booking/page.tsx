import Link from "next/link";
import { ArrowRight, CalendarDays, Clock3, MapPin } from "lucide-react";
import { getDefaultTravelDate } from "@/lib/booking/catalog";
import {listAvailableTrips} from "@/services/public-catalog.service";

export default async function BookingPage({ searchParams }: { searchParams: Promise<{ date?: string; from?: string; to?: string }> }) {
  const query = await searchParams;
  const date = query.date || getDefaultTravelDate();
  const allTrips=await listAvailableTrips(date);
  const trips = allTrips.filter(trip => (!query.from || trip.from.toLowerCase() === query.from.toLowerCase()) && (!query.to || trip.to.toLowerCase() === query.to.toLowerCase()));
  return <>
    <div className="booking-intro"><span className="booking-kicker">Book direct. Travel protected.</span><h1>Choose your departure</h1><p>Transparent fares, live seat selection, and a verified digital ticket.</p></div>
    <form className="trip-filter">
      <label>Travel date<input name="date" type="date" defaultValue={date} min={new Date().toISOString().slice(0,10)}/></label>
      <label>Leaving from<select name="from" defaultValue={query.from || ""}><option value="">All origins</option><option>Kampala</option></select></label>
      <label>Going to<select name="to" defaultValue={query.to || ""}><option value="">All destinations</option>{[...new Set(allTrips.map(t => t.to))].map(city => <option key={city}>{city}</option>)}</select></label>
      <button className="button primary">Search coaches</button>
    </form>
    <div className="trip-list">{trips.map(trip => <article className="booking-trip-card" key={trip.scheduleId}>
      <div className="trip-time"><strong>{trip.departureTime}</strong><span>{trip.busClass}</span></div>
      <div className="trip-route"><div><MapPin size={16}/><span><strong>{trip.from}</strong><small>{trip.fromTerminal}</small></span></div><i/><div><MapPin size={16}/><span><strong>{trip.to}</strong><small>{trip.toTerminal}</small></span></div></div>
      <div className="trip-meta"><span><CalendarDays size={14}/>{new Date(`${date}T12:00:00`).toLocaleDateString("en-UG", { day: "numeric", month: "short" })}</span><span><Clock3 size={14}/>{trip.busPlate}</span></div>
      <div className="trip-price"><small>per passenger</small><strong>UGX {trip.fare.toLocaleString("en-UG")}</strong><Link className="button primary" href={`/booking/${trip.scheduleId}?date=${date}`}>Select seats <ArrowRight size={15}/></Link></div>
    </article>)}</div>
  </>;
}
