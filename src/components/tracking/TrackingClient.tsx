"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BusFront,
  Clock3,
  Gauge,
  LocateFixed,
  MapPin,
  Radio,
  ShieldAlert,
} from "lucide-react";
import type { RouteRecord } from "@/types/route";
import type { BookingTrip } from "@/types/booking";
import type { TrackingSnapshot } from "@/services/tracking.service";
import { googleMapsEmbedUrl, googleMapsOpenUrl } from "@/lib/google-maps";

const statusLabels = {
  scheduled: "Scheduled",
  boarding: "Now boarding",
  in_transit: "In transit",
  arrived: "Arrived",
};

export function TrackingClient({
  trip,
  route,
  bookingReference,
  trackingCode,
}: {
  trip: BookingTrip;
  route: RouteRecord;
  bookingReference?: string;
  trackingCode?: string;
}) {
  const [snapshot, setSnapshot] = useState<TrackingSnapshot | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    const endpoint = trackingCode
      ? `/api/tracking/${encodeURIComponent(trackingCode)}?date=${trip.travelDate}`
      : `/api/tracking/${encodeURIComponent(trip.busPlate)}?date=${trip.travelDate}&scheduleId=${encodeURIComponent(trip.scheduleId)}`;
    const update = () =>
      fetch(endpoint)
        .then((r) => r.json())
        .then((data) => {
          if (active) {
            if (data.tracking) setSnapshot(data.tracking);
            else setError(data.error);
          }
        })
        .catch(
          () => active && setError("Live tracking is temporarily unavailable"),
        );
    void update();
    const timer = setInterval(update, 10_000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [trackingCode, trip.busPlate, trip.travelDate, trip.scheduleId]);
  const progress = snapshot?.progress || 0;
  const googleMapUrl = snapshot?.source === "gps"
    ? googleMapsEmbedUrl(snapshot.latitude, snapshot.longitude)
    : null;
  const markerPosition =
    snapshot?.source === "gps"
      ? {
          left: `${Math.max(5, Math.min(95, ((snapshot.longitude - 29.4) / 5.4) * 100))}%`,
          top: `${Math.max(7, Math.min(93, ((4.3 - snapshot.latitude) / 5.8) * 100))}%`,
        }
      : { left: `${12 + progress * 73}%`, top: `${75 - progress * 52}%` };
  return (
    <main className="tracking-page">
      <div className="container">
        <div className="tracking-head">
          <div>
            <span className="live-pill">
              <Radio /> LIVE JOURNEY
            </span>
            <h1>
              {trip.from} <span>→</span> {trip.to}
            </h1>
            <p>
              {trip.busPlate} · {trip.busClass} coach · Departure{" "}
              {trip.departureTime}
            </p>
            {trackingCode && <div className="family-tracking-code"><small>FAMILY TRACKING CODE</small><strong>{trackingCode}</strong><span>Live while the driver is connected</span></div>}
          </div>
          <div className="tracking-status">
            <small>TRIP STATUS</small>
            <strong>
              {snapshot ? statusLabels[snapshot.status] : "Connecting…"}
            </strong>
            <span>
              {snapshot?.source === "gps"
                ? "Driver phone · Live GPS"
                : "Schedule estimate"}
            </span>
          </div>
        </div>
        {error && <p className="booking-error">{error}</p>}
        <div className="tracking-layout">
          <section className="live-map-card">
            <div
              className={`map-grid ${googleMapUrl ? "has-google-map" : ""}`}
              aria-label={`Coach location latitude ${snapshot?.latitude.toFixed(4)}, longitude ${snapshot?.longitude.toFixed(4)}`}
            >
              {googleMapUrl && <iframe className="connected-google-map" title={`Live Google Map for coach ${trip.busPlate}`} src={googleMapUrl} loading="eager" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />}
              <div className="map-road road-one" />
              <div className="map-road road-two" />
              <span className="map-city kampala">{route.from}</span>
              <span className="map-city arua">{route.to}</span>
              <span
                className={`bus-marker ${snapshot?.source === "gps" ? "phone-gps" : "estimated"}`}
                style={markerPosition}
              >
                <i />
                <BusFront />
              </span>
              <div className="coordinates">
                <LocateFixed />{" "}
                {snapshot
                  ? `${snapshot.latitude.toFixed(5)}, ${snapshot.longitude.toFixed(5)}`
                  : "Locating coach..."}
              </div>
              {snapshot?.source === "gps" && <a className="open-google-map" href={googleMapsOpenUrl(snapshot.latitude, snapshot.longitude)} target="_blank" rel="noreferrer">Open in Google Maps</a>}
            </div>
            <div className="telemetry">
              <div>
                <Gauge />
                <span>
                  <small>Current speed</small>
                  <strong>{snapshot?.speedKph || 0} km/h</strong>
                </span>
              </div>
              <div>
                <MapPin />
                <span>
                  <small>Next checkpoint</small>
                  <strong>{snapshot?.nextStop || "Loading..."}</strong>
                </span>
              </div>
              <div>
                <Clock3 />
                <span>
                  <small>Last position</small>
                  <strong>
                    {snapshot
                      ? new Date(snapshot.lastUpdated).toLocaleTimeString(
                          "en-UG",
                          { hour: "2-digit", minute: "2-digit" },
                        )
                      : "Waiting"}
                  </strong>
                </span>
              </div>
            </div>
          </section>
          <aside className="journey-progress">
            <span className="booking-kicker">Journey timeline</span>
            <h2>Route checkpoints</h2>
            <div className="tracking-stops">
              {route.stops.map((stop, index) => {
                const pct = stop.offsetMinutes / route.durationMinutes;
                const passed = progress >= pct;
                const current =
                  index > 0 &&
                  progress >=
                    route.stops[index - 1].offsetMinutes /
                      route.durationMinutes &&
                  progress < pct;
                return (
                  <div
                    className={passed ? "passed" : current ? "current" : ""}
                    key={stop.id}
                  >
                    <i>{passed ? "✓" : index + 1}</i>
                    <span>
                      <strong>{stop.name}</strong>
                      <small>
                        {stop.offsetMinutes
                          ? `Approx. +${Math.floor(stop.offsetMinutes / 60)}h ${stop.offsetMinutes % 60 || ""}m`
                          : `${trip.departureTime} departure`}
                      </small>
                    </span>
                    {stop.kind === "risk" && <AlertTriangle />}
                  </div>
                );
              })}
            </div>
            <Link
              className="button danger-button"
              href={`/safety/report?booking=${bookingReference || ""}&route=${route.slug}`}
            >
              <ShieldAlert /> Report a safety concern
            </Link>
            <p className="tracking-disclaimer">
              GPS depends on driver-device connectivity. When unavailable, the
              map clearly switches to a schedule estimate.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
