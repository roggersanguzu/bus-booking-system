"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BusFront, LoaderCircle, Radio, Search, ShieldCheck } from "lucide-react";

export function LiveTrackingCodeForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const value = code.trim().toUpperCase();
    if (!value) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/tracking/${encodeURIComponent(value)}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.trackingCode) throw new Error(data.error || "Tracking code not found");
      router.push(`/tracking/${encodeURIComponent(data.trackingCode)}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Tracking code not found");
      setLoading(false);
    }
  }

  return <section id="track-live" className="landing-live-tracker" aria-labelledby="landing-live-title">
    <div className="container landing-live-grid">
      <div className="landing-live-copy">
        <span><i /><Radio /> FAMILY LIVE TRACKING</span>
        <h2 id="landing-live-title">See their coach moving live.</h2>
        <p>Ask the driver or passenger for the family tracking code generated when the driver connects their phone.</p>
        <div><ShieldCheck /> No account or booking details required</div>
        <Link className="view-live-buses-link" href="/live-buses">View all buses in transit →</Link>
      </div>
      <form className="landing-code-form" onSubmit={submit}>
        <label htmlFor="family-tracking-code"><BusFront /><span><small>ENTER TRACKING CODE</small><input id="family-tracking-code" value={code} onChange={(event) => { setCode(event.target.value.toUpperCase()); setError(""); }} placeholder="NSC-XXXX-XXXX" autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={20} required/></span></label>
        <button className="button primary" disabled={loading}>{loading ? <LoaderCircle className="spin" /> : <Search />} {loading ? "Finding live coach…" : "Track bus live"}</button>
        {error && <p role="alert">{error}. Check the code or confirm the driver is still connected.</p>}
        <small>Location refreshes automatically while the driver shares GPS.</small>
      </form>
    </div>
  </section>;
}
