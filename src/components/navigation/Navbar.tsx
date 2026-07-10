import Link from "next/link";
import { ShieldAlert, Star } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar() {
  return (
    <header className="site-header">
      <div className="container nav-wrap">
        <Link href="/" className="brand">
          <span className="brand-mark">
            <Star size={22} fill="currentColor" />
          </span>
          <span>
            NILE STAR<small>COACHES</small>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link href="/routes">Routes</Link>
          <Link href="/track-booking">My booking</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <div className="nav-actions">
          <ThemeToggle />
          <Link href="/safety/report" className="safety-link">
            <ShieldAlert size={17} /> Report safety
          </Link>
          <Link href="/login" className="text-link">
            Sign in
          </Link>
        </div>
      </div>
    </header>
  );
}
