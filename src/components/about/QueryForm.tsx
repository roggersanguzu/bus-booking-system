"use client";
import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, MessageSquareText } from "lucide-react";

const categories = [
  "General inquiry",
  "Booking support",
  "Partnership / press",
  "Feedback",
];

export function QueryForm() {
  const [status, setStatus] = useState<
    "idle" | "submitting" | "sent" | "error"
  >("idle");
  const [reference, setReference] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json().catch(() => ({}));
      setReference(data.reference ?? `NS-${Date.now().toString().slice(-6)}`);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="success-panel">
        <CheckCircle2 />
        <h2>Message sent</h2>
        <p>
          Our team typically replies within one business day. Keep this
          reference for your records.
        </p>
        <strong>{reference}</strong>
      </div>
    );
  }

  return (
    <form className="safety-form" onSubmit={handleSubmit}>
      <div className="form-intro">
        <MessageSquareText />
        <div>
          <h2>Send us a message</h2>
          <p>
            For urgent, in-trip safety concerns, use the Safety Center instead
            of this form.
          </p>
        </div>
      </div>

      <div className="form-grid">
        <label>
          <span>FULL NAME</span>
          <input name="name" type="text" required placeholder="Aisha Namono" />
        </label>
        <label>
          <span>EMAIL</span>
          <input
            name="email"
            type="email"
            required
            placeholder="you@example.com"
          />
        </label>
        <label>
          <span>PHONE (OPTIONAL)</span>
          <input name="phone" type="tel" placeholder="+256 7XX XXX XXX" />
        </label>
        <label>
          <span>CATEGORY</span>
          <select name="category" defaultValue={categories[0]}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>

      <label>
        <span>MESSAGE</span>
        <textarea
          name="message"
          rows={5}
          required
          placeholder="How can we help?"
        />
      </label>

      {status === "error" && (
        <div className="form-error">
          Something went wrong sending your message. Please try again, or call
          us directly.
        </div>
      )}

      <button
        className="button primary"
        type="submit"
        disabled={status === "submitting"}
      >
        {status === "submitting" ? (
          <Loader2 size={18} className="spin" />
        ) : null}
        {status === "submitting" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
