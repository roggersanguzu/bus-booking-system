"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BusFront, Clock3, Gauge, LocateFixed, Radio, RefreshCw } from "lucide-react";
import type { PublicLiveBus } from "@/services/live-buses.service";

export function PublicLiveBuses({ initialBuses }: { initialBuses: PublicLiveBus[] }) {
  const [buses, setBuses] = useState(initialBuses);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const response = await fetch("/api/live-buses", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to refresh live buses");
      setBuses(data.buses);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to refresh live buses");
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setInterval(load, 10_000);
    return () => window.clearInterval(timer);
  }, [load]);

  return <>
    <div className="public-live-toolbar"><span><i /> {buses.filter((bus) => bus.fresh).length} transmitting now</span><button onClick={load} disabled={refreshing}><RefreshCw className={refreshing ? "spin" : ""}/> Refresh</button></div>
    {error && <p className="public-live-error">{error}</p>}
    {buses.length ? <div className="public-live-grid">{buses.map((bus) => <article className="public-live-card" key={bus.trackingCode}>
      <header><i><BusFront/></i><span><small>COACH</small><strong>{bus.busPlate}</strong></span><em className={bus.fresh ? "fresh" : "delayed"}><Radio/>{bus.fresh ? "Live" : "Signal delayed"}</em></header>
      <div className="public-live-route"><span><small>FROM</small><b>{bus.from}</b></span><i/><span><small>TO</small><b>{bus.to}</b></span></div>
      <dl><div><dt><Clock3/> Departure</dt><dd>{bus.departureTime}</dd></div><div><dt><Gauge/> Speed</dt><dd>{Math.round(bus.speedKph)} km/h</dd></div><div><dt><LocateFixed/> Last phone update</dt><dd>{bus.lastUpdated ? new Date(bus.lastUpdated).toLocaleTimeString("en-UG", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "Connecting"}</dd></div></dl>
      <div className="public-code-row"><span><small>PUBLIC TRACKING CODE</small><strong>{bus.trackingCode}</strong></span><Link href={`/tracking/${encodeURIComponent(bus.trackingCode)}`}>Track on map</Link></div>
    </article>)}</div> : <div className="public-live-empty"><BusFront/><h2>No buses are transmitting right now</h2><p>A coach appears here after its driver connects a phone and starts sharing GPS.</p></div>}
  </>;
}
