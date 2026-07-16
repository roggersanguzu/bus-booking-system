import type { Metadata } from "next";
import Link from "next/link";
import {
  Building2,
  Clock3,
  Mail,
  MapPin,
  MessageCircleWarning,
  Phone,
  ShieldAlert,
} from "lucide-react";
import { SiteShell } from "@/components/layouts/SiteShell";
import { ContactForm } from "@/components/contact/ContactForm";
import { ContactFaq } from "@/components/contact/ContactFaq";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Reach Bus Booking App for bookings, group travel, lost property, general questions or a direct safety report.",
};

const CHANNELS = [
  {
    icon: <Phone size={20} />,
    tone: "tone-river",
    title: "Call the head office",
    body: "+256 790 805863",
    note: "Daily, 5:00 AM to 11:00 PM (EAT)",
    href: "tel:+256790805863",
  },
  {
    icon: <Mail size={20} />,
    tone: "tone-gold",
    title: "Email support",
    body: "support@nilestarcoaches.co.ug",
    note: "Replies within one business day",
    href: "mailto:support@nilestarcoaches.co.ug",
  },
  {
    icon: <Building2 size={20} />,
    tone: "tone-gold-deep",
    title: "Visit a terminal",
    body: "Bombo Road, Kampala",
    note: "Or Oli River Division, Arua City",
    href: "#terminals",
  },
  {
    icon: <ShieldAlert size={20} />,
    tone: "tone-alert",
    title: "Report a safety concern",
    body: "Safety Center",
    note: "Live, GPS-tagged, day or night",
    href: "/safety/report",
  },
];

const FAQS = [
  {
    tag: "Bookings",
    question: "Can I change or cancel my ticket after booking?",
    answer:
      "Yes. Tickets can be moved to another departure on the same route up to 3 hours before travel, free of charge, from your booking confirmation page.",
  },
  {
    tag: "Groups",
    question: "Do you offer group or charter bookings?",
    answer:
      "Yes. For groups of 15 or more, or full-coach charters, contact our head office to confirm availability and a group rate.",
  },
  {
    tag: "Lost property",
    question: "I left something on the bus. What now?",
    answer:
      "Contact us with your travel date, departure time, and seat number if you remember it. Items are held at the arrival terminal for 14 days.",
  },
  {
    tag: "Support",
    question: "How fast will I hear back?",
    answer:
      "General inquiries are answered within one business day. Safety concerns submitted via the Safety Center are reviewed immediately, day or night.",
  },
];

export default function ContactPage() {
  return (
    <SiteShell>
      <section className="page-hero">
        <div className="container">
          <span>We&rsquo;re here to help</span>
          <h1>Get in touch with Bus Booking.</h1>
          <p>
            Questions about a booking, a group trip, or something that happened
            on the road, reach our Kampala head office directly or use the
            Safety Center for anything urgent.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="values-grid">
            {CHANNELS.map((channel) => (
              <Link
                href={channel.href}
                key={channel.title}
                className={`value-card ${channel.tone}`}
              >
                <span>{channel.icon}</span>
                <h3>{channel.title}</h3>
                <p>
                  <strong style={{ display: "block", color: "var(--text)" }}>
                    {channel.body}
                  </strong>
                  {channel.note}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="terminals" style={{ paddingTop: 0 }}>
        <div className="container contact-grid">
          <div className="info-card">
            <span className="kicker light">Our terminals</span>
            <h2>Two terminals, one standard of care.</h2>
            <p>
              Book, collect tickets, or speak to our team in person at either
              location. Both terminals are staffed daily and connected to the
              same live tracking and safety systems as every coach.
            </p>

            <div className="info-row">
              <MapPin size={18} />
              <div>
                <strong>Kampala Head Office &amp; Terminal</strong>
                <small>Bombo Road, Kampala, Uganda</small>
              </div>
            </div>
            <div className="info-row">
              <MapPin size={18} />
              <div>
                <strong>Arua Terminal</strong>
                <small>Oli River Division, Arua City, Uganda</small>
              </div>
            </div>
            <div className="info-row">
              <Phone size={18} />
              <div>
                <strong>+256 790 805863</strong>
                <small>Kampala head office line</small>
              </div>
            </div>
            <div className="info-row">
              <Clock3 size={18} />
              <div>
                <strong>5:00 AM to 11:00 PM</strong>
                <small>Daily, both terminals</small>
              </div>
            </div>
            <div className="info-row">
              <MessageCircleWarning size={18} />
              <div>
                <strong>Travelling right now?</strong>
                <small>
                  <Link
                    href="/safety/report"
                    style={{ color: "var(--gold)", fontWeight: 700 }}
                  >
                    Open the Safety Center
                  </Link>{" "}
                  instead of waiting for a reply.
                </small>
              </div>
            </div>
          </div>

          <ContactForm />
        </div>
      </section>

      <section className="section">
        <div className="container narrow" style={{ margin: "0 auto" }}>
          <div className="center-heading">
            <span className="kicker">Before you write in</span>
            <h2>Common questions</h2>
            <p>Quick answers to what people usually contact us about.</p>
          </div>
          <ContactFaq faqs={FAQS} />
        </div>
      </section>
    </SiteShell>
  );
}
