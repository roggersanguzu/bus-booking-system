import { ShieldCheck } from "lucide-react";
import { SiteShell } from "@/components/layouts/SiteShell";
import { TicketVerifyForm } from "@/components/tickets/TicketVerifyForm";
import { verifyTicket } from "@/services/qr.service";
import "../tickets.css";

export default async function VerifyTicketPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code = "" } = await searchParams;
  const ticket = code ? await verifyTicket(code).catch(() => null) : null;
  const initialResult = ticket
    ? {
        valid:
          ticket.status === "valid" && ticket.booking.status === "confirmed",
        ticket,
      }
    : null;
  return (
    <SiteShell>
      <main className="verify-page">
        <div className="container verify-container">
          <span className="verify-icon">
            <ShieldCheck />
          </span>
          <span className="booking-kicker">Bus Booking verification portal</span>
          <h1>Verify a passenger ticket</h1>
          <p>
            Enter the ticket number or scan the QR code. Results are read
            directly from our secure booking database.
          </p>
          <TicketVerifyForm initialCode={code} initialResult={initialResult} />
          <small>
            For boarding staff: always compare the passenger name with a valid
            photo ID.
          </small>
        </div>
      </main>
    </SiteShell>
  );
}
