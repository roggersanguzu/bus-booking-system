import { AlertTriangle, Flag, MapPin } from "lucide-react";
import type { RouteRecord } from "@/types/route";
import { minutesToLabel } from "@/lib/data/routes";

export function RouteMap({ route }: { route: RouteRecord }) {
  return (
    <div className="journey-timeline">
      <div className="timeline">
        {route.stops.map((stop) => (
          <div className="timeline-item" key={stop.id}>
            <div className={`timeline-marker${stop.kind === "risk" ? " risk" : ""}`}>
              {stop.kind === "origin" || stop.kind === "destination" ? (
                <Flag size={16} />
              ) : stop.kind === "risk" ? (
                <AlertTriangle size={16} />
              ) : (
                <MapPin size={16} />
              )}
              <span>{stop.offsetMinutes === 0 ? "Departs" : `+${minutesToLabel(stop.offsetMinutes)}`}</span>
            </div>
            <div className="timeline-body">
              <h3>{stop.name}</h3>
              {stop.kind === "risk" ? (
                <p className="risk-note">
                  <AlertTriangle size={13} /> {stop.riskNote}
                </p>
              ) : (
                <p>
                  {stop.kind === "origin"
                    ? "Boarding point — arrive 30 minutes early."
                    : stop.kind === "destination"
                      ? "Final stop for this route."
                      : "Scheduled stop, brief boarding window only."}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
