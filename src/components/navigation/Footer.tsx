import Link from "next/link";
import { BusFront, MapPin, Phone } from "lucide-react";
export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="brand footer-brand">
            <span className="brand-mark">
              <BusFront size={20} />
            </span>
            <span>
              BUS BOOKING<small>SMART TRAVEL APP</small>
            </span>
          </div>
          <p>
            One advanced platform for booking, tracking and safer intercity
            travel.
          </p>
        </div>
        <div>
          <h3>Book &amp; travel</h3>
          <Link href="/routes">Routes &amp; schedules</Link>
          <Link href="/track-booking">Track a booking</Link>
          <Link href="/verify-ticket">Verify an e-ticket</Link>
        </div>
        <div>
          <h3>Support &amp; safety</h3>
          <Link href="/safety/report">Report a concern</Link>
          <Link href="/safety">Our safety promise</Link>
          <Link href="/track-booking">Live trip tracking</Link>
        </div>
        <div>
          <h3>Contact</h3>
          <p>
            <MapPin size={15} /> Oli River Division, Arua
          </p>
          <p>
            <Phone size={15} /> +256 790 805863
          </p>
        </div>
      </div>
      <div className="container footer-bottom">
        © {new Date().getFullYear()} Bus Booking App. Smart travel, connected.
      </div>
    </footer>
  );
}
