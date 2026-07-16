"use client";

import { Armchair, CircleGauge, DoorOpen, PlugZap, Snowflake, Sparkles, Wifi } from "lucide-react";

type Props = {
  totalSeats: number;
  busClass: "Classic" | "Premium";
  selected: string[];
  unavailable: string[];
  onChange: (seats: string[]) => void;
  maxSeats?: number;
};

export function SeatSelector({ totalSeats, busClass, selected, unavailable, onChange, maxSeats = 6 }: Props) {
  const columns = busClass === "Premium" ? ["A", "B", "C"] : ["A", "B", "C", "D"];
  const seats = Array.from({ length: totalSeats }, (_, index) => `${columns[index % columns.length]}${Math.floor(index / columns.length) + 1}`);
  const toggle = (seat: string) => {
    if (unavailable.includes(seat)) return;
    if (selected.includes(seat)) onChange(selected.filter((item) => item !== seat));
    else if (selected.length < maxSeats) onChange([...selected, seat]);
  };

  return <div className="interactive-coach-experience">
    <div className="coach-3d-preview">
      <div className="coach-preview-copy"><span><Sparkles /> INTERACTIVE 3D COACH</span><strong>See your coach before you choose.</strong><small>Tap a seat in the cabin map below to reserve your exact position.</small></div>
      <div className="booking-bus-stage" aria-hidden="true">
        <div className="booking-bus-shadow" />
        <div className="booking-bus-3d">
          <div className="booking-bus-windows">{Array.from({ length: 7 }, (_, index) => <i key={index} />)}</div>
          <div className="booking-bus-brand"><Armchair /><b>{busClass}</b><span>SMART COACH</span></div>
          <div className="booking-bus-front"><i /><i /></div>
          <div className="booking-wheel rear"><i /></div><div className="booking-wheel front"><i /></div>
        </div>
      </div>
      <div className="coach-preview-status"><i /><span><b>{totalSeats - unavailable.length}</b> seats currently available</span></div>
    </div>

    <div className="cabin-toolbar">
      <div className="seat-legend"><span><i className="seat-demo available"/>Available</span><span><i className="seat-demo selected"/>Selected</span><span><i className="seat-demo occupied"/>Taken</span></div>
      <span className="cabin-view-label">TOP CABIN VIEW</span>
    </div>
    <div className={`coach-perspective ${busClass.toLowerCase()}`}>
      <div className="coach-shell">
        <div className="coach-ceiling"><i /><i /><i /></div>
        <div className="coach-windscreen"><span/><span/><span/></div>
        <div className="coach-front"><CircleGauge size={22}/><span>Driver · Front of coach</span><DoorOpen size={19}/></div>
        <div className="interior-features"><span><Snowflake/>Climate control</span><span><Wifi/>Wi-Fi</span><span><PlugZap/>USB power</span></div>
        <div className="seat-grid">
          {seats.map((seat, index) => {
            const column = busClass === "Premium" ? index % 3 === 2 ? 4 : index % 3 + 1 : index % 4 === 2 ? 4 : index % 4 === 3 ? 5 : index % 4 + 1;
            const isUnavailable = unavailable.includes(seat);
            const isSelected = selected.includes(seat);
            return <button key={seat} type="button" aria-label={`Seat ${seat}${isUnavailable ? ", unavailable" : isSelected ? ", selected" : ""}`} disabled={isUnavailable} aria-pressed={isSelected} className={`coach-seat ${isSelected ? "selected" : ""}`} onClick={() => toggle(seat)} style={{ gridColumn: column }}><span>{seat}</span><small>{busClass === "Premium" ? "XL" : ""}</small></button>;
          })}
        </div>
        <div className="coach-rear"><span>Emergency exit</span><span>Luggage bay below</span></div>
      </div>
    </div>
    {selected.length >= maxSeats && <p className="inline-note">A single online booking can include up to {maxSeats} passengers.</p>}
  </div>;
}
