import type { Metadata } from "next";
import { BusFront, Gauge, MapPinned, Star } from "lucide-react";
import { SiteShell } from "@/components/layouts/SiteShell";
import { RouteExplorer } from "@/components/routes/RouteExplorer";
import { getAllRoutes, getCorridorStats } from "@/lib/data/routes";
import "./routes.css";

export const metadata: Metadata = {
  title: "Routes",
  description:
    "Explore Nile Star Coaches routes between Kampala and West Nile, including schedules, fares and live safety monitoring.",
};

export default function RoutesPage() {
  const routes = getAllRoutes();
  const stats = getCorridorStats();

  return (
    <SiteShell>
      <section className="page-hero">
        <div className="container">
          <span>Kampala ⇄ West Nile network</span>
          <h1>Every route we run, one page.</h1>
          <p>
            Compare schedules, fares and safety coverage across the whole Nile
            Star network before you book, from the flagship Arua trunk route
            to the border-adjacent branches.
          </p>
        </div>
      </section>

      <section>
        <div className="container">
          <RouteExplorer routes={routes} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="stats-band">
            <div className="stat-cell">
              <span className="stat-icon">
                <BusFront size={18} />
              </span>
              <strong>{stats.totalDepartures}</strong>
              <span className="stat-label">Daily departures across the network</span>
            </div>
            <div className="stat-cell">
              <span className="stat-icon">
                <MapPinned size={18} />
              </span>
              <strong>{stats.destinations}</strong>
              <span className="stat-label">Destinations served from Kampala</span>
            </div>
            <div className="stat-cell">
              <span className="stat-icon">
                <Gauge size={18} />
              </span>
              <strong>{stats.avgOnTime}%</strong>
              <span className="stat-label">Average on-time performance</span>
            </div>
            <div className="stat-cell">
              <span className="stat-icon">
                <Star size={18} />
              </span>
              <strong>{stats.avgRating}</strong>
              <span className="stat-label">Average passenger rating</span>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
