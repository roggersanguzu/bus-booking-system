"use client";

import Link from "next/link";
import { ArrowRight, BusFront, ChevronDown, Menu, ShieldAlert, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";
import { AccessibilityMenu } from "./AccessibilityMenu";

const links = [
  { href: "/#book", label: "Book" },
  { href: "/routes", label: "Schedules" },
];
const journeyLinks = [
  { href: "/track-booking", label: "Track my booking", note: "Follow a trip with your reference" },
  { href: "/live-buses", label: "Live buses", note: "See coaches currently in transit" },
  { href: "/verify-ticket", label: "Verify ticket", note: "Check an e-ticket instantly" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <div className="container nav-wrap">
        <Link href="/" className="brand" aria-label="Bus Booking home">
          <span className="brand-mark">
            <BusFront size={22} />
          </span>
          <span>
            BUS BOOKING<small>UGANDA · MOVE WELL</small>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => (
            <Link
              className={
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(link.href))
                  ? "active"
                  : ""
              }
              key={link.href}
              href={link.href}
            >
              {link.label}
            </Link>
          ))}
          <div className="nav-cluster">
            <button type="button">My journey <ChevronDown size={14} /></button>
            <div className="nav-popover">
              {journeyLinks.map((link) => (
                <Link href={link.href} key={link.href}>
                  <span>{link.label}</span><small>{link.note}</small>
                </Link>
              ))}
            </div>
          </div>
          <Link className={pathname.startsWith("/safety") ? "active" : ""} href="/safety">Safety</Link>
          <Link className={pathname === "/about" ? "active" : ""} href="/about">About</Link>
        </nav>
        <div className="nav-actions">
          <Link href="/safety/report" className="safety-link">
            <ShieldAlert size={17} /> Report safety
          </Link>
          <Link href="/login" className="text-link">
            Sign in
          </Link>
          <Link href="/#book" className="nav-book-button">
            Book a trip <ArrowRight />
          </Link>
          <AccessibilityMenu />
          <ThemeToggle />
          <button
            className="menu-button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? "Close navigation" : "Open navigation"}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <div
        className={`mobile-drawer ${open ? "open" : ""}`}
        id="mobile-navigation"
      >
        <nav aria-label="Mobile navigation">
          {links.map((link, index) => (
            <Link
              onClick={() => setOpen(false)}
              key={link.href}
              style={{ "--menu-index": index } as React.CSSProperties}
              href={link.href}
            >
              {link.label}
              <span>0{index + 1}</span>
            </Link>
          ))}
          {journeyLinks.map((link, index) => (
            <Link
              onClick={() => setOpen(false)}
              key={link.href}
              style={{ "--menu-index": index + links.length } as React.CSSProperties}
              href={link.href}
            >
              {link.label}<span>0{index + links.length + 1}</span>
            </Link>
          ))}
          <Link onClick={() => setOpen(false)} href="/about">About<span>06</span></Link>
          <Link
            onClick={() => setOpen(false)}
            style={{ "--menu-index": 6 } as React.CSSProperties}
            href="/safety/report"
            className="mobile-safety"
          >
            Report a safety concern<span>07</span>
          </Link>
          <Link
            onClick={() => setOpen(false)}
            style={{ "--menu-index": 7 } as React.CSSProperties}
            href="/contact"
          >
            Contact<span>08</span>
          </Link>
          <Link
            onClick={() => setOpen(false)}
            style={{ "--menu-index": 8 } as React.CSSProperties}
            href="/login"
            className="button primary"
          >
            Sign in to your account<span>09</span>
          </Link>
        </nav>
        <div className="mobile-contact">
          <small>BOOKINGS AND INQUIRIES</small>
          <a href="tel:+256790805863">+256 790 805863</a>
          <span>Oli River Division, Arua City</span>
        </div>
      </div>
    </header>
  );
}
