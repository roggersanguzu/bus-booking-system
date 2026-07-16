"use client";
import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BusFront,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import "./login.css";
import "./auth-enhancements.css";
type Errors = { email?: string; password?: string; form?: string };
export default function LoginPage() {
  const router = useRouter(),
    query = useSearchParams();
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [show, setShow] = useState(false),
    [loading, setLoading] = useState(false),
    [errors, setErrors] = useState<Errors>({});
  async function submit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email))
      next.email = "Enter the email address linked to your account.";
    if (password.length < 8)
      next.password = "Your password must contain at least 8 characters.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    if (result?.error) {
      setErrors({
        form:
          result.error === "CredentialsSignin"
            ? "The email or password is incorrect."
            : result.error,
      });
      setLoading(false);
      return;
    }
    const session = await fetch("/api/auth/session").then((r) => r.json());
    const fallback =
      session?.user?.role === "passenger" ? "/account" : "/dashboard";
    router.replace(query.get("callbackUrl") || fallback);
    router.refresh();
  }
  return (
    <main className="login-page">
      <Link href="/" className="login-back">
        <ArrowLeft /> Back to home
      </Link>
      <section className="login-story">
        <Link href="/" className="login-brand">
          <span>
            <BusFront />
          </span>
          BUS BOOKING <small>SMART TRAVEL APP</small>
        </Link>
        <div>
          <span className="login-kicker">
            <ShieldCheck /> SECURE ACCOUNT PORTAL
          </span>
          <h1>
            Every journey,
            <br />
            under control.
          </h1>
          <p>
            Bookings, tickets, fleet readiness, payments and passenger safety in
            one secure view.
          </p>
          <div className="login-trust">
            <span>
              <strong>60</strong> seats monitored per coach
            </span>
            <span>
              <strong>24/7</strong> safety operations coverage
            </span>
            <span>
              <strong>Live</strong> trip and ticket status
            </span>
          </div>
        </div>
        <small>Protected Bus Booking App access</small>
      </section>
      <section className="login-form-side">
        <form onSubmit={submit} noValidate>
          <span className="login-mobile-logo">
            <BusFront /> Bus Booking App
          </span>
          <div className="login-heading">
            <span>WELCOME BACK</span>
            <h2>Sign in</h2>
            <p>Access your staff or passenger account.</p>
          </div>
          {errors.form && (
            <div className="login-alert" role="alert">
              {errors.form}
            </div>
          )}
          <label className={errors.email ? "field-invalid" : ""}>
            <span>Email address</span>
            <div>
              <Mail />
              <input
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((v) => ({
                    ...v,
                    email: undefined,
                    form: undefined,
                  }));
                }}
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
              />
            </div>
            {errors.email && <small>{errors.email}</small>}
          </label>
          <label className={errors.password ? "field-invalid" : ""}>
            <span>Password</span>
            <div>
              <LockKeyhole />
              <input
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors((v) => ({
                    ...v,
                    password: undefined,
                    form: undefined,
                  }));
                }}
                type={show ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff /> : <Eye />}
              </button>
            </div>
            {errors.password && <small>{errors.password}</small>}
          </label>
          <div className="login-options">
            <label>
              <input type="checkbox" /> Keep me signed in
            </label>
            <Link href="/contact">Forgot password?</Link>
          </div>
          <button className="button primary login-submit" disabled={loading}>
            {loading ? (
              "Signing in..."
            ) : (
              <>
                Sign in securely <ArrowRight />
              </>
            )}
          </button>
          <p className="login-help">
            Travelling with us?{" "}
            <Link href="/register">Create a passenger account</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
