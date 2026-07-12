import { connectDatabase } from "@/lib/mongodb";
import { getRouteBySlug } from "@/lib/data/routes";
import { BusLocation } from "@/models/BusLocation";
import type { BookingTrip } from "@/types/booking";

const coordinates: Record<string, [number, number]> = {
  Kampala: [32.5825, 0.3476], Bweyale: [32.1359, 2.1784], "Karuma Bridge": [32.2392, 2.2417], Purongo: [31.8028, 2.7156], Pakwach: [31.4983, 2.4607], "Arua City": [30.9111, 3.0303], Koboko: [30.9599, 3.4136], Yumbe: [31.2469, 3.4651], Nebbi: [31.0889, 2.4783], Paidha: [30.9855, 2.4167],
};

export type TrackingSnapshot = { status: "scheduled"|"boarding"|"in_transit"|"arrived"; progress: number; latitude: number; longitude: number; speedKph: number; nextStop: string; lastUpdated: string; source: "gps"|"schedule" };

function scheduledSnapshot(trip: BookingTrip): TrackingSnapshot {
  const route = getRouteBySlug(trip.routeSlug)!;
  const start = new Date(`${trip.travelDate}T${trip.departureTime}:00+03:00`).getTime();
  const now = Date.now();
  const boardingStart = start - 30 * 60_000;
  const end = start + route.durationMinutes * 60_000;
  const progress = Math.max(0, Math.min(1, (now - start) / (end - start)));
  const status = now < boardingStart ? "scheduled" : now < start ? "boarding" : now < end ? "in_transit" : "arrived";
  const targetMinutes = progress * route.durationMinutes;
  const nextIndex = Math.min(route.stops.length - 1, Math.max(1, route.stops.findIndex(stop => stop.offsetMinutes >= targetMinutes)));
  const previous = route.stops[nextIndex - 1]; const next = route.stops[nextIndex];
  const segmentProgress = next.offsetMinutes === previous.offsetMinutes ? 0 : (targetMinutes - previous.offsetMinutes) / (next.offsetMinutes - previous.offsetMinutes);
  const from = coordinates[previous.name] || coordinates[route.from]; const to = coordinates[next.name] || coordinates[route.to];
  return { status, progress, longitude: from[0] + (to[0] - from[0]) * segmentProgress, latitude: from[1] + (to[1] - from[1]) * segmentProgress, speedKph: status === "in_transit" ? 68 : 0, nextStop: status === "arrived" ? route.to : next.name, lastUpdated: new Date().toISOString(), source: "schedule" };
}

export async function getTrackingSnapshot(trip: BookingTrip): Promise<TrackingSnapshot> {
  try {
    await connectDatabase();
    const ping = await BusLocation.findOne({ busPlate: trip.busPlate.toUpperCase(), scheduleId: trip.scheduleId, recordedAt: { $gte: new Date(Date.now() - 5 * 60_000) } }).sort({ recordedAt: -1 }).lean();
    if (ping) {
      const fallback = scheduledSnapshot(trip);
      return { ...fallback, longitude: ping.coordinates.coordinates[0], latitude: ping.coordinates.coordinates[1], speedKph: ping.speedKph, lastUpdated: new Date(ping.recordedAt).toISOString(), source: "gps" };
    }
  } catch (error) { console.warn("GPS store unavailable; using schedule estimate", error); }
  return scheduledSnapshot(trip);
}
