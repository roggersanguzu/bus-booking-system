"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, Loader2, ShieldAlert } from "lucide-react";

type Topic =
  | "General inquiry"
  | "Booking & tickets"
  | "Group / charter booking"
  | "Lost property"
  | "Partnership & media"
  | "Safety concern";

const TOPICS: Topic[] = [
  "General inquiry",
  "Booking & tickets",
  "Group / charter booking",
  "Lost property",
  "Partnership & media",
  "Safety concern",
];

interface FormState {
  name: string;
  email: string;
  phone: string;
  topic: Topic;
  message: string;
}

const INITIAL_STATE: FormState = {
  name: "",
  email: "",
  phone: "",
  topic: "General inquiry",
  message: "",
};

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function ContactForm() {
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string,string>>({});

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const next:Record<string,string>={};if(form.name.trim().length<2)next.name="Enter your full name.";if(!isValidEmail(form.email))next.email="Enter a valid email address so we can reply.";if(form.phone&&!/^\+?256\d{9}$/.test(form.phone))next.phone="Use a Ugandan number such as +256772123456.";if(form.message.trim().length<10)next.message="Please explain how we can help in at least 10 characters.";setFields(next);if(Object.keys(next).length){document.querySelector<HTMLElement>(".contact-field-error input, .contact-field-error textarea")?.focus();return;}

    setStatus("submitting");
    try {
      const response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});const data=await response.json();if(!response.ok){if(data.fields)setFields(Object.fromEntries(Object.entries(data.fields).map(([key,value])=>[key,(value as string[])[0]])));throw new Error(data.error||"Unable to send message");}setReference(data.reference);
      setStatus("success");
    } catch {
      setStatus("error");
      setError("Something went wrong sending your message. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <div className="success-panel">
        <CheckCircle2 />
        <h2>Message sent</h2>
        <p>
          Thanks, {form.name.split(" ")[0] || "there"}. Our team typically replies within one
          business day. Keep this reference for your records.
        </p>
        <strong className="mono">{reference}</strong>
        <button
          type="button"
          className="button secondary"
          onClick={() => {
            setForm(INITIAL_STATE);
            setStatus("idle");
          }}
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className="safety-form" onSubmit={handleSubmit} noValidate>
      <div className="form-intro">
        <ShieldAlert />
        <div>
          <h2>Send us a message</h2>
          <p>We read every booking question, feedback message and general enquiry.</p>
        </div>
      </div>

      <div className="form-grid">
        <label className={fields.name?"contact-field-error":""}>
          <span>FULL NAME</span>
          <input
            type="text"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="Aber Grace"
            autoComplete="name"
            required
            aria-invalid={Boolean(fields.name)}
          />
          {fields.name&&<small>{fields.name}</small>}
        </label>
        <label className={fields.email?"contact-field-error":""}>
          <span>EMAIL</span>
          <input
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
            aria-invalid={Boolean(fields.email)}
          />
          {fields.email&&<small>{fields.email}</small>}
        </label>
        <label className={fields.phone?"contact-field-error":""}>
          <span>PHONE (OPTIONAL)</span>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder="+256 7XX XXX XXX"
            autoComplete="tel"
          />
          {fields.phone&&<small>{fields.phone}</small>}
        </label>
        <label>
          <span>TOPIC</span>
          <select value={form.topic} onChange={(e) => update("topic", e.target.value as Topic)}>
            {TOPICS.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
        </label>
      </div>

      {form.topic === "Safety concern" && (
        <div className="location-box" role="note">
          <div>
            <AlertTriangle color="var(--alert)" />
            <span>
              <strong>Use Safety Center for faster response</strong>
              <small>Safety reports go straight to our operations team, day or night.</small>
            </span>
          </div>
          <Link href="/safety/report" className="button primary">
            Open Safety Center <ArrowRight size={16} />
          </Link>
        </div>
      )}

      <label className={fields.message?"contact-field-error":""}>
        <span>MESSAGE</span>
        <textarea
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          placeholder="Tell us how we can help..."
          rows={5}
          required
          aria-invalid={Boolean(fields.message)}
        />
        {fields.message&&<small>{fields.message}</small>}
      </label>

      {error && <p className="form-error">{error}</p>}

      <p className="privacy-note">
        <ShieldAlert size={16} />
        We only use your details to respond to this message.
      </p>

      <button type="submit" className="button primary" disabled={status === "submitting"} style={{ width: "100%" }}>
        {status === "submitting" ? (
          <>
            <Loader2 size={18} className="spin" /> Sending...
          </>
        ) : (
          <>
            Send message <ArrowRight size={16} />
          </>
        )}
      </button>
    </form>
  );
}
