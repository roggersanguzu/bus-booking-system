import { NextRequest, NextResponse } from "next/server";
import { initiatePayment } from "@/services/payment.service";
import { initiatePaymentSchema } from "@/validations/payment";
import { MomoProviderError } from "@/services/momo.service";

export async function POST(request: NextRequest) {
  try {
    const parsed = initiatePaymentSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid MTN Uganda phone number" }, { status: 422 });
    return NextResponse.json({ payment: await initiatePayment(parsed.data.bookingReference, parsed.data.phone) }, { status: 201 });
  } catch (error) {
    const code = error instanceof Error ? error.message : "UNKNOWN";
    const status = code === "BOOKING_NOT_FOUND" ? 404 : code === "BOOKING_EXPIRED" ? 410 : 502;
    const message = code === "BOOKING_EXPIRED" ? "This reservation expired. Please select your seats again." : code === "BOOKING_NOT_FOUND" ? "Booking not found" : error instanceof MomoProviderError ? `MTN MoMo could not start the payment (${error.operation.toLowerCase()} ${error.status}). Please retry shortly.` : "MTN MoMo could not start the payment";
    console.error("Payment initiation error", error);
    return NextResponse.json({ error: message, code }, { status });
  }
}
