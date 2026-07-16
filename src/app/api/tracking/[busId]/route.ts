import { NextRequest, NextResponse } from "next/server";
import { findTrip } from "@/lib/booking/catalog";
import { ugandaDate } from "@/lib/date";
import { getAllRoutes } from "@/lib/data/routes";
import { findTrackableTrip } from "@/services/public-catalog.service";
import { findActiveTrackingSession } from "@/services/tracking-code.service";
import { getTrackingSnapshot } from "@/services/tracking.service";

export async function GET(request: NextRequest, { params }: { params: Promise<{ busId: string }> }) {
  const { busId } = await params;
  const decoded = decodeURIComponent(busId);
  const codeSession = await findActiveTrackingSession(decoded);
  const requestedSchedule = codeSession?.scheduleExternalId || request.nextUrl.searchParams.get("scheduleId");
  const travelDate = codeSession?.travelDate || request.nextUrl.searchParams.get("date") || ugandaDate();
  const departure = getAllRoutes().flatMap((route) => route.departures).find((item) =>
    item.busPlate.toUpperCase() === decoded.toUpperCase() || item.id === decoded || `rev-${item.id}` === requestedSchedule,
  );
  const trip = requestedSchedule
    ? await findTrackableTrip(requestedSchedule, travelDate)
    : departure ? findTrip(departure.id, travelDate) : null;
  if (!trip) return NextResponse.json({ error: codeSession ? "This live journey is unavailable" : "Coach or tracking code not found" }, { status: 404 });
  return NextResponse.json({
    trip,
    trackingCode: codeSession?.trackingCode || null,
    tracking: await getTrackingSnapshot(trip),
  });
}
