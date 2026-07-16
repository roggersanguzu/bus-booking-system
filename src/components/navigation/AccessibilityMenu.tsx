"use client";

import { Accessibility, Check, Contrast, Eye, Minus, Plus, RotateCcw, X } from "lucide-react";
import { useEffect, useState } from "react";

type Preference = "grayscale" | "contrast" | "colorVision" | "reduceMotion";

const defaults = { textSize: 0, grayscale: false, contrast: false, colorVision: false, reduceMotion: false };

export function AccessibilityMenu() {
  const [open, setOpen] = useState(false);
  const [preferences, setPreferences] = useState(defaults);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("bus-booking-accessibility");
    if (saved) {
      try { setPreferences({ ...defaults, ...JSON.parse(saved) }); } catch { /* use defaults */ }
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.dataset.textSize = String(preferences.textSize);
    root.classList.toggle("a11y-grayscale", preferences.grayscale);
    root.classList.toggle("a11y-contrast", preferences.contrast);
    root.classList.toggle("a11y-color-vision", preferences.colorVision);
    root.classList.toggle("a11y-reduce-motion", preferences.reduceMotion);
    localStorage.setItem("bus-booking-accessibility", JSON.stringify(preferences));
  }, [preferences, ready]);

  const toggle = (key: Preference) => setPreferences((current) => ({ ...current, [key]: !current[key] }));
  const resize = (change: number) => setPreferences((current) => ({ ...current, textSize: Math.max(-1, Math.min(2, current.textSize + change)) }));

  return (
    <div className="accessibility-menu">
      <button className="icon-button accessibility-trigger" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="accessibility-panel" aria-label="Accessibility settings">
        {open ? <X /> : <Accessibility />}
      </button>
      {open && <>
        <button className="accessibility-backdrop" type="button" onClick={() => setOpen(false)} aria-label="Close accessibility settings" />
        <section id="accessibility-panel" className="accessibility-panel" aria-label="Accessibility settings">
          <header><span><Accessibility /> Accessibility</span><small>Personalise your view</small></header>
          <div className="text-size-control"><span><b>Text size</b><small>Zoom readable content</small></span><div><button onClick={() => resize(-1)} disabled={preferences.textSize <= -1} aria-label="Decrease text size"><Minus /></button><strong>{100 + preferences.textSize * 12}%</strong><button onClick={() => resize(1)} disabled={preferences.textSize >= 2} aria-label="Increase text size"><Plus /></button></div></div>
          <button className={preferences.contrast ? "active" : ""} onClick={() => toggle("contrast")}><Contrast /><span><b>High contrast</b><small>Sharper text and controls</small></span>{preferences.contrast && <Check />}</button>
          <button className={preferences.grayscale ? "active" : ""} onClick={() => toggle("grayscale")}><Eye /><span><b>Greyscale</b><small>Remove interface colour</small></span>{preferences.grayscale && <Check />}</button>
          <button className={preferences.colorVision ? "active" : ""} onClick={() => toggle("colorVision")}><i className="color-vision-icon" /><span><b>Colour-safe palette</b><small>Blue and amber indicators</small></span>{preferences.colorVision && <Check />}</button>
          <button className={preferences.reduceMotion ? "active" : ""} onClick={() => toggle("reduceMotion")}><i className="motion-icon" /><span><b>Reduce motion</b><small>Pause non-essential animation</small></span>{preferences.reduceMotion && <Check />}</button>
          <button className="accessibility-reset" onClick={() => setPreferences(defaults)}><RotateCcw /> Reset settings</button>
        </section>
      </>}
    </div>
  );
}
