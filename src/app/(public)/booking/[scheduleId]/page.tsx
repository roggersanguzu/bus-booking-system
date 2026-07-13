import { notFound } from "next/navigation";
import { SeatBookingClient } from "@/components/booking/SeatBookingClient";
import { getDefaultTravelDate } from "@/lib/booking/catalog";
import {findAvailableTrip} from "@/services/public-catalog.service";

export default async function SeatPage({ params, searchParams }: { params: Promise<{ scheduleId: string }>; searchParams: Promise<{ date?: string }> }) {
  const [{ scheduleId }, query] = await Promise.all([params, searchParams]);
  const trip = await findAvailableTrip(scheduleId, query.date || getDefaultTravelDate());
  if (!trip) notFound();
  return <SeatBookingClient trip={trip}/>;
}
