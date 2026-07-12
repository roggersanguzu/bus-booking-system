import { getAllRoutes } from "@/lib/data/routes";
import type { BookingTrip } from "@/types/booking";

export const SERVICE_FEE = 0;

export function getDefaultTravelDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function findTrip(scheduleId: string, travelDate: string): BookingTrip | null {
  const reverse = scheduleId.startsWith("rev-");
  const catalogId = reverse ? scheduleId.slice(4) : scheduleId;
  for (const route of getAllRoutes()) {
    const departure = route.departures.find((item) => item.id === catalogId);
    if (!departure) continue;
    const reverseHour = (Number(departure.time.slice(0, 2)) + 12) % 24;
    return {
      scheduleId,
      routeSlug: route.slug,
      from: reverse ? route.to : route.from,
      to: reverse ? route.from : route.to,
      fromTerminal: reverse ? route.toTerminal : route.fromTerminal,
      toTerminal: reverse ? route.fromTerminal : route.toTerminal,
      departureTime: reverse ? `${String(reverseHour).padStart(2, "0")}:${departure.time.slice(3)}` : departure.time,
      busClass: departure.busClass,
      busPlate: departure.busPlate,
      totalSeats: departure.totalSeats,
      fare: departure.busClass === "Premium" ? route.premiumFareUGX : route.classicFareUGX,
      travelDate,
    };
  }
  return null;
}

export function listTrips(travelDate: string): BookingTrip[] {
  return getAllRoutes().flatMap((route) => route.departures.flatMap((departure) => [findTrip(departure.id, travelDate)!, findTrip(`rev-${departure.id}`, travelDate)!]).filter(Boolean));
}

export function makeSeatLabels(totalSeats: number): string[] {
  const rows = Math.ceil(totalSeats / 4);
  return Array.from({ length: totalSeats }, (_, index) => {
    const row = Math.floor(index / 4) + 1;
    const column = String.fromCharCode(65 + (index % 4));
    return `${column}${row}`;
  }).slice(0, rows * 4);
}
