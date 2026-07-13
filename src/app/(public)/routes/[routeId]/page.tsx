import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  ChevronRight,
  Clock3,
  MapPin,
  ShieldAlert,
} from "lucide-react";
import { SiteShell } from "@/components/layouts/SiteShell";
import { RouteMap } from "@/components/routes/RouteMap";
import { ScheduleTable } from "@/components/routes/ScheduleTable";
import { RouteFaqAccordion } from "@/components/routes/RouteFaq";
import { RouteCard } from "@/components/routes/RouteCard";
import {
  formatUGX,
  getAllRoutes,
  getRelatedRoutes,
  getRouteBySlug,
  minutesToLabel,
} from "@/lib/data/routes";
import "../routes.css";

export function generateStaticParams() {
  return getAllRoutes().map((route) => ({ routeId: route.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ routeId: string }>;
}): Promise<Metadata> {
  const { routeId } = await params;
  const route = getRouteBySlug(routeId);
  if (!route) return { title: "Route not found" };
  return {
    title: `${route.from} to ${route.to}`,
    description: route.summary,
  };
}

export default async function RouteDetailPage({
  params,
}: {
  params: Promise<{ routeId: string }>;
}) {
  const { routeId } = await params;
  const route = getRouteBySlug(routeId);
  if (!route) notFound();

  const related = getRelatedRoutes(route.slug);
  const nextDeparture = route.departures.find((d) => d.availableSeats > 0);

  return (
    <SiteShell>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/routes">Routes</Link>
            <ChevronRight size={13} />
            <span>
              {route.from} → {route.to}
            </span>
          </nav>

          <span>
            {route.distanceKm}km · {route.durationLabel} ·{" "}
            {route.departuresPerDay}x daily
          </span>
          <h1>
            {route.from} to {route.to}
          </h1>
          <p>{route.summary}</p>

          <div className="route-hero-stats">
            <div>
              <strong>{route.durationLabel}</strong>
              <span>Journey time</span>
            </div>
            <div>
              <strong>{formatUGX(route.classicFareUGX)}</strong>
              <span>From (Classic)</span>
            </div>
            <div>
              <strong>{route.onTimePerformance}%</strong>
              <span>On-time performance</span>
            </div>
            <div>
              <strong>{route.rating.toFixed(1)} / 5</strong>
              <span>Passenger rating</span>
            </div>
          </div>
        </div>
      </section>

      <section className="form-section">
        <div className="container detail-layout">
          <div className="detail-main">
            <div className="detail-block">
              <span className="kicker">Journey overview</span>
              <h2>Stops along the way</h2>
              <p className="block-intro">
                {route.heroNote} Segments flagged in red are part of our active
                high-risk corridor monitoring programme.
              </p>
              <RouteMap route={route} />
            </div>

            <div className="detail-block">
              <span className="kicker">Book a departure</span>
              <h2>Today&rsquo;s schedule</h2>
              <p className="block-intro">
                Seat counts update live as other passengers book. Select a
                departure to continue to passenger details and payment.
              </p>
              <ScheduleTable
                routeSlug={route.slug}
                departures={route.departures}
                classicFareUGX={route.classicFareUGX}
                premiumFareUGX={route.premiumFareUGX}
              />
            </div>

            <div className="detail-block">
              <div className="corridor-panel">
                <div className="corridor-panel-head">
                  <ShieldAlert size={22} />
                  <h2>Corridor safety notes</h2>
                </div>
                <ul className="corridor-list">
                  {route.safetyNotes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
                <Link
                  href={`/safety/report?route=${route.slug}`}
                  className="button primary"
                >
                  Report a safety concern <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            <div className="detail-block">
              <span className="kicker">Good to know</span>
              <h2>Frequently asked questions</h2>
              <p className="block-intro">
                Answers specific to the route from {route.from} to {route.to}.
              </p>
              <RouteFaqAccordion faqs={route.faqs} />
            </div>
          </div>

          <aside className="booking-sidebar">
            <span className="badge gold">
              <BadgeCheck size={13} style={{ marginRight: 4 }} />
              {route.crossBorder ? "Cross-border route" : "Domestic route"}
            </span>
            <div className="price-tag">{formatUGX(route.classicFareUGX)}</div>
            <p className="price-note">
              Classic fare, per seat · Premium from{" "}
              {formatUGX(route.premiumFareUGX)}
            </p>

            <div className="sidebar-row">
              <span>
                <Clock3 size={13} style={{ marginRight: 4 }} />
                Duration
              </span>
              <span>{minutesToLabel(route.durationMinutes)}</span>
            </div>
            <div className="sidebar-row">
              <span>
                <MapPin size={13} style={{ marginRight: 4 }} />
                Boarding
              </span>
              <span>{route.fromTerminal}</span>
            </div>
            <div className="sidebar-row">
              <span>Next departure</span>
              <span>
                {nextDeparture ? nextDeparture.time : "Fully booked today"}
              </span>
            </div>

            <a href="#book" className="button primary">
              {nextDeparture
                ? `Book ${nextDeparture.time} departure`
                : "View all departures"}{" "}
              <ArrowRight size={16} />
            </a>

            <div className="sidebar-safety">
              <AlertTriangle size={16} />
              <p>
                Travelling today?{" "}
                <Link href={`/safety/report?route=${route.slug}`}>
                  Report a concern
                </Link>{" "}
                at any point in your trip.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-heading related-heading">
              <div>
                <span className="kicker">Also from Kampala</span>
                <h2>Other routes you might need</h2>
              </div>
              <Link href="/routes" className="arrow-link">
                View all routes <ArrowRight size={16} />
              </Link>
            </div>
            <div className="route-grid">
              {related.map((r) => (
                <RouteCard key={r.slug} route={r} />
              ))}
            </div>
          </div>
        </section>
      )}
    </SiteShell>
  );
}
