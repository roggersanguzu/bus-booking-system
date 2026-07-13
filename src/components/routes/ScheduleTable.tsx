"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Radio } from "lucide-react";
import type { Departure } from "@/types/route";
import { formatUGX } from "@/lib/data/routes";

function seatPillState(available: number, total: number): "available" | "low" | "soldout" {
  if (available <= 0) return "soldout";
  if (available / total <= 0.2) return "low";
  return "available";
}

export function ScheduleTable({
  routeSlug,
  departures,
  classicFareUGX,
  premiumFareUGX,
}: {
  routeSlug: string;
  departures: Departure[];
  classicFareUGX: number;
  premiumFareUGX: number;
}) {
  const router = useRouter();
  const [liveDepartures, setLiveDepartures] = useState(departures);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveDepartures((current) =>
        current.map((d) => {
          if (d.availableSeats <= 0) return d;
          const shouldDrop = Math.random() < 0.18;
          return shouldDrop ? { ...d, availableSeats: d.availableSeats - 1 } : d;
        }),
      );
    }, 9000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="schedule-table-wrap">
      <div className="schedule-table-head">
        <span className="live-indicator">
          <Radio size={12} /> Live seat availability
        </span>
      </div>
      <table className="schedule-table">
        <thead>
          <tr>
            <th>Departure</th>
            <th>Class</th>
            <th>Coach</th>
            <th>Fare</th>
            <th>Seats</th>
            <th aria-hidden="true" />
          </tr>
        </thead>
        <tbody>
          {liveDepartures.map((departure) => {
            const state = seatPillState(departure.availableSeats, departure.totalSeats);
            const fare = departure.busClass === "Premium" ? premiumFareUGX : classicFareUGX;
            const soldOut = state === "soldout";
            return (
              <tr key={departure.id} className={soldOut?"sold-out-row":"clickable-schedule"} role={!soldOut?"link":undefined} tabIndex={!soldOut?0:undefined} onClick={()=>!soldOut&&router.push(`/booking/${departure.id}?route=${routeSlug}&class=${departure.busClass.toLowerCase()}`)} onKeyDown={event=>{if(!soldOut&&(event.key==="Enter"||event.key===" "))router.push(`/booking/${departure.id}?route=${routeSlug}&class=${departure.busClass.toLowerCase()}`)}}>
                <td className="mono">{departure.time}</td>
                <td>{departure.busClass}</td>
                <td className="mono muted-cell">{departure.busPlate}</td>
                <td>{formatUGX(fare)}</td>
                <td>
                  <span className={`seat-pill ${state}`} aria-live="polite">
                    {soldOut ? "Sold out" : `${departure.availableSeats} left`}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="button primary schedule-select"
                    disabled={soldOut}
                    onClick={(event) => {event.stopPropagation();
                      router.push(
                        `/booking/${departure.id}?route=${routeSlug}&class=${departure.busClass.toLowerCase()}`,
                      );}}
                  >
                    {soldOut ? "Unavailable" : "Select"} <ArrowRight size={14} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
