import Link from "next/link";
import { BusFront, SearchX } from "lucide-react";
import { SiteShell } from "@/components/layouts/SiteShell";
import { SearchBar } from "@/components/common/SearchBar";
import { TripCard } from "@/components/booking/TripCard";
import { getDefaultTravelDate } from "@/lib/booking/catalog";
import { ugandaDate } from "@/lib/date";
import {listAvailableTrips} from "@/services/public-catalog.service";
import "../booking/booking.css";
import "./search.css";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ from?: string; to?: string; date?: string; class?: string }> }) {
  const query = await searchParams; const date = query.date || getDefaultTravelDate(); const from = query.from || "Kampala"; const to = query.to || "Arua"; const trips = (await listAvailableTrips(date)).filter(trip => trip.from.toLowerCase() === from.toLowerCase() && trip.to.toLowerCase() === to.toLowerCase() && (!query.class || trip.busClass.toLowerCase() === query.class.toLowerCase()));
  return <SiteShell><main className="search-results-page"><section className="search-results-head"><div className="container"><span className="booking-kicker">Live departures</span><h1>{from} <span>→</span> {to}</h1><p>{trips.length} departure{trips.length === 1 ? "" : "s"} available for {new Date(`${date}T12:00:00`).toLocaleDateString("en-UG",{weekday:"long",day:"numeric",month:"long"})}</p><SearchBar initialFrom={from} initialTo={to} initialDate={date} minDate={ugandaDate()} compact/></div></section><section className="container search-results-body"><div className="results-toolbar"><span><BusFront/> {trips.length} coaches found</span><div><Link href={`/search?from=${from}&to=${to}&date=${date}`}>All classes</Link><Link href={`/search?from=${from}&to=${to}&date=${date}&class=classic`}>Classic</Link><Link href={`/search?from=${from}&to=${to}&date=${date}&class=premium`}>Premium</Link></div></div>{trips.length ? <div className="search-trip-list">{trips.map(trip => <TripCard key={trip.scheduleId} trip={trip}/>)}</div> : <div className="no-trips"><SearchX/><h2>No direct departures found</h2><p>We currently publish departures from Kampala to West Nile destinations. Try swapping your stations or choosing another date.</p><Link className="button primary" href="/routes">Explore all routes</Link></div>}</section></main></SiteShell>;
}
