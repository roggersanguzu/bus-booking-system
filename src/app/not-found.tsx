import Link from "next/link";
import { ArrowLeft, MapPinOff, Search } from "lucide-react";
export default function NotFound() {
  return (
    <div className="app-state not-found-state">
      <div className="route-number">404</div>
      <div className="state-visual">
        <span />
        <MapPinOff />
      </div>
      <small>ROUTE NOT FOUND</small>
      <h1>This stop is not on our map.</h1>
      <p>
        The page may have moved, or the address may be incorrect. Return to Bus
        Booking App or search for your next journey.
      </p>
      <div className="state-actions">
        <Link href="/" className="button primary">
          <ArrowLeft /> Return home
        </Link>
        <Link href="/search" className="button secondary">
          <Search /> Find a trip
        </Link>
      </div>
    </div>
  );
}
