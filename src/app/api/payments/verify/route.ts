import { NextRequest, NextResponse } from "next/server";
import { verifyPayment } from "@/services/payment.service";
import { verifyPaymentSchema } from "@/validations/payment";

export async function POST(request: NextRequest) {
  try {
    const parsed = verifyPaymentSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Payment reference is required" }, { status: 422 });
    return NextResponse.json(await verifyPayment(parsed.data.paymentReference));
  } catch (error) {
    const status = error instanceof Error && error.message === "PAYMENT_NOT_FOUND" ? 404 : 502;
    console.error("Payment verification error", error);
    return NextResponse.json({ error: status === 404 ? "Payment not found" : "Unable to verify payment" }, { status });
  }
}
