import { NextResponse } from "next/server";
import { getBooking } from "@/services/booking.service";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const booking = await getBooking(id);
    if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    return NextResponse.json({ booking });
  } catch (error) {
    console.error("Get booking error", error);
    return NextResponse.json({ error: "Unable to retrieve booking" }, { status: 500 });
  }
}
