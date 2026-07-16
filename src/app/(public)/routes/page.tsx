import type { Metadata } from "next";
import { BusFront, Gauge, MapPinned, Star } from "lucide-react";
import { SiteShell } from "@/components/layouts/SiteShell";
import { RouteExplorer } from "@/components/routes/RouteExplorer";
import { getAllRoutes, getCorridorStats } from "@/lib/data/routes";
import "./routes.css";

export const metadata: Metadata = {
  title: "Routes",
  description:
    "Explore Bus Booking App routes between Kampala and West Nile, including schedules, fares and live safety monitoring.",
};

export default function RoutesPage() {
  const routes = getAllRoutes();
  const stats = getCorridorStats();

  return (
    <SiteShell>
      <section className="network-page-hero">
        <div className="container network-hero-layout">
          <div className="network-hero-copy">
            <span><i /> UGANDA-WIDE LIVE COACH NETWORK</span>
            <h1>One search.<br />Every road ahead.</h1>
            <p>
              Compare live schedules, clear fares and available seats across
              Uganda—then open a route and book in a few confident steps.
            </p>
          </div>
          <div className="network-overview" aria-label="Network overview">
            <div><BusFront size={17} /><span><strong>{stats.totalDepartures}</strong> departures today</span></div>
            <div><MapPinned size={17} /><span><strong>{stats.destinations}</strong> destinations</span></div>
            <div><Gauge size={17} /><span><strong>{stats.avgOnTime}%</strong> on time</span></div>
            <div><Star size={17} /><span><strong>{stats.avgRating}</strong> passenger rating</span></div>
          </div>
        </div>
      </section>

      <section className="network-directory">
        <div className="container">
          <RouteExplorer routes={routes} />
        </div>
      </section>
    </SiteShell>
  );
}
