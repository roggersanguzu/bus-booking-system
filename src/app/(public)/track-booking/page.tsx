import { Search, TicketCheck } from "lucide-react";
import { SiteShell } from "@/components/layouts/SiteShell";
import { BookingLookup } from "@/components/tickets/BookingLookup";
import "../tickets.css";

export default function TrackBookingPage() {
  return <SiteShell><main className="verify-page"><div className="container verify-container"><span className="verify-icon"><TicketCheck/></span><span className="booking-kicker">Manage your journey</span><h1>Find your booking</h1><p>Use the reference sent after checkout to reopen your ticket, coach details, tracking, and safety tools.</p><BookingLookup/><div className="lookup-help"><Search/><span><strong>Where is my reference?</strong> It begins with NSC and appears on your confirmation screen, receipt, SMS, and email.</span></div></div></main></SiteShell>;
}
