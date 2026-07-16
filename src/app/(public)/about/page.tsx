import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BusFront,
  Clock3,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { SiteShell } from "@/components/layouts/SiteShell";
import { Reveal } from "@/components/home/Reveal";
import { Accordion } from "@/components/about/Accordion";
import { QueryForm } from "@/components/about/QueryForm";

const stats = [
  {
    icon: <Clock3 size={20} />,
    value: "12+",
    label: "Years on the Kampala to Arua corridor",
  },
  {
    icon: <BusFront size={20} />,
    value: "500+",
    label: "Trips completed monthly",
  },
  {
    icon: <MapPin size={20} />,
    value: "3",
    label: "Terminals across the network",
  },
  {
    icon: <ShieldCheck size={20} />,
    value: "24/7",
    label: "Safety monitoring coverage",
  },
];

const values = [
  {
    icon: <ShieldCheck size={22} />,
    tone: "river",
    title: "Safety is not optional",
    body: "Every driver, bus and route is accountable to the same standard and to every passenger on board.",
  },
  {
    icon: <Users size={22} />,
    tone: "gold",
    title: "Passengers are partners",
    body: "The people on our buses see things our operations team can't. We built our safety platform to listen to them.",
  },
  {
    icon: <Target size={22} />,
    tone: "alert",
    title: "Evidence over assumption",
    body: "Every incident report adds evidence from driver history, route hotspots and repeat patterns. Decisions are based on facts.",
  },
  {
    icon: <Sparkles size={22} />,
    tone: "gold-deep",
    title: "Comfort, without compromise",
    body: "A premium seat means nothing if the journey isn't safe. We refuse to trade one for the other.",
  },
];

const timeline = [
  {
    year: "2013",
    icon: <Sparkles size={18} />,
    title: "Bus Booking founded",
    body: "Began with a single daily service linking Arua and Kampala.",
  },
  {
    year: "2017",
    icon: <BusFront size={18} />,
    title: "Fleet expansion",
    body: "Added routes to Koboko, Yumbe and Paidha, and opened the Bombo Road terminal.",
  },
  {
    year: "2024",
    icon: <AlertTriangle size={18} />,
    title: "A corridor in crisis",
    body: "A rise in serious highway accidents made it clear that passenger warnings needed a direct and accountable escalation process.",
  },
  {
    year: "2025",
    icon: <ShieldCheck size={18} />,
    title: "Safety Center launched",
    body: "Passenger-powered incident reporting, live GPS tagging, and a triage dashboard for our operations team went live fleet-wide.",
  },
];

const faqs = [
  {
    question: "How do I report a safety concern during my trip?",
    answer:
      "Open the Safety Center from the header or your active ticket. You can report anonymously or with contact details, attach photo or video evidence, and your location is tagged automatically if you allow it.",
    tag: "Safety",
  },
  {
    question: "What happens after I submit a safety report?",
    answer:
      "Reports go straight to our operations dashboard, are triaged by severity, and repeated flags against the same driver or bus trigger an automatic review. Urgent categories are routed for immediate follow-up.",
    tag: "Safety",
  },
  {
    question: "Which payment methods do you accept?",
    answer:
      "MTN Mobile Money is supported directly at checkout. Cash payment is available at all terminal counters for same-day travel.",
    tag: "Payments",
  },
  {
    question: "Can I get a refund or change my ticket?",
    answer:
      "Tickets can be rescheduled free of charge up to six hours before departure from your booking confirmation page. Refunds are processed to the original Mobile Money account within three business days.",
    tag: "Booking",
  },
  {
    question: "Do you operate cross-border routes toward South Sudan?",
    answer:
      "Select terminals offer connecting services toward the border. Availability varies by season, so check the route search tool or contact a terminal for current schedules.",
    tag: "Routes",
  },
];

export default function AboutPage() {
  return (
    <SiteShell>
      <section className="page-hero about-hero">
        <div className="hero-orb orb-one" aria-hidden="true" />
        <div className="hero-orb orb-two" aria-hidden="true" />
        <div className="container">
          <Reveal>
            <span>About Bus Booking</span>
            <h1>Built on the road we know best.</h1>
            <p>
              We&rsquo;ve carried passengers along the Kampala to Arua corridor
              for over a decade. This is the story of the route, the risks we
              stopped looking away from, and the platform we built because of
              them.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section stats-section">
        <div className="container">
          <div className="stats-band">
            {stats.map((s, i) => (
              <Reveal delay={i * 80} key={s.label}>
                <div className="stat-cell">
                  <span className="stat-icon">{s.icon}</span>
                  <strong className="mono">{s.value}</strong>
                  <span className="stat-label">{s.label}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container story-grid">
          <Reveal>
            <div className="story-copy">
              <span className="kicker">Our story</span>
              <h2>A route through West Nile, and a company built around it</h2>
              <p>
                Bus Booking started with a single daily coach between Arua and
                Kampala. Over twelve years, the network grew to serve Koboko,
                Yumbe and Paidha, but the corridor itself never got easier. The
                Kampala to Arua highway crosses the Nile at Karuma, winds
                through Pakwach and Purongo, and asks a lot of every driver who
                takes it.
              </p>
              <p className="pull">
                A recent run of serious accidents on this road, several of them
                preceded by passengers who noticed something wrong and had no
                way to act on it, forced an honest reckoning.
              </p>
              <p>
                Bus Booking&rsquo;s Safety Center exists because our passengers
                deserved a way to speak up before a warning sign became a
                headline.
              </p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="story-panel">
              <div className="story-panel-head">
                <ShieldCheck size={20} />
                <strong>Why we rebuilt around safety</strong>
              </div>
              <p>
                A passenger-powered reporting system only works if it&rsquo;s
                fast, confidential when it needs to be, and tied to real
                operational consequences such as retraining, reassignment or
                suspension of a driver, not just a filed complaint.
              </p>
              <Link href="/safety/report" className="card-link">
                See how it works <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section values-section">
        <div className="container">
          <Reveal>
            <div className="center-heading">
              <span className="kicker">What we hold ourselves to</span>
              <h2>Four things that don&rsquo;t get compromised</h2>
            </div>
          </Reveal>
          <div className="values-grid">
            {values.map((v, i) => (
              <Reveal delay={i * 90} key={v.title}>
                <article className={`value-card tone-${v.tone}`}>
                  <span>{v.icon}</span>
                  <h3>{v.title}</h3>
                  <p>{v.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section timeline-section">
        <div className="container">
          <Reveal>
            <div className="section-heading">
              <div>
                <span className="kicker">Milestones</span>
                <h2>How we got here</h2>
                <p>The moments that shaped how Bus Booking operates today.</p>
              </div>
            </div>
          </Reveal>
          <div className="timeline">
            {timeline.map((t, i) => (
              <Reveal delay={i * 100} key={t.year}>
                <div className="timeline-item">
                  <div className="timeline-marker">
                    {t.icon}
                    <span className="mono">{t.year}</span>
                  </div>
                  <div className="timeline-body">
                    <h3>{t.title}</h3>
                    <p>{t.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section faq-section">
        <div className="container narrow">
          <Reveal>
            <div className="center-heading">
              <span className="kicker">Questions</span>
              <h2>Frequently asked</h2>
              <p>Can&rsquo;t find what you need? Send us a message below.</p>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <Accordion items={faqs} />
          </Reveal>
        </div>
      </section>

      <section className="section contact-section">
        <div className="container contact-grid">
          <Reveal>
            <div className="info-card">
              <span className="kicker">Get in touch</span>
              <h2>Talk to the team</h2>
              <p>
                Reach us directly for bookings, partnerships or press. For an
                in-trip safety concern, always use the Safety Center instead.
              </p>
              <div className="info-row">
                <Phone size={18} />
                <div>
                  <strong>+256 790 805 863</strong>
                  <small>Kampala head office</small>
                </div>
              </div>
              <div className="info-row">
                <MapPin size={18} />
                <div>
                  <strong>Bombo Road Terminal</strong>
                  <small>Kampala</small>
                </div>
              </div>
              <div className="info-row">
                <MapPin size={18} />
                <div>
                  <strong>Oli River Division Terminal</strong>
                  <small>Arua City</small>
                </div>
              </div>
              <div className="info-row">
                <Clock3 size={18} />
                <div>
                  <strong>Monday to Sunday, 5:00 AM to 10:00 PM</strong>
                  <small>Terminal counter hours</small>
                </div>
              </div>
              <div className="info-row">
                <BusFront size={18} />
                <div>
                  <strong>6 daily departures</strong>
                  <small>On the Arua to Kampala route alone</small>
                </div>
              </div>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <QueryForm />
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
