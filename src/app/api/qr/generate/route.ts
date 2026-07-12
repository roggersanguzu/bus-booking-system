import { NextRequest, NextResponse } from "next/server";
import { generateTicketQr, getTicket } from "@/services/qr.service";

export async function GET(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get("ticketId");
    if (!id) return NextResponse.json({ error: "ticketId is required" }, { status: 400 });
    const ticket = await getTicket(id);
    if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    return NextResponse.json({ qrCode: await generateTicketQr(ticket), verificationUrl: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/verify-ticket?code=${ticket.verificationCode}` });
  } catch (error) {
    console.error("QR generation error", error);
    return NextResponse.json({ error: "Unable to generate ticket QR code" }, { status: 500 });
  }
}
