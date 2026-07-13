import Link from "next/link";
import { MapPin, Phone, Star } from "lucide-react";
export function Footer() { return <footer className="footer"><div className="container footer-grid">
  <div><div className="brand footer-brand"><span className="brand-mark"><Star size={20} fill="currentColor"/></span><span>NILE STAR<small>COACHES</small></span></div><p>Comfortable journeys. Accountable service. Safer roads.</p></div>
  <div><h3>Travel</h3><Link href="/routes">Find a trip</Link><Link href="/track-booking">Manage booking</Link><Link href="/verify-ticket">Verify ticket</Link></div>
  <div><h3>Safety</h3><Link href="/safety/report">Report a concern</Link><Link href="/safety">Our safety promise</Link><Link href="/track-booking">Live trip tracking</Link></div>
  <div><h3>Contact</h3><p><MapPin size={15}/> Oli River Division, Arua</p><p><Phone size={15}/> +256 790 805863</p></div>
  </div><div className="container footer-bottom">© {new Date().getFullYear()} Nile Star Coaches. Passenger safety comes first.</div></footer> }
