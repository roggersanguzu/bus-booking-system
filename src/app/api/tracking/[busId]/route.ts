import { NextRequest, NextResponse } from "next/server";
import { findTrip, getDefaultTravelDate } from "@/lib/booking/catalog";
import { getAllRoutes } from "@/lib/data/routes";
import { getTrackingSnapshot } from "@/services/tracking.service";
import { findTrackableTrip } from "@/services/public-catalog.service";

export async function GET(request: NextRequest, { params }: { params: Promise<{ busId: string }> }) {
  const { busId } = await params; const decoded = decodeURIComponent(busId).toUpperCase();
  const requestedSchedule = request.nextUrl.searchParams.get("scheduleId");
  const travelDate = request.nextUrl.searchParams.get("date") || getDefaultTravelDate();
  const departure = getAllRoutes().flatMap(route => route.departures).find(item => item.busPlate.toUpperCase() === decoded || item.id === busId || `rev-${item.id}` === requestedSchedule);
  const trip = requestedSchedule ? await findTrackableTrip(requestedSchedule, travelDate) : departure ? findTrip(departure.id, travelDate) : null;
  if (!trip) return NextResponse.json({ error: "Coach not found" }, { status: 404 });
  return NextResponse.json({ trip, tracking: await getTrackingSnapshot(trip) });
}
