import Link from "next/link";
import {
  ArrowRight,
  BusFront,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Headphones,
  MapPin,
  Navigation,
  ShieldCheck,
  Sparkles,
  Wifi,
} from "lucide-react";
import { SiteShell } from "@/components/layouts/SiteShell";
import { Reveal } from "@/components/home/Reveal";
import { RouteRibbon } from "@/components/home/RouteRibbon";
import { JourneySearchForm } from "@/components/home/JourneySearchForm";
import "./(public)/search/search.css";

const routes = [
  {
    from: "Kampala",
    to: "Arua",
    time: "7–8 hrs",
    fare: "UGX 55,000",
    departures: "6 daily",
  },
  {
    from: "Kampala",
    to: "Koboko",
    time: "9 hrs",
    fare: "UGX 65,000",
    departures: "2 daily",
  },
  {
    from: "Kampala",
    to: "Yumbe",
    time: "9–10 hrs",
    fare: "UGX 65,000",
    departures: "2 daily",
  },
  {
    from: "Kampala",
    to: "Paidha",
    time: "8–9 hrs",
    fare: "UGX 60,000",
    departures: "2 daily",
  },
];

export default function Home() {
  return (
    <SiteShell>
      <section className="hero">
        <div className="hero-orb orb-one" aria-hidden="true" />
        <div className="hero-orb orb-two" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">
              <ShieldCheck size={15} /> Kampala – Arua · 505km of Nile highway
            </div>
            <h1>
              Every kilometer,
              <br />
              someone&rsquo;s <em>watching out</em>
              <br />
              for you.
            </h1>
            <p>
              Nile Star pairs premium coach travel with live, passenger-powered
              safety monitoring across the West Nile corridor — because getting
              there safely matters as much as getting there.
            </p>
            <div className="hero-actions">
              <a href="#book" className="button primary">
                Book your journey <ArrowRight size={18} />
              </a>
              <Link href="/safety/report" className="button secondary">
                Report a safety concern
              </Link>
            </div>
            <div className="trust-row">
              <span>
                <CheckCircle2 size={15} />
                MTN MoMo secure pay
              </span>
              <span>
                <CheckCircle2 size={15} />
                Instant e-ticket
              </span>
              <span>
                <CheckCircle2 size={15} />
                Live safety monitoring
              </span>
            </div>
          </div>

          <RouteRibbon />
        </div>
      </section>

      <section id="book" className="search-section">
        <div className="container">
          <div style={{ display: "none" }} aria-hidden="true"><form className="trip-search" action="/search">
            <div className="search-title">
              <span>
                <Navigation size={18} />
              </span>
              <div>
                <strong>Where are you going?</strong>
                <small>Find your perfect departure</small>
              </div>
            </div>
            <label>
              <span>FROM</span>
              <div>
                <MapPin size={16} />
                <select name="from" defaultValue="Kampala">
                  <option>Kampala</option>
                  <option>Arua</option>
                  <option>Koboko</option>
                </select>
                <ChevronDown size={15} className="select-chevron" />
              </div>
            </label>
            <button type="button" className="swap" aria-label="Swap stations">
              ⇄
            </button>
            <label>
              <span>TO</span>
              <div>
                <MapPin size={16} />
                <select name="to" defaultValue="Arua">
                  <option>Arua</option>
                  <option>Kampala</option>
                  <option>Koboko</option>
                </select>
                <ChevronDown size={15} className="select-chevron" />
              </div>
            </label>
            <label>
              <span>DEPARTURE</span>
              <div>
                <Clock3 size={16} />
                <input name="date" type="date" />
              </div>
            </label>
            <button className="button primary search-button">
              Search trips <ArrowRight size={18} />
            </button>
          </form></div>
          <JourneySearchForm />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal>
            <div className="section-heading">
              <div>
                <span className="kicker">Popular journeys</span>
                <h2>Your route, your schedule</h2>
                <p>
                  Frequent departures, transparent fares and comfortable
                  coaches.
                </p>
              </div>
              <Link href="/routes" className="arrow-link">
                View all routes <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>
          <div className="route-grid">
            {routes.map((route, index) => (
              <Reveal delay={index * 90} key={route.from + route.to}>
                <article className="route-card">
                  <div className="route-card-top">
                    <span className="route-icon">
                      <BusFront size={20} />
                    </span>
                    <span className={index === 0 ? "badge gold" : "badge"}>
                      {index === 0 ? "Most popular" : route.departures}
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
                      <small>Nile Star terminal</small>
                    </div>
                  </div>
                  <div className="route-meta">
                    <span>
                      <Clock3 size={15} /> {route.time}
                    </span>
                    <strong>{route.fare}</strong>
                  </div>
                  <Link
                    href={`/search?from=${route.from}&to=${route.to}`}
                    className="card-link"
                  >
                    View departures <ArrowRight size={16} />
                  </Link>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="safety-band">
        <div className="container safety-grid">
          <Reveal className="safety-art-wrap">
            <div className="safety-art">
              <div className="phone">
                <div className="phone-head">
                  <ShieldCheck size={16} /> Safety Center
                </div>
                <div className="phone-map">
                  <MapPin size={22} />
                  <i />
                  <i />
                  <i />
                </div>
                <strong>How is your journey?</strong>
                <span className="report-pill">Report a safety concern</span>
              </div>
              <span className="pulse p1" />
              <span className="pulse p2" />
            </div>
          </Reveal>
          <Reveal delay={150}>
            <div>
              <span className="kicker light">
                Safety, built into every trip
              </span>
              <h2>You&rsquo;re never just a passenger.</h2>
              <p>
                Our passenger-powered safety platform lets you share concerns
                securely and in real time. Your report helps our operations team
                respond before a risk becomes an emergency — the same corridor
                families rely on every day.
              </p>
              <div className="safety-features">
                <span>
                  <Navigation size={20} />
                  <b>Location-aware reports</b>
                  <small>Secure GPS tagging with your permission</small>
                </span>
                <span>
                  <ShieldCheck size={20} />
                  <b>Confidential by design</b>
                  <small>Choose identified or anonymous reporting</small>
                </span>
                <span>
                  <Headphones size={20} />
                  <b>Rapid operations response</b>
                  <small>Urgent concerns reach the right team</small>
                </span>
              </div>
              <Link href="/safety/report" className="button light-button">
                Open Safety Center <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section experience">
        <div className="container">
          <Reveal>
            <div className="center-heading">
              <span className="kicker">The Nile Star experience</span>
              <h2>More than a seat. A better way to travel.</h2>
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
