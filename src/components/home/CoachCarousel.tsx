"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BusFront } from "lucide-react";
const slides = [
  {
    image: "/coaches/coach-1.jpg",
    label: "Bus Booking Classic",
    detail: "60-seat intercity coach",
  },
  {
    image: "/coaches/coach-2.jpg",
    label: "Bus Booking Premium",
    detail: "West Nile corridor comfort",
  },
  {
    image: "/coaches/coach-3.jpg",
    label: "Bus Booking Journey",
    detail: "Comfort across every kilometre",
  },
];
export function CoachCarousel() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const timer = setInterval(
      () => setActive((v) => (v + 1) % slides.length),
      5500,
    );
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="coach-showcase">
      <div className="coach-stage">
        {slides.map((slide, index) => (
          <div
            className={`coach-slide ${index === active ? "active" : ""}`}
            key={slide.image}
            style={{
              backgroundImage: `linear-gradient(155deg,rgba(6,35,47,.08),rgba(6,35,47,.8)),url(${slide.image})`,
            }}
          >
            <div className="coach-caption">
              <span>
                <BusFront /> FLEET {String(index + 1).padStart(2, "0")}
              </span>
              <h3>{slide.label}</h3>
              <p>{slide.detail}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="coach-controls">
        <button
          onClick={() =>
            setActive((v) => (v - 1 + slides.length) % slides.length)
          }
          aria-label="Previous coach"
        >
          <ArrowLeft />
        </button>
        <div>
          {slides.map((_, i) => (
            <button
              className={i === active ? "active" : ""}
              onClick={() => setActive(i)}
              aria-label={`Show coach ${i + 1}`}
              key={i}
            />
          ))}
        </div>
        <button
          onClick={() => setActive((v) => (v + 1) % slides.length)}
          aria-label="Next coach"
        >
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}
