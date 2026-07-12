import { notFound } from "next/navigation";
import { SiteShell } from "@/components/layouts/SiteShell";
import { TrackingClient } from "@/components/tracking/TrackingClient";
import { findTrip, getDefaultTravelDate } from "@/lib/booking/catalog";
import { getAllRoutes, getRouteBySlug } from "@/lib/data/routes";
import { getBooking } from "@/services/booking.service";
import "../../tracking.css";

export default async function TrackingPage({ params, searchParams }: { params: Promise<{ busId: string }>; searchParams: Promise<{ booking?: string; date?: string }> }) {
  const [{ busId }, query] = await Promise.all([params, searchParams]);
  const booking = query.booking ? await getBooking(query.booking).catch(() => null) : null;
  let trip = booking?.trip || null;
  if (!trip) { const decoded = decodeURIComponent(busId); const departure = getAllRoutes().flatMap(r => r.departures).find(d => d.busPlate.toLowerCase() === decoded.toLowerCase() || d.id === decoded); trip = departure ? findTrip(departure.id, query.date || getDefaultTravelDate()) : null; }
  if (!trip) notFound(); const route = getRouteBySlug(trip.routeSlug); if (!route) notFound();
  return <SiteShell><TrackingClient trip={trip} route={route} bookingReference={booking?.reference}/></SiteShell>;
}
