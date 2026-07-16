import Link from "next/link";
import { ArrowRight, BusFront, Clock3, Radio, Star, TrendingUp } from "lucide-react";
import type { RouteRecord } from "@/types/route";
import { formatUGX } from "@/lib/data/routes";

export function RouteCard({
  route,
  highlight,
}: {
  route: RouteRecord;
  highlight?: boolean;
}) {
  const tone = ["forest", "sunrise", "terracotta", "lagoon", "savanna"][
    route.slug.split("").reduce((sum, character) => sum + character.charCodeAt(0), 0) % 5
  ];
  const nextDeparture = route.departures.find((departure) => departure.availableSeats > 0);

  return (
    <Link
      href={`/routes/${route.slug}`}
      className={`route-card network-route-card tone-${tone}`}
      aria-label={`Open live schedules and fares from ${route.from} to ${route.to}`}
    >
      <div className="route-card-top">
        <span className="route-icon">
          <BusFront size={20} />
        </span>
        <span className={highlight ? "badge gold" : "badge live-route-badge"}>
          {highlight ? "Most booked" : <><i /> {route.departuresPerDay} daily</>}
        </span>
      </div>

      <div className="route-points">
        <div>
          <strong>{route.from}</strong>
          <small>{route.fromTerminal}</small>
        </div>
        <div className="route-line">
          <span />
          <BusFront size={18} />
          <span />
        </div>
        <div>
          <strong>{route.to}</strong>
          <small>{route.toTerminal}</small>
        </div>
      </div>

      <div className="route-meta">
        <span>
          <Clock3 size={15} /> {route.durationLabel}
        </span>
        <strong>{formatUGX(route.classicFareUGX)}</strong>
      </div>

      <div className="route-card-stats">
        <span>
          <Star size={13} /> {route.rating.toFixed(1)}
        </span>
        <span>
          <TrendingUp size={13} /> {route.onTimePerformance}% on time
        </span>
        {route.crossBorder ? <span className="route-tag">Cross-border</span> : null}
      </div>

      <div className="route-card-action">
        <span><Radio size={12} /> {nextDeparture?.availableSeats ?? 0} seats · {nextDeparture?.time ?? "Check time"}</span>
        <b>Open route <ArrowRight size={14} /></b>
      </div>
    </Link>
  );
}
