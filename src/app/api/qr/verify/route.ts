import { NextRequest, NextResponse } from "next/server";
import { verifyTicket } from "@/services/qr.service";

async function handle(code: string | null) {
  if (!code || code.trim().length < 6) return NextResponse.json({ error: "Enter a valid ticket number or verification code" }, { status: 422 });
  try {
    const ticket = await verifyTicket(code);
    if (!ticket) return NextResponse.json({ valid: false, error: "No ticket matches that code" }, { status: 404 });
    return NextResponse.json({ valid: ticket.status === "valid" && ticket.booking.status === "confirmed", ticket });
  } catch (error) {
    console.error("Ticket verification error", error);
    return NextResponse.json({ error: "Ticket verification is temporarily unavailable" }, { status: 503 });
  }
}

export async function GET(request: NextRequest) { return handle(request.nextUrl.searchParams.get("code")); }
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  return handle(typeof body.code === "string" ? body.code : null);
}
