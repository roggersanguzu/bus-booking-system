"use client";

import Link from "next/link";
import { Menu, ShieldAlert, Star, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/routes", label: "Routes" },
  { href: "/track-booking", label: "My booking" },
  { href: "/verify-ticket", label: "Verify ticket" },
  { href: "/register", label: "Join" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return <header className="site-header">
    <div className="container nav-wrap">
      <Link href="/" className="brand" aria-label="Nile Star Coaches home"><span className="brand-mark"><Star size={22} fill="currentColor" /></span><span>NILE STAR<small>COACHES</small></span></Link>
      <nav className="desktop-nav" aria-label="Main navigation">{links.map(link => <Link className={pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href)) ? "active" : ""} key={link.href} href={link.href}>{link.label}</Link>)}</nav>
      <div className="nav-actions"><Link href="/safety/report" className="safety-link"><ShieldAlert size={17}/> Report safety</Link><Link href="/contact" className="text-link">Contact</Link><Link href="/login" className="text-link">Sign in</Link><ThemeToggle/><button className="menu-button" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? "Close navigation" : "Open navigation"}>{open ? <X/> : <Menu/>}</button></div>
    </div>
    <div className={`mobile-drawer ${open ? "open" : ""}`} id="mobile-navigation"><nav aria-label="Mobile navigation">{links.map((link,index)=><Link onClick={() => setOpen(false)} key={link.href} style={{"--menu-index": index} as React.CSSProperties} href={link.href}>{link.label}<span>0{index+1}</span></Link>)}<Link onClick={() => setOpen(false)} style={{"--menu-index":6} as React.CSSProperties} href="/safety/report" className="mobile-safety">Report a safety concern<span>07</span></Link><Link onClick={() => setOpen(false)} style={{"--menu-index":7} as React.CSSProperties} href="/contact">Contact<span>08</span></Link><Link onClick={() => setOpen(false)} style={{"--menu-index":8} as React.CSSProperties} href="/login" className="button primary">Sign in to your account<span>09</span></Link></nav><div className="mobile-contact"><small>BOOKINGS AND INQUIRIES</small><a href="tel:+256790805863">+256 790 805863</a><span>Oli River Division, Arua City</span></div></div>
  </header>;
}
