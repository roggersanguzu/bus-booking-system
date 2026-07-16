import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Armchair,
  ArrowRight,
  BusFront,
  CalendarDays,
  Headphones,
  MapPin,
  ShieldCheck,
  TicketCheck,
} from "lucide-react";
import { authOptions } from "@/config/auth";
import { connectDatabase } from "@/lib/mongodb";
import { Booking } from "@/models/Booking";
import { ContactMessage } from "@/models/ContactMessage";
import { SiteShell } from "@/components/layouts/SiteShell";
import { PasswordForm } from "@/components/dashboard/PasswordForm";
import { AccountLiveRefresh } from "@/components/account/AccountLiveRefresh";
import "./account.css";
import "./account-theme.css";
export const dynamic = "force-dynamic";
export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login?callbackUrl=/account");
  await connectDatabase();
  const query = await searchParams;
  const email = session.user.email!.toLowerCase();
  const [bookings, queries] = await Promise.all([
    Booking.find({ "passengers.email": email })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean(),
    ContactMessage.find({ email }).sort({ createdAt: -1 }).limit(10).lean(),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = bookings.filter(
    (b) => b.status === "confirmed" && b.trip.travelDate >= today,
  );
  const showingUpcoming = query.view === "upcoming";
  const visibleBookings = showingUpcoming ? upcoming : bookings;
  return (
    <SiteShell>
      <section className="account-hero">
        <div className="container">
          <div className="account-hero-head">
            <div>
              <span>PASSENGER PORTAL</span>
              <h1>Welcome back, {session.user.name?.split(" ")[0]}.</h1>
              <p>
                Your tickets, travel plans and support conversations in one
                secure place.
              </p>
            </div>
            <AccountLiveRefresh />
          </div>
          <div className="account-stats">
            <Link href="/account?view=all#journeys">
              <TicketCheck />
              <strong>{bookings.length}</strong>
              <span>Total bookings</span>
              <ArrowRight />
            </Link>
            <Link href="/account?view=upcoming#journeys">
              <CalendarDays />
              <strong>{upcoming.length}</strong>
              <span>Upcoming trips</span>
              <ArrowRight />
            </Link>
            <Link href="/account#support-queries">
              <Headphones />
              <strong>{queries.length}</strong>
              <span>Support queries</span>
              <ArrowRight />
            </Link>
          </div>
        </div>
      </section>
      <section className="section account-section" id="journeys">
        <div className="container account-layout">
          <div>
            <div className="section-heading compact">
              <div>
                <span className="kicker">MY JOURNEYS</span>
                <h2>
                  {showingUpcoming ? "Upcoming trips" : "Tickets and bookings"}
                </h2>
              </div>
              <div className="account-heading-actions">
                {showingUpcoming && (
                  <Link
                    href="/account?view=all#journeys"
                    className="button secondary"
                  >
                    View all bookings
                  </Link>
                )}
                <Link href="/#book" className="button primary">
                  Book a journey <ArrowRight />
                </Link>
              </div>
            </div>
            <div className="account-trips">
              {visibleBookings.map((b) => (
                <article key={String(b._id)}>
                  <div className="account-trip-top">
                    <span className={`account-status ${b.status}`}>
                      {b.status.replace("_", " ")}
                    </span>
                    <code>{b.reference}</code>
                  </div>
                  <div className="account-route">
                    <div>
                      <small>FROM</small>
                      <strong>{b.trip.from}</strong>
                      <span>{b.trip.fromTerminal}</span>
                    </div>
                    <i>
                      <BusFront />
                    </i>
                    <div>
                      <small>TO</small>
                      <strong>{b.trip.to}</strong>
                      <span>{b.trip.toTerminal}</span>
                    </div>
                  </div>
                  <div className="account-trip-meta">
                    <span>
                      <CalendarDays /> {b.trip.travelDate} ·{" "}
                      {b.trip.departureTime}
                    </span>
                    <span>
                      <BusFront /> {b.trip.busPlate} · {b.trip.busClass}
                    </span>
                    <span>
                      <Armchair /> {b.seats.join(", ")}
                    </span>
                  </div>
                  <footer>
                    {b.ticketId ? (
                      <Link href={`/ticket/${b.ticketId}`}>
                        Open ticket <ArrowRight />
                      </Link>
                    ) : (
                      <Link href={`/track-booking?reference=${b.reference}`}>
                        Open booking <ArrowRight />
                      </Link>
                    )}
                    {b.status === "confirmed" && (
                      <Link href={`/tracking/${encodeURIComponent(b.trip.busPlate)}?booking=${encodeURIComponent(b.reference)}&date=${b.trip.travelDate}`}>
                        <MapPin /> Track coach
                      </Link>
                    )}
                  </footer>
                </article>
              ))}
              {!visibleBookings.length && (
                <div className="account-empty">
                  <TicketCheck />
                  <h3>
                    {showingUpcoming ? "No upcoming trips" : "No journeys yet"}
                  </h3>
                  <p>
                    {showingUpcoming
                      ? "Your next confirmed journey will appear here automatically."
                      : "Your bookings appear automatically when the passenger email matches this account."}
                  </p>
                  <Link className="button primary" href="/#book">
                    Find a trip
                  </Link>
                </div>
              )}
            </div>
          </div>
          <aside>
            <section className="account-panel">
              <ShieldCheck />
              <h3>Passenger protection</h3>
              <p>
                Track safety cases privately and contact the support team
                whenever a journey needs attention.
              </p>
              <Link href="/safety/track">Track a safety case</Link>
              <Link href="/contact">Open a support query</Link>
            </section>
            <PasswordForm userId={session.user.id} />
            <section className="account-panel" id="support-queries">
              <span className="kicker">RECENT QUERIES</span>
              {queries.map((q) => (
                <Link href="/contact" className="query-row" key={String(q._id)}>
                  <strong>{q.topic}</strong>
                  <span>{q.reference}</span>
                  <em>{q.status.replace("_", " ")}</em>
                </Link>
              ))}
              {!queries.length && (
                <p>No support queries linked to this email.</p>
              )}
            </section>
          </aside>
        </div>
      </section>
    </SiteShell>
  );
}
