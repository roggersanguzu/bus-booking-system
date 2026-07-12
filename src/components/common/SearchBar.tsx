"use client";

import { ArrowRight, CalendarDays, MapPin, RefreshCw } from "lucide-react";
import { useState } from "react";
import { getDefaultTravelDate } from "@/lib/booking/catalog";

const cities = ["Kampala", "Arua", "Koboko", "Yumbe", "Paidha"];

export function SearchBar({ initialFrom = "Kampala", initialTo = "Arua", initialDate = getDefaultTravelDate(), compact = false }: { initialFrom?: string; initialTo?: string; initialDate?: string; compact?: boolean }) {
  const [from, setFrom] = useState(initialFrom); const [to, setTo] = useState(initialTo);
  return <form className={`functional-search ${compact ? "compact" : ""}`} action="/search"><label><span>FROM</span><div><MapPin/><select name="from" value={from} onChange={e => setFrom(e.target.value)}>{cities.map(city => <option key={city}>{city}</option>)}</select></div></label><button type="button" className="search-swap" aria-label="Swap departure and destination" onClick={() => { setFrom(to); setTo(from); }}><RefreshCw/></button><label><span>TO</span><div><MapPin/><select name="to" value={to} onChange={e => setTo(e.target.value)}>{cities.map(city => <option key={city}>{city}</option>)}</select></div></label><label><span>TRAVEL DATE</span><div><CalendarDays/><input name="date" type="date" defaultValue={initialDate} min={new Date().toISOString().slice(0,10)}/></div></label><button className="button primary">Search trips <ArrowRight/></button></form>;
}
