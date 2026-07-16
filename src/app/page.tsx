import Link from "next/link";
import {
  ArrowRight,
  BusFront,
  CheckCircle2,
  Clock3,
  LockKeyhole,
  MapPinned,
  Radio,
  ShieldCheck,
  Sparkles,
  Wifi,
} from "lucide-react";
import { SiteShell } from "@/components/layouts/SiteShell";
import { Reveal } from "@/components/home/Reveal";
import { JourneySearchForm } from "@/components/home/JourneySearchForm";
import { LiveTrackingCodeForm } from "@/components/home/LiveTrackingCodeForm";
import { AdvancedBusScene } from "@/components/home/AdvancedBusScene";
import { AnimatedHeroHeadline } from "@/components/home/AnimatedHeroHeadline";
import { formatUGX, getAllRoutes } from "@/lib/data/routes";
import "./(public)/search/search.css";
import "./landing-cards.css";
import "./live-tracking-code.css";
export const dynamic = "force-dynamic";

export default async function Home() {
  const routes = getAllRoutes().slice(0, 52);
  return (
    <SiteShell>
      <section className="hero">
        <div className="hero-orb orb-one" aria-hidden="true" />
        <div className="hero-orb orb-two" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="live-dot" /> UGANDA&apos;S LIVE INTERCITY BOOKING
              NETWORK
            </div>
            <AnimatedHeroHeadline />
            <p>
              From Kampala to 100+ destinations, compare live departures,
              choose your exact seat and keep every kilometre in view.
            </p>
            <div className="hero-actions">
              <a href="#book" className="button primary">
                Find your next trip <ArrowRight size={18} />
              </a>
              <a href="#track-live" className="button secondary">Track a live bus</a>
            </div>
            <div className="trust-row">
              <span>
                <CheckCircle2 size={15} />
                Secure mobile money
              </span>
              <span>
                <CheckCircle2 size={15} />
                Instant e-ticket
              </span>
              <span>
                <CheckCircle2 size={15} />
                Live coach tracking
              </span>
            </div>
          </div>

          <div className="hero-media">
            <AdvancedBusScene />
          </div>
        </div>
      </section>

      <section className="network-status" aria-label="Live network status">
        <div className="container network-status-grid">
          <div className="network-live">
            <i />
            <span>
              <b>LIVE NETWORK</b>
              <small>All core services operational</small>
            </span>
          </div>
          <div>
            <strong>{getAllRoutes().reduce((sum, route) => sum + route.departuresPerDay, 0)}+</strong>
            <span>departures today</span>
          </div>
          <div>
            <strong>98.4%</strong>
            <span>on-time performance</span>
          </div>
          <div>
            <strong>&lt; 30 sec</strong>
            <span>average booking time</span>
          </div>
          <Link href="/routes">
            Explore the network <ArrowRight />
          </Link>
        </div>
      </section>

      <LiveTrackingCodeForm />

      <section id="book" className="search-section">
        <div className="container">
          <JourneySearchForm />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal>
            <div className="section-heading">
              <div>
                <span className="kicker">
                  <Radio size={13} /> LIVE DEPARTURES
                </span>
                <h2>Uganda-wide departures.</h2>
                <p>
                  Search {getAllRoutes().length}+ connected destinations with transparent fares.
                </p>
              </div>
              <Link href="/routes" className="arrow-link">
                View all routes <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>
          <div className="route-grid">
            {routes.map((route, index) => (
              <Reveal delay={Math.min(index, 6) * 35} key={route.from + route.to}>
                <Link
                  href={`/routes/${route.slug}`}
                  className="route-card-link"
                  aria-label={`View ${route.from} to ${route.to} departures`}
                >
                  <article className={`route-card clickable-card departure-theme-${index % 5}`}>
                    <div className="route-card-top">
                      <span className="route-icon">
                        <BusFront size={20} />
                      </span>
                      <span className={index === 0 ? "badge gold" : "badge live-route-badge"}>
                        {index === 0 ? "Most booked" : <><i /> {route.departuresPerDay} daily</>}
                      </span>
                    </div>
                    <div className="route-points">
                      <div>
                        <strong>{route.from}</strong>
                        <small>Main terminal</small>
                      </div>
                      <div className="route-line">
                        <span />
                        <BusFront size={18} />
                        <span />
                      </div>
                      <div>
                        <strong>{route.to}</strong>
                        <small>Arrival terminal</small>
                      </div>
                    </div>
                    <div className="route-meta">
                      <span>
                        <Clock3 size={15} /> {route.durationLabel}
                      </span>
                      <strong>{formatUGX(route.classicFareUGX)}</strong>
                    </div>
                    <div className="departure-card-action">
                      <span><Radio size={12} /> {route.departures[0]?.availableSeats ?? 0} seats · {route.departures[0]?.time}</span>
                      <b>View live trip <ArrowRight size={14} /></b>
                    </div>
                  </article>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="journey-assurance">
        <div className="container assurance-grid">
          <div className="assurance-heading">
            <span><ShieldCheck /> JOURNEY ASSURANCE</span>
            <h2>A control room behind every journey.</h2>
            <p>Share a concern, protect your privacy and reach the operations team while your coach is still moving.</p>
            <Link href="/safety/report" className="assurance-link">Open Safety Centre <ArrowRight /></Link>
          </div>
          <div className="assurance-features">
            <article><i><MapPinned /></i><span><small>01 · LIVE CONTEXT</small><b>Location-aware</b><p>Permission-based trip reporting</p></span></article>
            <article><i><LockKeyhole /></i><span><small>02 · YOUR CHOICE</small><b>Private by design</b><p>Identified or anonymous</p></span></article>
            <article><i><Radio /></i><span><small>03 · RAPID RESPONSE</small><b>Operations connected</b><p>Priority concerns routed live</p></span></article>
          </div>
        </div>
      </section>

      <section className="section experience">
        <div className="container">
          <Reveal>
            <div className="center-heading">
              <span className="kicker">THE PLATFORM ADVANTAGE</span>
              <h2>Every part of your journey, connected.</h2>
            </div>
          </Reveal>
          <div className="benefit-grid">
            {[
              {
                icon: <Sparkles size={22} />,
                title: "Premium comfort",
                body: "Spacious seating, clean interiors and a calm journey from terminal to terminal.",
              },
              {
                icon: <Wifi size={22} />,
                title: "Connected journey",
                body: "Live updates, digital tickets and travel information available from your phone.",
              },
              {
                icon: <ShieldCheck size={22} />,
                title: "Safety first",
                body: "Verified crews, accountable operations and passenger-powered reporting.",
              },
              {
                icon: <Clock3 size={22} />,
                title: "Time respected",
                body: "Clear schedules, timely reminders and transparent departure information.",
              },
            ].map((b, i) => (
              <Reveal delay={i * 90} key={b.title}>
                <article>
                  <span>{b.icon}</span>
                  <h3>{b.title}</h3>
                  <p>{b.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
