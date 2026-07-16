"use client";
import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import {
  ArrowLeft,
  ArrowRight,
  BusFront,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  TicketCheck,
  UserRound,
} from "lucide-react";
import { ThemeToggle } from "@/components/navigation/ThemeToggle";
import "../login/login.css";
import "../login/auth-enhancements.css";
type Fields = Record<string, string>;
export default function RegisterPage() {
  const router = useRouter();
  const [values, setValues] = useState({
      name: "",
      email: "",
      phone: "",
      password: "",
    }),
    [show, setShow] = useState(false),
    [accepted, setAccepted] = useState(false),
    [fields, setFields] = useState<Fields>({}),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(false);
  const checks = useMemo(
    () => [
      { label: "8+ characters", ok: values.password.length >= 8 },
      {
        label: "Upper and lowercase",
        ok: /[A-Z]/.test(values.password) && /[a-z]/.test(values.password),
      },
      { label: "At least one number", ok: /\d/.test(values.password) },
    ],
    [values.password],
  );
  const strength = checks.filter((x) => x.ok).length;
  function change(key: keyof typeof values, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    setFields((v) => ({ ...v, [key]: "" }));
    setError("");
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!accepted) {
      setError("Confirm the privacy and account terms before continuing.");
      return;
    }
    setLoading(true);
    setError("");
    const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      }),
      data = await response.json();
    if (!response.ok) {
      setError(data.error || "Unable to create account");
      setFields(
        Object.fromEntries(
          Object.entries(data.fields || {}).map(([k, v]) => [
            k,
            (v as string[])[0],
          ]),
        ),
      );
      setLoading(false);
      return;
    }
    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });
    if (result?.ok) {
      router.replace("/account");
      router.refresh();
      return;
    }
    router.replace("/login?registered=1");
  }
  return (
    <main className="login-page register-page">
      <section className="login-story register-story">
        <Link href="/" className="login-brand">
          <span>
            <BusFront />
          </span>
          BUS BOOKING <small>SMART TRAVEL APP</small>
        </Link>
        <div>
          <span className="login-kicker">
            <Sparkles /> PASSENGER MEMBERSHIP
          </span>
          <h1>
            Your journeys,
            <br />
            beautifully organised.
          </h1>
          <p>
            Create one secure account for tickets, upcoming departures, coach
            tracking and support conversations.
          </p>
          <div className="register-benefits">
            <span>
              <TicketCheck />
              <b>Ticket library</b>
              <small>Every booking in one place</small>
            </span>
            <span>
              <ShieldCheck />
              <b>Safety connected</b>
              <small>Follow cases securely</small>
            </span>
            <span>
              <CheckCircle2 />
              <b>Always free</b>
              <small>No account or ticket fee</small>
            </span>
          </div>
        </div>
        <small>Encrypted credentials · Privacy-first passenger access</small>
      </section>
      <section className="login-form-side register-form-side">
        <div className="auth-page-tools">
          <Link href="/" className="auth-back">
            <ArrowLeft /> Back to home
          </Link>
          <ThemeToggle />
        </div>
        <form onSubmit={submit} noValidate className="register-card">
          <span className="login-mobile-logo">
            <BusFront /> Bus Booking App
          </span>
          <div className="register-progress">
            <span className="active">1</span>
            <i />
            <span>2</span>
            <small>ACCOUNT DETAILS</small>
            <small>START TRAVELLING</small>
          </div>
          <div className="login-heading">
            <span>JOIN BUS BOOKING</span>
            <h2>Create your passenger account</h2>
            <p>
              Free membership. Your bookings connect automatically through your
              email.
            </p>
          </div>
          {error && (
            <div className="login-alert" role="alert">
              {error}
            </div>
          )}
          <div className="register-grid">
            <label className={`full ${fields.name ? "field-invalid" : ""}`}>
              <span>Full name</span>
              <div>
                <UserRound />
                <input
                  value={values.name}
                  onChange={(e) => change("name", e.target.value)}
                  autoComplete="name"
                  placeholder="e.g. Sarah Aciro"
                />
              </div>
              {fields.name ? (
                <small>{fields.name}</small>
              ) : (
                <small className="field-hint">
                  Use the name that will appear on your tickets.
                </small>
              )}
            </label>
            <label className={fields.email ? "field-invalid" : ""}>
              <span>Email address</span>
              <div>
                <Mail />
                <input
                  type="email"
                  value={values.email}
                  onChange={(e) => change("email", e.target.value)}
                  autoComplete="email"
                  placeholder="you@example.com"
                />
              </div>
              {fields.email && <small>{fields.email}</small>}
            </label>
            <label className={fields.phone ? "field-invalid" : ""}>
              <span>Ugandan phone</span>
              <div>
                <Phone />
                <input
                  value={values.phone}
                  onChange={(e) => change("phone", e.target.value)}
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="+256 772 123456"
                />
              </div>
              {fields.phone && <small>{fields.phone}</small>}
            </label>
            <label
              className={`full password-field ${fields.password ? "field-invalid" : ""}`}
            >
              <span>Create a password</span>
              <div>
                <LockKeyhole />
                <input
                  type={show ? "text" : "password"}
                  value={values.password}
                  onChange={(e) => change("password", e.target.value)}
                  autoComplete="new-password"
                  placeholder="Create a secure password"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  {show ? <EyeOff /> : <Eye />}
                </button>
              </div>
              {fields.password && <small>{fields.password}</small>}
              <div className={`password-strength strength-${strength}`}>
                <i />
                <i />
                <i />
              </div>
              <div className="password-checks">
                {checks.map((item) => (
                  <span className={item.ok ? "ok" : ""} key={item.label}>
                    <CheckCircle2 />
                    {item.label}
                  </span>
                ))}
              </div>
            </label>
          </div>
          <label className="register-consent">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
            />
            <span>
              <b>Protect my passenger account</b>
              <small>
                I agree to responsible account use and the secure processing of
                my travel information.
              </small>
            </span>
          </label>
          <div className="register-submit-row">
            <span>
              <ShieldCheck /> Secured with encrypted credentials
            </span>
            <button className="button primary login-submit" disabled={loading}>
              {loading ? (
                "Creating your account…"
              ) : (
                <>
                  Create passenger account <ArrowRight />
                </>
              )}
            </button>
          </div>
          <p className="login-help">
            Already registered?{" "}
            <Link href="/login">Sign in to your account</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
