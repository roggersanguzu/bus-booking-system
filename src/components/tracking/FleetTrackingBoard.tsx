"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BusFront, Clock3, Gauge, LocateFixed, Radio, RefreshCw, Smartphone } from "lucide-react";

type Vehicle = {
  scheduleId: string; busPlate: string; latitude: number; longitude: number;
  speedKph: number; heading: number; accuracyMeters?: number; lastUpdated: string;
  fresh: boolean; source: string; route: string; from?: string; to?: string;
  driver: string; departureTime?: string; status: string;
};

const position = (latitude: number, longitude: number) => ({
  left: `${Math.max(4, Math.min(96, ((longitude - 29.4) / 5.4) * 100))}%`,
  top: `${Math.max(5, Math.min(94, ((4.3 - latitude) / 5.8) * 100))}%`,
});

export function FleetTrackingBoard() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const response = await fetch("/api/fleet-tracking", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to load fleet locations");
      setVehicles(data.vehicles); setUpdatedAt(data.generatedAt); setError("");
      setSelected((current) => current || data.vehicles[0]?.scheduleId || "");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to load fleet locations"); }
    finally { setRefreshing(false); }
  }, []);
  useEffect(() => { void load(); const timer = window.setInterval(load, 10_000); return () => window.clearInterval(timer); }, [load]);
  const active = vehicles.find((item) => item.scheduleId === selected) || vehicles[0];

  return <div className="fleet-tracking-board">
    <section className="fleet-live-map">
      <header><span><i /> LIVE UGANDA FLEET</span><div>{vehicles.filter((item) => item.fresh).length} transmitting now</div></header>
      <div className="uganda-map-stage">
        <div className="map-grid-lines" />
        <span className="map-label kampala">Kampala</span><span className="map-label north">Northern Uganda</span><span className="map-label west">Western Uganda</span><span className="map-label east">Eastern Uganda</span>
        {vehicles.map((vehicle) => <button type="button" onClick={() => setSelected(vehicle.scheduleId)} aria-label={`View ${vehicle.busPlate}`} className={`fleet-map-bus ${vehicle.fresh ? "live" : "stale"} ${active?.scheduleId === vehicle.scheduleId ? "selected" : ""}`} style={position(vehicle.latitude, vehicle.longitude)} key={vehicle.scheduleId}><i /><BusFront /><span>{vehicle.busPlate}</span></button>)}
        {!vehicles.length && <div className="fleet-map-empty"><LocateFixed /><h3>Waiting for a driver phone</h3><p>A coach appears here as soon as an assigned driver connects and permits location sharing.</p></div>}
      </div>
      <footer><span><Radio /> Driver phone GPS</span><span><Clock3 /> Refreshes every 10 seconds</span><button onClick={load} disabled={refreshing}><RefreshCw className={refreshing ? "spin" : ""} /> Refresh now</button></footer>
    </section>
    <aside className="fleet-vehicle-panel">
      <header><div><span>ACTIVE SIGNALS</span><h2>Coach telemetry</h2></div><b>{vehicles.length}</b></header>
      {error && <p className="entity-error">{error}</p>}
      {active ? <div className="selected-vehicle">
        <div className="vehicle-title"><i><BusFront /></i><span><strong>{active.busPlate}</strong><small>{active.from || "Route"} → {active.to || active.route}</small></span><em className={active.fresh ? "live" : "stale"}>{active.fresh ? "Live" : "Signal delayed"}</em></div>
        <dl><div><dt><Gauge /> Speed</dt><dd>{Math.round(active.speedKph)} km/h</dd></div><div><dt><LocateFixed /> Accuracy</dt><dd>±{Math.round(active.accuracyMeters || 0)} m</dd></div><div><dt><Smartphone /> Source</dt><dd>Driver phone</dd></div><div><dt><Clock3 /> Last update</dt><dd>{new Date(active.lastUpdated).toLocaleTimeString("en-UG", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</dd></div></dl>
        <div className="vehicle-crew"><span><small>DRIVER</small><b>{active.driver}</b></span><span><small>SCHEDULE</small><b>{active.scheduleId}</b></span></div>
        <Link className="button primary" href={`/tracking/${encodeURIComponent(active.busPlate)}?date=${new Date().toISOString().slice(0, 10)}&scheduleId=${encodeURIComponent(active.scheduleId)}`}>Open passenger view</Link>
      </div> : <div className="fleet-side-empty"><Smartphone /><p>No phones have transmitted during the last 30 minutes.</p></div>}
      <div className="fleet-signal-list">{vehicles.map((vehicle) => <button onClick={() => setSelected(vehicle.scheduleId)} className={active?.scheduleId === vehicle.scheduleId ? "active" : ""} key={vehicle.scheduleId}><i className={vehicle.fresh ? "live" : "stale"} /><span><b>{vehicle.busPlate}</b><small>{vehicle.from} → {vehicle.to}</small></span><em>{Math.round(vehicle.speedKph)} km/h</em></button>)}</div>
      {updatedAt && <small className="fleet-updated">Control board updated {new Date(updatedAt).toLocaleTimeString("en-UG")}</small>}
    </aside>
  </div>;
}
