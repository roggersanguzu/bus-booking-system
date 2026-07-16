"use client";

import { Armchair, ArrowDownUp, ArrowLeftRight, ArrowRight, CalendarDays, MapPin, SlidersHorizontal, UsersRound } from "lucide-react";
import { useState } from "react";
import { ugandaDestinations } from "@/lib/data/routes";

const cities = ["Kampala", ...ugandaDestinations];

export function SearchBar({ initialFrom = "Kampala", initialTo = "Arua", initialDate, minDate, compact = false }: { initialFrom?: string; initialTo?: string; initialDate: string; minDate: string; compact?: boolean }) {
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  return <form className={`functional-search ${compact ? "compact" : ""}`} action="/search">
    <label><span>FROM</span><div><MapPin/><select name="from" value={from} onChange={(event) => setFrom(event.target.value)}>{cities.map((city) => <option key={city}>{city}</option>)}</select></div></label>
    <button type="button" className="search-swap" aria-label="Swap departure and destination" title="Swap departure and destination" onClick={() => { setFrom(to); setTo(from); }}><ArrowLeftRight className="swap-horizontal"/><ArrowDownUp className="swap-vertical"/></button>
    <label><span>TO</span><div><MapPin/><select name="to" value={to} onChange={(event) => setTo(event.target.value)}>{cities.map((city) => <option key={city}>{city}</option>)}</select></div></label>
    <label><span>TRAVEL DATE</span><div><CalendarDays/><input suppressHydrationWarning name="date" type="date" defaultValue={initialDate} min={minDate}/></div></label>
    <button className="button primary">Search trips <ArrowRight/></button>
    <details className="advanced-search-options">
      <summary><SlidersHorizontal/> Advanced search <span>Passengers, class and time</span></summary>
      <div>
        <label><span>PASSENGERS</span><div><UsersRound/><select name="passengers" defaultValue="1"><option value="1">1 passenger</option><option value="2">2 passengers</option><option value="3">3 passengers</option><option value="4">4 passengers</option><option value="5">5 passengers</option><option value="6">6 passengers</option></select></div></label>
        <label><span>COACH CLASS</span><div><Armchair/><select name="class" defaultValue="any"><option value="any">Any class</option><option value="classic">Classic</option><option value="premium">Premium</option></select></div></label>
        <label><span>DEPARTURE TIME</span><div><CalendarDays/><select name="time" defaultValue="any"><option value="any">Any time</option><option value="morning">Morning · before 12:00</option><option value="afternoon">Afternoon · 12:00–17:00</option><option value="evening">Evening · after 17:00</option></select></div></label>
      </div>
    </details>
  </form>;
}
