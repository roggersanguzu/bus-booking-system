import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, ShieldAlert } from "lucide-react";
import { SiteShell } from "@/components/layouts/SiteShell";
import { TicketCard } from "@/components/tickets/TicketCard";
import { TicketActions } from "@/components/tickets/TicketActions";
import { generateTicketQr, getTicket } from "@/services/qr.service";
import "../../booking/booking.css";
import "../../tickets.css";

export default async function TicketPage({ params }: { params: Promise<{ ticketId: string }> }) {
  const { ticketId } = await params;
  const ticket = await getTicket(ticketId).catch(() => null);
  if (!ticket) notFound();
  const qrCode = await generateTicketQr(ticket);
  const trackingHref = ticket.booking.trackingCode
    ? `/tracking/${encodeURIComponent(ticket.booking.trackingCode)}`
    : `/tracking/${encodeURIComponent(ticket.booking.trip.busPlate)}?booking=${ticket.booking.reference}`;
  return <SiteShell><main className="ticket-page"><div className="container">
    <div className="ticket-page-head"><div><span className="booking-kicker">Ready to board</span><h1>Your digital ticket</h1><p>Keep this page available offline or print a copy before travelling.</p></div><TicketActions qrCode={qrCode} ticketNumber={ticket.ticketNumber}/></div>
    <TicketCard ticket={ticket} qrCode={qrCode}/>
    <div className="ticket-links"><Link href={trackingHref}><MapPin/>Track this coach<span>{ticket.booking.trackingCode ? `Live code ${ticket.booking.trackingCode}` : "Live route status and journey progress"} →</span></Link><Link href={`/safety/report?booking=${ticket.booking.reference}`}><ShieldAlert/>Report a safety concern<span>Confidential, trip-linked reporting →</span></Link></div>
  </div></main></SiteShell>;
}
