import Link from "next/link";
import { ArrowRight, BusFront, CalendarDays, Clock3, MapPin, ShieldCheck } from "lucide-react";
import type { BookingTrip } from "@/types/booking";

export function TripCard({ trip }: { trip: BookingTrip }) {
  return <article className="search-trip-card"><div className="search-trip-time"><strong>{trip.departureTime}</strong><span>{trip.busClass}</span></div><div className="search-trip-route"><div><MapPin/><span><strong>{trip.from}</strong><small>{trip.fromTerminal}</small></span></div><i><BusFront/></i><div><MapPin/><span><strong>{trip.to}</strong><small>{trip.toTerminal}</small></span></div></div><div className="search-trip-details"><span><CalendarDays/>{new Date(`${trip.travelDate}T12:00:00`).toLocaleDateString("en-UG",{weekday:"short",day:"numeric",month:"short"})}</span><span><Clock3/>{trip.busPlate}</span><span><ShieldCheck/>GPS monitored</span></div><div className="search-trip-price"><small>FROM</small><strong>UGX {trip.fare.toLocaleString("en-UG")}</strong><Link href={`/booking/${trip.scheduleId}?date=${trip.travelDate}`} className="button primary">Choose seats <ArrowRight/></Link></div></article>;
}
