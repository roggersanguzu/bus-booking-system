import { notFound } from "next/navigation";
import { SiteShell } from "@/components/layouts/SiteShell";
import { TrackingClient } from "@/components/tracking/TrackingClient";
import { findTrip } from "@/lib/booking/catalog";
import { ugandaDate } from "@/lib/date";
import { getAllRoutes, getRouteBySlug } from "@/lib/data/routes";
import { getBooking } from "@/services/booking.service";
import { findTrackableTrip } from "@/services/public-catalog.service";
import { findActiveTrackingSession } from "@/services/tracking-code.service";
import "../../tracking.css";

export default async function TrackingPage({ params, searchParams }: {
  params: Promise<{ busId: string }>;
  searchParams: Promise<{ booking?: string; date?: string; scheduleId?: string }>;
}) {
  const [{ busId }, query] = await Promise.all([params, searchParams]);
  const decoded = decodeURIComponent(busId);
  const [booking, codeSession] = await Promise.all([
    query.booking ? getBooking(query.booking).catch(() => null) : null,
    findActiveTrackingSession(decoded),
  ]);
  const travelDate = codeSession?.travelDate || query.date || ugandaDate();
  let trip = booking?.trip || null;
  if (!trip && codeSession) trip = await findTrackableTrip(codeSession.scheduleExternalId, travelDate);
  if (!trip && query.scheduleId) trip = await findTrackableTrip(query.scheduleId, travelDate);
  if (!trip) {
    const departure = getAllRoutes().flatMap((route) => route.departures).find((item) =>
      item.busPlate.toLowerCase() === decoded.toLowerCase() || item.id === decoded,
    );
    trip = departure ? findTrip(departure.id, travelDate) : null;
  }
  if (!trip) notFound();
  const route = getRouteBySlug(trip.routeSlug);
  if (!route) notFound();
  return <SiteShell><TrackingClient trip={trip} route={route} bookingReference={booking?.reference} trackingCode={codeSession?.trackingCode}/></SiteShell>;
}
