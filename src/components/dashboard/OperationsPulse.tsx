"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  BusFront,
  Clock3,
  MapPin,
  Radio,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";

type Props = {
  activeBuses: number;
  activeSchedules: number;
  openSafety: number;
};

const services = [
  {
    route: "Kampala → Arua",
    coach: "UBP 421A",
    progress: 72,
    eta: "14:35",
    state: "On time",
  },
  {
    route: "Arua → Kampala",
    coach: "UBM 880K",
    progress: 48,
    eta: "16:10",
    state: "Boarding",
  },
  {
    route: "Kampala → Yumbe",
    coach: "UBK 204T",
    progress: 31,
    eta: "18:45",
    state: "En route",
  },
];

export function OperationsPulse({
  activeBuses,
  activeSchedules,
  openSafety,
}: Props) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <section className="operations-pulse">
      <header>
        <div>
          <span>
            <i /> LIVE CONTROL
          </span>
          <h2>Network pulse</h2>
          <p>Real-time fleet and service visibility across active corridors.</p>
        </div>
        <div className="pulse-clock">
          <Clock3 />
          <span>
            <b>
              {now.toLocaleTimeString("en-UG", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
            </b>
            <small>East Africa Time</small>
          </span>
        </div>
      </header>
      <div className="pulse-layout">
        <div className="pulse-map">
          <div className="map-grid" />
          <svg
            viewBox="0 0 540 210"
            role="img"
            aria-label="Active route performance graph"
          >
            <defs>
              <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#29c7b8" stopOpacity=".35" />
                <stop offset="1" stopColor="#29c7b8" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              className="pulse-area"
              d="M0 171 C55 168 62 128 112 133 S176 85 228 104 S304 53 351 70 S421 29 468 45 S516 21 540 25 L540 210 L0 210Z"
            />
            <path
              className="pulse-line"
              d="M0 171 C55 168 62 128 112 133 S176 85 228 104 S304 53 351 70 S421 29 468 45 S516 21 540 25"
            />
            {[112, 228, 351, 468].map((x, index) => (
              <circle key={x} cx={x} cy={[133, 104, 70, 45][index]} r="4" />
            ))}
          </svg>
          <div className="map-caption">
            <span>
              <Radio /> SERVICE SIGNAL
            </span>
            <strong>
              98.4% <small>ON TIME</small>
            </strong>
          </div>
        </div>
        <div className="live-services">
          <div className="live-services-head">
            <span>ACTIVE SERVICES</span>
            <b>{Math.max(activeSchedules, services.length)} live</b>
          </div>
          {services.map((service, index) => (
            <Link
              href="/schedules"
              key={service.coach}
              className="live-service-row"
            >
              <i className="service-number">0{index + 1}</i>
              <span>
                <strong>{service.route}</strong>
                <small>
                  <BusFront /> {service.coach} • ETA {service.eta}
                </small>
                <em>
                  <i style={{ width: `${service.progress}%` }} />
                </em>
              </span>
              <b>
                {service.state}
                <ArrowUpRight />
              </b>
            </Link>
          ))}
        </div>
      </div>
      <footer>
        <span>
          <BusFront />
          <b>{activeBuses}</b> coaches active
        </span>
        <span>
          <MapPin />
          <b>{activeSchedules}</b> schedules live
        </span>
        <span className={openSafety ? "attention" : ""}>
          <ShieldCheck />
          <b>{openSafety || "0"}</b> safety alerts
        </span>
        <Link href="/fleet-tracking">
          Open live fleet map <ArrowUpRight />
        </Link>
      </footer>
    </section>
  );
}
