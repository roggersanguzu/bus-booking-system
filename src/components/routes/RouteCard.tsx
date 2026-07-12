import Link from "next/link";
import { ArrowRight, BusFront, Clock3, Star, TrendingUp } from "lucide-react";
import type { RouteRecord } from "@/types/route";
import { formatUGX } from "@/lib/data/routes";

export function RouteCard({
  route,
  highlight,
}: {
  route: RouteRecord;
  highlight?: boolean;
}) {
  return (
    <article className="route-card">
      <div className="route-card-top">
        <span className="route-icon">
          <BusFront size={20} />
        </span>
        <span className={highlight ? "badge gold" : "badge"}>
          {highlight ? "Most popular" : `${route.departuresPerDay}x daily`}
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

      <Link href={`/routes/${route.slug}`} className="card-link">
        View schedule &amp; fares <ArrowRight size={16} />
      </Link>
    </article>
  );
}
