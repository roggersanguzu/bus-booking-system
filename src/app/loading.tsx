import { BusFront } from "lucide-react";

export default function Loading() {
  return (
    <main className="app-spinner-page" role="status" aria-live="polite" aria-label="Loading">
      <div className="advanced-spinner" aria-hidden="true">
        <span className="spinner-orbit orbit-one"><i /></span>
        <span className="spinner-orbit orbit-two"><i /></span>
        <span className="spinner-core"><BusFront /></span>
        <span className="spinner-scan" />
      </div>
      <strong>Loading your journey</strong>
      <span className="spinner-status"><i /> Connecting to live departures</span>
      <span className="sr-only">Bus Booking App is loading.</span>
    </main>
  );
}
