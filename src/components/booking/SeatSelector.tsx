"use client";

import { CircleGauge, DoorOpen, PlugZap, Snowflake, Wifi } from "lucide-react";

export function SeatSelector({ totalSeats, busClass, selected, unavailable, onChange, maxSeats = 6 }: { totalSeats: number; busClass: "Classic"|"Premium"; selected: string[]; unavailable: string[]; onChange: (seats: string[]) => void; maxSeats?: number }) {
  const columns = busClass === "Premium" ? ["A", "B", "C"] : ["A", "B", "C", "D"];
  const seats = Array.from({ length: totalSeats }, (_, index) => `${columns[index % columns.length]}${Math.floor(index / columns.length) + 1}`);
  const toggle = (seat: string) => {
    if (unavailable.includes(seat)) return;
    if (selected.includes(seat)) onChange(selected.filter(item => item !== seat));
    else if (selected.length < maxSeats) onChange([...selected, seat]);
  };
  return <div>
    <div className="seat-legend"><span><i className="seat-demo available"/>Available</span><span><i className="seat-demo selected"/>Selected</span><span><i className="seat-demo occupied"/>Taken</span></div>
    <div className={`coach-shell ${busClass.toLowerCase()}`}>
      <div className="coach-windscreen"><span/><span/><span/></div><div className="coach-front"><CircleGauge size={22}/><span>Driver · Front of coach</span><DoorOpen size={19}/></div>
      <div className="interior-features"><span><Snowflake/>Climate control</span><span><Wifi/>Wi-Fi</span><span><PlugZap/>USB power</span></div>
      <div className="seat-grid">
        {seats.map((seat, index) => { const column = busClass === "Premium" ? index % 3 === 2 ? 4 : index % 3 + 1 : index % 4 === 2 ? 4 : index % 4 === 3 ? 5 : index % 4 + 1; return <button key={seat} type="button" aria-label={`Seat ${seat}${unavailable.includes(seat) ? ", unavailable" : selected.includes(seat) ? ", selected" : ""}`} disabled={unavailable.includes(seat)} className={`coach-seat ${selected.includes(seat) ? "selected" : ""}`} onClick={() => toggle(seat)} style={{ gridColumn: column }}>{seat}<small>{busClass === "Premium" ? "XL" : ""}</small></button>; })}
      </div>
      <div className="coach-rear"><span>Emergency exit</span><span>Luggage bay below</span></div>
    </div>
    {selected.length >= maxSeats && <p className="inline-note">A single online booking can include up to {maxSeats} passengers.</p>}
  </div>;
}
