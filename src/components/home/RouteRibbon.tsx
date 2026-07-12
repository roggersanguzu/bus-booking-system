"use client";
import { useEffect, useRef, useState } from "react";
import { ShieldCheck } from "lucide-react";

export function RouteRibbon() {
  const pathRef = useRef<SVGPathElement>(null);
  const [ready, setReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    const el = pathRef.current;
    if (el) {
      // Measure the real path length so the draw-in animation traces the
      // exact line, instead of guessing a dash length that doesn't match.
      const length = el.getTotalLength();
      el.style.setProperty("--path-length", String(length));
    }
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="hero-visual" aria-hidden="true">
      <span className="distance-tag">505 KM · ~8 HRS</span>
      <svg
        className="ribbon-frame"
        viewBox="0 0 480 520"
        xmlns="http://www.w3.org/2000/svg"
        xmlnsXlink="http://www.w3.org/1999/xlink"
      >
        <path className="river-path" d="M 40 40 Q 200 140 180 250 T 300 470" />
        <path
          id="route-path"
          ref={pathRef}
          className={`ribbon-path ${ready ? "draw" : ""}`}
          d="M 60 55 Q 210 150 190 255 T 320 480"
        />

        <g className="waypoint origin" transform="translate(60,55)">
          <circle r="7" />
          <text x="14" y="-8">
            KAMPALA
          </text>
        </g>

        <g className="waypoint" transform="translate(178,205)">
          <circle r="6" />
          <circle className="pulse-ring" cx="0" cy="0" r="6" />
          <circle className="pulse-dot" r="4" />
          <text x="14" y="4">
            KARUMA
          </text>
        </g>

        <g className="waypoint" transform="translate(228,340)">
          <circle r="5" />
          <text x="12" y="4">
            PAKWACH
          </text>
        </g>

        <g className="waypoint dest" transform="translate(320,480)">
          <circle r="7" />
          <text x="-56" y="-10">
            ARUA
          </text>
        </g>

        {!reducedMotion && (
          <circle className="live-marker" r="5">
            <animateMotion dur="7s" repeatCount="indefinite" rotate="auto">
              <mpath href="#route-path" xlinkHref="#route-path" />
            </animateMotion>
          </circle>
        )}
      </svg>
      <div className="ribbon-card">
        <ShieldCheck size={22} />
        <span>
          <strong>Karuma crossing</strong>
          <small>Monitored in real time — every trip, every driver</small>
        </span>
      </div>
    </div>
  );
}
