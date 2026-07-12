import { NextRequest, NextResponse } from "next/server";
import { createBooking, getUnavailableSeats } from "@/services/booking.service";
import { createBookingSchema } from "@/validations/booking";

export async function GET(request: NextRequest) {
  try {
    const scheduleId = request.nextUrl.searchParams.get("scheduleId");
    const travelDate = request.nextUrl.searchParams.get("travelDate");
    if (!scheduleId || !travelDate) return NextResponse.json({ error: "scheduleId and travelDate are required" }, { status: 400 });
    return NextResponse.json({ unavailableSeats: await getUnavailableSeats(scheduleId, travelDate) });
  } catch (error) {
    console.error("Booking availability error", error);
    return NextResponse.json({ error: "Unable to check seat availability" }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const parsed = createBookingSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid booking details", details: parsed.error.flatten() }, { status: 422 });
    const booking = await createBooking(parsed.data);
    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    const code = error instanceof Error ? error.message : "UNKNOWN";
    const known: Record<string, [string, number]> = {
      SCHEDULE_NOT_FOUND: ["The selected departure no longer exists", 404],
      DEPARTURE_PASSED: ["This departure has already left", 409],
      SEAT_UNAVAILABLE: ["One or more seats were just reserved by another passenger", 409],
      INVALID_SEAT: ["A selected seat is invalid", 422],
      DUPLICATE_SEATS: ["A seat cannot be selected twice", 422],
    };
    const [message, status] = known[code] || ["Unable to create booking", 500];
    console.error("Create booking error", error);
    return NextResponse.json({ error: message }, { status });
  }
}
