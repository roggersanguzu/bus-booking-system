import Link from "next/link";
import {
  ArrowUpRight,
  BusFront,
  Gauge,
  MapPin,
  Navigation,
  Radio,
  ShieldCheck,
  UsersRound,
} from "lucide-react";

export function AdvancedBusScene() {
  return (
    <div
      className="bus-scene"
      aria-label="Animated smart coach travelling on a monitored route"
    >
      <div className="bus-scene-grid" aria-hidden="true" />
      <div className="bus-scene-glow" aria-hidden="true" />
      <div className="scene-topline">
        <span>
          <i /> NETWORK ONLINE
        </span>
        <span className="mono">BB-042 • 00°19&apos;N</span>
      </div>
      <div className="telemetry-card telemetry-speed">
        <i>
          <Gauge />
        </i>
        <span>
          <small>CRUISING</small>
          <strong>
            78 <em>km/h</em>
          </strong>
        </span>
      </div>
      <div className="telemetry-card telemetry-passengers">
        <i>
          <UsersRound />
        </i>
        <span>
          <small>OCCUPANCY</small>
          <strong>48 / 60</strong>
        </span>
      </div>
      <div className="bus-stage" aria-hidden="true">
        <div className="bus-shadow" />
        <div className="smart-bus">
          <div className="bus-roof">
            <span />
            <span />
            <span />
          </div>
          <div className="bus-body">
            <div className="bus-front-panel">
              <div className="bus-windshield">
                <span>BUS BOOKING</span>
                <i />
              </div>
              <div className="bus-lights">
                <i />
                <i />
              </div>
            </div>
            <div className="bus-side-panel">
              <div className="bus-windows">
                {Array.from({ length: 6 }, (_, index) => (
                  <i key={index} />
                ))}
              </div>
              <div className="bus-livery">
                <BusFront />
                <span>BUS BOOKING</span>
                <small>SMART INTERCITY</small>
              </div>
              <div className="bus-door">
                <i />
                <i />
              </div>
            </div>
            <div className="bus-lower">
              <span />
              <span />
              <span />
            </div>
          </div>
          <div className="bus-wheel wheel-rear">
            <i />
          </div>
          <div className="bus-wheel wheel-front">
            <i />
          </div>
        </div>
        <div className="road-plane">
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="route-console">
        <div className="route-console-head">
          <span>
            <Radio /> LIVE ROUTE
          </span>
          <strong>On time</strong>
        </div>
        <div className="route-console-cities">
          <span>
            <small>DEPARTED</small>
            <b>Kampala</b>
          </span>
          <i>
            <span />
            <Navigation />
          </i>
          <span>
            <small>DESTINATION</small>
            <b>Arua</b>
          </span>
        </div>
        <div className="route-progress">
          <span />
        </div>
        <div className="route-console-meta">
          <span>
            <MapPin /> 312 km covered
          </span>
          <span>2h 41m remaining</span>
        </div>
      </div>
      <Link href="/track-booking" className="scene-track-link">
        <ShieldCheck /> View live tracking <ArrowUpRight />
      </Link>
    </div>
  );
}
