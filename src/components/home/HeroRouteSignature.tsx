export function HeroRouteSignature() {
  return (
    <div className="hero-route-signature" aria-hidden="true">
      <div className="route-vapour vapour-one">GO</div>
      <div className="route-vapour vapour-two">EXPLORE</div>
      <div className="route-vapour vapour-three">ARRIVE</div>
      <svg viewBox="0 0 560 88" role="presentation">
        <path
          className="signature-route-shadow"
          d="M8 63 C105 24 176 82 270 49 S438 36 548 17"
        />
        <path
          className="signature-route"
          d="M8 63 C105 24 176 82 270 49 S438 36 548 17"
        />
        <circle className="route-origin" cx="8" cy="63" r="5" />
        <circle className="route-destination" cx="548" cy="17" r="6" />
      </svg>
      <div className="signature-coach">
        <span className="coach-window" />
        <span className="coach-window" />
        <span className="coach-window" />
        <i className="signature-wheel wheel-one" />
        <i className="signature-wheel wheel-two" />
      </div>
      <span className="signature-caption">A journey drawn around you</span>
    </div>
  );
}
