"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BatteryCharging, BusFront, CheckCircle2, LocateFixed, MapPin, Radio, ShieldCheck, Smartphone, Square, WifiOff } from "lucide-react";

type Assignment = {
  id: string; externalId: string; route: string; from?: string; to?: string;
  departureTime: string; status: string; busPlate: string; fleetNumber: string;
  busClass: string; assignmentRole: string; sharing: { id: string; lastPingAt: string | null } | null;
};

export function DriverLocationShare() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selected, setSelected] = useState("");
  const [driverName, setDriverName] = useState("");
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [message, setMessage] = useState("");
  const [lastPing, setLastPing] = useState<string | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const watchId = useRef<number | null>(null);
  const sessionId = useRef<string | null>(null);
  const sending = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    const response = await fetch("/api/driver/tracking", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) setMessage(data.error || "Unable to load assignments");
    else {
      setAssignments(data.assignments);
      setDriverName(data.driver.name);
      setSelected((current) => current || data.assignments[0]?.id || "");
    }
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => () => { if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current); }, []);

  async function transmit(position: GeolocationPosition) {
    if (!sessionId.current || sending.current) return;
    sending.current = true;
    try {
      const response = await fetch("/api/driver/tracking/location", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({
          trackingSessionId: sessionId.current,
          latitude: position.coords.latitude, longitude: position.coords.longitude,
          accuracyMeters: position.coords.accuracy,
          speedKph: Math.max(0, (position.coords.speed || 0) * 3.6),
          heading: position.coords.heading || 0,
          recordedAt: new Date(position.timestamp).toISOString(),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Location rejected");
      if (data.accepted) {
        setLastPing(data.recordedAt);
        setAccuracy(Math.round(position.coords.accuracy));
        setMessage("");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to transmit location");
    } finally { sending.current = false; }
  }

  function locateOnce() {
    return new Promise<GeolocationPosition>((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 20_000, maximumAge: 0 }));
  }

  async function start() {
    if (!selected) return;
    if (!window.isSecureContext && location.hostname !== "localhost") {
      setMessage("Phone location requires HTTPS. Open the secure version of this app."); return;
    }
    if (!navigator.geolocation) { setMessage("This phone does not provide browser location services."); return; }
    setConnecting(true); setMessage("");
    try {
      const firstPosition = await locateOnce();
      const response = await fetch("/api/driver/tracking", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ scheduleId: selected, deviceLabel: navigator.userAgent }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to connect this phone");
      sessionId.current = data.sharing.id;
      setSharing(true);
      await transmit(firstPosition);
      watchId.current = navigator.geolocation.watchPosition(
        (position) => void transmit(position),
        (error) => setMessage(error.code === 1 ? "Location permission was turned off. Enable it to continue tracking." : "Waiting for a reliable GPS signal…"),
        { enableHighAccuracy: true, timeout: 20_000, maximumAge: 5_000 },
      );
    } catch (error) {
      const geoError = error as GeolocationPositionError;
      setMessage(geoError?.code === 1 ? "Location permission was denied. Allow precise location and try again." : error instanceof Error ? error.message : "Unable to connect this phone");
    } finally { setConnecting(false); }
  }

  async function stop() {
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    watchId.current = null;
    await fetch("/api/driver/tracking", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ trackingSessionId: sessionId.current }) });
    sessionId.current = null; setSharing(false); setLastPing(null); setAccuracy(null);
  }

  const assignment = assignments.find((item) => item.id === selected);
  return <div className="driver-tracking-grid">
    <section className={`driver-phone-card ${sharing ? "is-sharing" : ""}`}>
      <header><span><Smartphone /> DRIVER PHONE LINK</span><strong>{sharing ? <><i /> TRANSMITTING</> : "READY TO CONNECT"}</strong></header>
      <div className="driver-phone-screen">
        <div className="phone-signal"><Radio /><span><b>{sharing ? "Live GPS connected" : "Location sharing off"}</b><small>{sharing ? "Operations and booked passengers can see the coach position" : "Only begins after you grant permission"}</small></span></div>
        {assignment ? <div className="phone-assignment"><BusFront /><span><small>ASSIGNED COACH</small><strong>{assignment.busPlate}</strong><em>{assignment.from} → {assignment.to} · {assignment.departureTime}</em></span></div> : <div className="phone-empty">No active departure selected</div>}
        <div className="phone-telemetry"><span><MapPin /><b>{accuracy ? `±${accuracy} m` : "—"}</b><small>GPS accuracy</small></span><span><BatteryCharging /><b>{lastPing ? "Online" : "Standby"}</b><small>Phone signal</small></span></div>
        {lastPing && <p>Last secured update {new Date(lastPing).toLocaleTimeString("en-UG", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</p>}
      </div>
    </section>
    <section className="dash-card driver-connect-panel">
      <header><div><span>YOUR ASSIGNMENT</span><h2>Connect this phone to the coach</h2><p>Welcome {driverName || "driver"}. Select the departure you are operating, grant precise location, and keep this page open during the journey.</p></div><ShieldCheck /></header>
      <div className="driver-connect-body">
        {loading ? <p>Checking assigned departures…</p> : assignments.length ? <div className="driver-assignment-list">{assignments.map((item) => <button disabled={sharing} className={selected === item.id ? "active" : ""} key={item.id} onClick={() => setSelected(item.id)}><i><BusFront /></i><span><b>{item.from} → {item.to}</b><small>{item.busPlate} · {item.assignmentRole} · {item.departureTime}</small></span><em>{item.status}</em></button>)}</div> : <div className="driver-no-assignment"><WifiOff /><h3>No active coach assignment</h3><p>Operations must assign your driver record to a scheduled departure before this phone can transmit a bus location.</p></div>}
        <div className="tracking-consent"><CheckCircle2 /><span><b>Driver-controlled and consent based</b><small>The app records coordinates only after you press Connect. Press Stop sharing at the destination or whenever operations ends the assignment.</small></span></div>
        {message && <p className="entity-error">{message}</p>}
        {sharing ? <button className="button stop-sharing" onClick={stop}><Square /> Stop sharing</button> : <button className="button primary" disabled={!selected || connecting} onClick={start}><LocateFixed /> {connecting ? "Requesting precise location…" : "Connect phone & share live location"}</button>}
      </div>
    </section>
  </div>;
}
