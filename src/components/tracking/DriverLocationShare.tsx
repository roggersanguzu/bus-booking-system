"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BatteryCharging, BusFront, CheckCircle2, LocateFixed, MapPin, Radio, Share2, ShieldCheck, Smartphone, Square, WifiOff } from "lucide-react";

type Assignment = {
  id: string; externalId: string; route: string; from?: string; to?: string;
  departureTime: string; status: string; busPlate: string; fleetNumber: string;
  busClass: string; assignmentRole: string; claimable: boolean;
  sharing: { id: string; trackingCode: string; lastPingAt: string | null } | null;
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
  const [trackingCode, setTrackingCode] = useState("");
  const [shareNotice, setShareNotice] = useState("");
  const watchId = useRef<number | null>(null);
  const heartbeatId = useRef<number | null>(null);
  const sessionId = useRef<string | null>(null);
  const sending = useRef(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/driver/tracking", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to load departures");
      setAssignments(data.assignments);
      setDriverName(data.driver.name);
      setSelected((current) => current || data.assignments[0]?.id || "");
      setTrackingCode(data.assignments.find((item: Assignment) => item.sharing)?.sharing?.trackingCode || "");
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to load departures");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);
  useEffect(() => () => {
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    if (heartbeatId.current !== null) window.clearInterval(heartbeatId.current);
  }, []);

  async function transmit(position: GeolocationPosition) {
    if (!sessionId.current || sending.current) return;
    sending.current = true;
    try {
      const response = await fetch("/api/driver/tracking/location", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          trackingSessionId: sessionId.current,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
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
    } finally {
      sending.current = false;
    }
  }

  function locateOnce() {
    return new Promise<GeolocationPosition>((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true, timeout: 20_000, maximumAge: 0,
    }));
  }

  const assignment = assignments.find((item) => item.id === selected);

  async function start() {
    if (!selected) return;
    if (!window.isSecureContext && location.hostname !== "localhost") {
      setMessage("Phone location requires HTTPS. Open the secure version of this app.");
      return;
    }
    if (!navigator.geolocation) {
      setMessage("This phone does not provide browser location services.");
      return;
    }
    setConnecting(true);
    setMessage("");
    try {
      const firstPosition = await locateOnce();
      const response = await fetch("/api/driver/tracking", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          scheduleId: selected,
          claimUnassigned: Boolean(assignment?.claimable),
          deviceLabel: navigator.userAgent,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to connect this phone");
      sessionId.current = data.sharing.id;
      setTrackingCode(data.sharing.trackingCode);
      setAssignments((current) => current.map((item) => item.id === selected
        ? { ...item, claimable: false, assignmentRole: "Primary driver" }
        : item));
      setSharing(true);
      await transmit(firstPosition);
      watchId.current = navigator.geolocation.watchPosition(
        (position) => void transmit(position),
        (error) => setMessage(error.code === 1
          ? "Location permission was turned off. Enable it to continue tracking."
          : "Waiting for a reliable GPS signal…"),
        { enableHighAccuracy: true, timeout: 20_000, maximumAge: 5_000 },
      );
      heartbeatId.current = window.setInterval(() => {
        navigator.geolocation.getCurrentPosition(
          (position) => void transmit(position),
          () => undefined,
          { enableHighAccuracy: true, timeout: 20_000, maximumAge: 5_000 },
        );
      }, 10_000);
    } catch (error) {
      const geoError = error as GeolocationPositionError;
      setMessage(geoError?.code === 1
        ? "Location permission was denied. Allow precise location and try again."
        : error instanceof Error ? error.message : "Unable to connect this phone");
    } finally {
      setConnecting(false);
    }
  }

  async function stop() {
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    if (heartbeatId.current !== null) window.clearInterval(heartbeatId.current);
    watchId.current = null;
    heartbeatId.current = null;
    await fetch("/api/driver/tracking", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ trackingSessionId: sessionId.current }),
    });
    sessionId.current = null;
    setSharing(false);
    setLastPing(null);
    setAccuracy(null);
    setTrackingCode("");
    setShareNotice("");
  }

  async function shareWithFamily() {
    if (!trackingCode) return;
    const url = `${window.location.origin}/tracking/${encodeURIComponent(trackingCode)}`;
    if (navigator.share) {
      await navigator.share({ title: "Track my Nile Star coach", text: `Live bus tracking code: ${trackingCode}`, url }).catch(() => undefined);
      return;
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${trackingCode} — ${url}`);
      setShareNotice("Tracking code and link copied");
    }
  }

  return <div className="driver-tracking-grid">
    <section className={`driver-phone-card ${sharing ? "is-sharing" : ""}`}>
      <header><span><Smartphone /> DRIVER PHONE LINK</span><strong>{sharing ? <><i /> TRANSMITTING</> : "READY TO CONNECT"}</strong></header>
      <div className="driver-phone-screen">
        {trackingCode && <div className="phone-family-code"><span><small>FAMILY TRACKING CODE</small><strong>{trackingCode}</strong><em>{shareNotice || "Share this while GPS is connected"}</em></span><button type="button" onClick={shareWithFamily}><Share2 /> Share</button></div>}
        <div className="phone-signal"><Radio /><span><b>{sharing ? "Live GPS connected" : "Location sharing off"}</b><small>{sharing ? "Operations and booked passengers can see the coach position" : "Only begins after you grant permission"}</small></span></div>
        {assignment ? <div className="phone-assignment"><BusFront /><span><small>SELECTED COACH</small><strong>{assignment.busPlate}</strong><em>{assignment.from} → {assignment.to} · {assignment.departureTime}</em></span></div> : <div className="phone-empty">No active departure selected</div>}
        <div className="phone-telemetry"><span><MapPin /><b>{accuracy ? `±${accuracy} m` : "—"}</b><small>GPS accuracy</small></span><span><BatteryCharging /><b>{lastPing ? "Online" : "Standby"}</b><small>Phone signal</small></span></div>
        {lastPing && <p>Last secured update {new Date(lastPing).toLocaleTimeString("en-UG", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</p>}
      </div>
    </section>
    <section className="dash-card driver-connect-panel">
      <header><div><span>YOUR DEPARTURE</span><h2>Connect this phone to the coach</h2><p>Welcome {driverName || "driver"}. Select today&apos;s coach, grant precise location, and keep this page open during the journey.</p></div><ShieldCheck /></header>
      <div className="driver-connect-body">
        {loading ? <p>Checking today&apos;s departures…</p> : assignments.length
          ? <div className="driver-assignment-list">{assignments.map((item) => <button disabled={sharing} className={`${selected === item.id ? "active" : ""} ${item.claimable ? "claimable" : ""}`} key={item.id} onClick={() => setSelected(item.id)}><i><BusFront /></i><span><b>{item.from} → {item.to}</b><small>{item.busPlate} · {item.assignmentRole} · {item.departureTime}</small></span><em>{item.claimable ? "Claim & connect" : item.status}</em></button>)}</div>
          : <div className="driver-no-assignment"><WifiOff /><h3>No trackable coach today</h3><p>There are no assigned or unassigned active departures available for this driver phone.</p></div>}
        {assignment?.claimable && !sharing && <div className="driver-claim-notice"><ShieldCheck/><span><b>This departure is not assigned yet</b><small>Connecting will securely claim it as your primary assignment before GPS sharing starts.</small></span></div>}
        <div className="tracking-consent"><CheckCircle2 /><span><b>Driver-controlled and consent based</b><small>The app records coordinates only after you press Connect. Press Stop sharing at the destination or whenever operations ends the assignment.</small></span></div>
        {message && <p className="entity-error">{message}</p>}
        {sharing
          ? <button className="button stop-sharing" onClick={stop}><Square /> Stop sharing</button>
          : <button className="button primary" disabled={!selected || connecting} onClick={start}><LocateFixed /> {connecting ? "Requesting precise location…" : assignment?.claimable ? "Claim coach & share live location" : "Connect phone & share live location"}</button>}
      </div>
    </section>
  </div>;
}
