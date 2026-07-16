"use client";

import { useEffect, useState } from "react";

const words = ["further.", "smarter.", "your way.", "with confidence."];

export function AnimatedHeroHeadline() {
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState(words[0]);
  const [deleting, setDeleting] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const word = words[wordIndex];
    const complete = text === word;
    const empty = text.length === 0;
    const delay = complete && deleting ? 1500 : deleting ? 48 : empty ? 260 : 82;
    const timer = window.setTimeout(() => {
      if (deleting) {
        if (empty) {
          setWordIndex((wordIndex + 1) % words.length);
          setDeleting(false);
        } else {
          setText((current) => current.slice(0, -1));
        }
      } else if (complete) {
        setDeleting(true);
      } else {
        setText(word.slice(0, text.length + 1));
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [deleting, text, wordIndex]);

  return (
    <h1 className="animated-hero-title">
      <span>Uganda is waiting.</span>
      <span aria-hidden="true">
        Go <em className="typed-hero-word">{text}<i /></em>
      </span>
      <span className="sr-only">Go further, smarter and with confidence.</span>
    </h1>
  );
}
