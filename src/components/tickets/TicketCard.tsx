import {
  CalendarDays,
  Clock3,
  MapPin,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import type { PublicTicket } from "@/types/booking";
import { QRCodeDisplay } from "./QRCodeDisplay";

export function TicketCard({
  ticket,
  qrCode,
}: {
  ticket: PublicTicket;
  qrCode: string;
}) {
  const { booking } = ticket;
  return (
    <article className="full-ticket">
      <header>
        <div>
          <span>BUS BOOKING</span>
          <small>APP · DIGITAL BOARDING PASS</small>
        </div>
        <span className={`ticket-status ${ticket.status}`}>
          {ticket.status === "valid" ? <ShieldCheck size={15} /> : null}
          {ticket.status}
        </span>
      </header>
      <div className="full-ticket-body">
        <section>
          <div className="full-ticket-route">
            <div>
              <small>FROM</small>
              <strong>{booking.trip.from}</strong>
              <span>{booking.trip.fromTerminal}</span>
            </div>
            <i>
              <span>NS</span>
            </i>
            <div>
              <small>TO</small>
              <strong>{booking.trip.to}</strong>
              <span>{booking.trip.toTerminal}</span>
            </div>
          </div>
          <div className="full-ticket-grid">
            {booking.trackingCode && <div className="ticket-live-code"><MapPin/><span><small>LIVE TRACKING CODE</small><strong>{booking.trackingCode}</strong></span></div>}
            <div>
              <CalendarDays />
              <span>
                <small>TRAVEL DATE</small>
                <strong>
                  {new Date(
                    `${booking.trip.travelDate}T12:00:00`,
                  ).toLocaleDateString("en-UG", {
                    weekday: "short",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </strong>
              </span>
            </div>
            <div>
              <Clock3 />
              <span>
                <small>DEPARTURE</small>
                <strong>
                  {booking.trip.departureTime} · boarding 30 min early
                </strong>
              </span>
            </div>
            <div>
              <UserRound />
              <span>
                <small>
                  PASSENGER{booking.passengers.length > 1 ? "S" : ""}
                </small>
                <strong>
                  {booking.passengers
                    .map((p) => `${p.firstName} ${p.lastName}`)
                    .join(", ")}
                </strong>
              </span>
            </div>
            <div>
              <MapPin />
              <span>
                <small>SEAT{booking.seats.length > 1 ? "S" : ""} / COACH</small>
                <strong>
                  {booking.seats.join(", ")} · {booking.trip.busPlate} ·{" "}
                  {booking.trip.busClass}
                </strong>
              </span>
            </div>
          </div>
        </section>
        <aside>
          <QRCodeDisplay src={qrCode} />
          <strong>{ticket.ticketNumber}</strong>
          <small>Booking {booking.reference}</small>
        </aside>
      </div>
      <footer>
        <span>Present this ticket and matching ID when boarding.</span>
        <span>Safety line: +256 790 805863</span>
      </footer>
    </article>
  );
}
