"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LoaderCircle,
  LockKeyhole,
  Phone,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { BookingSteps } from "@/components/booking/BookingSteps";
import { BookingSummary } from "@/components/booking/BookingSummary";
import { useBookingStore } from "@/store/bookingStore";

export default function PaymentPage() {
  const router = useRouter();
  const { hydrated, trip, seats, booking } = useBookingStore();
  const [phone, setPhone] = useState(booking?.passengers[0]?.phone || "+256");
  const [state, setState] = useState<
    "idle" | "requesting" | "approving" | "failed"
  >("idle");
  const [error, setError] = useState("");
  const [sandbox, setSandbox] = useState(false);
  useEffect(() => {
    if (hydrated && (!trip || !booking)) router.replace("/booking");
  }, [hydrated, trip, booking, router]);
  if (!hydrated || !trip || !booking)
    return <div className="booking-loading">Loading secure payment...</div>;
  const pay = async () => {
    if (!/^\+?256\d{9}$/.test(phone))
      return setError(
        "Enter a valid MTN Uganda number, for example +256772123456.",
      );
    setState("requesting");
    setError("");
    try {
      const initiated = await fetch("/api/payments/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingReference: booking.reference,
          phone,
          method: "mtn_momo",
        }),
      });
      const started = await initiated.json();
      if (!initiated.ok)
        throw new Error(started.error || "Payment request failed");
      setSandbox(started.payment.mode === "sandbox");
      setState("approving");
      let verified;
      for (let attempt = 0; attempt < 12; attempt++) {
        if (attempt) await new Promise((resolve) => setTimeout(resolve, 3000));
        const response = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paymentReference: started.payment.reference }),
        });
        verified = await response.json();
        if (!response.ok)
          throw new Error(verified.error || "Verification failed");
        if (verified.payment.status === "successful") {
          router.replace(
            `/booking/success?reference=${encodeURIComponent(verified.bookingReference)}`,
          );
          return;
        }
        if (verified.payment.status === "failed")
          throw new Error(
            "The payment was declined. Check your balance and try again.",
          );
      }
      throw new Error(
        "Payment is still pending. You can retry verification without being charged twice.",
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Payment failed");
      setState("failed");
    }
  };
  return (
    <>
      <BookingSteps current={3} />
      <div className="booking-grid">
        <section className="booking-panel">
          <div className="panel-heading">
            <div>
              <span className="booking-kicker">Secure payment</span>
              <h1>Pay with MTN MoMo</h1>
              <p>We will send a payment approval prompt to your phone.</p>
            </div>
            <span className="secure-chip">
              <LockKeyhole size={16} /> Encrypted
            </span>
          </div>
          <div className="payment-method active">
            <span className="momo-mark">MoMo</span>
            <div>
              <strong>MTN Mobile Money</strong>
              <small>Instant confirmation. No card required.</small>
            </div>
            <ShieldCheck size={20} />
          </div>
          <div className="payment-form">
            <label>
              MTN MoMo phone number
              <div className="phone-field">
                <Phone size={17} />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  inputMode="tel"
                  autoComplete="tel"
                />
              </div>
            </label>
            <p>
              <Smartphone size={16} /> Keep your phone nearby. Enter your PIN
              only in the secure MTN prompt. Bus Booking App will never ask for it.
            </p>
          </div>
          {sandbox && (
            <div className="sandbox-payment-notice">
              <ShieldCheck />
              <span>
                <strong>MTN sandbox trial</strong>
                <small>
                  No real money will be taken. Sandbox tests may complete
                  without sending a prompt to your phone.
                </small>
              </span>
            </div>
          )}
          {state === "approving" && (
            <div className="approval-state">
              <LoaderCircle className="spin" />
              <div>
                <strong>
                  {sandbox
                    ? "Checking the MTN test response"
                    : "Approve the request on your phone"}
                </strong>
                <span>
                  {sandbox
                    ? "Your wallet is not being charged."
                    : "Waiting securely for MTN confirmation..."}
                </span>
              </div>
            </div>
          )}
          {error && (
            <p className="booking-error" role="alert">
              {error}
            </p>
          )}
          <div className="panel-actions payment-action">
            <span>
              Booking <strong>{booking.reference}</strong>
            </span>
            <button
              className="button primary momo-button"
              disabled={state === "requesting" || state === "approving"}
              onClick={pay}
            >
              {state === "requesting" ? (
                <>
                  <LoaderCircle className="spin" size={16} /> Sending request...
                </>
              ) : (
                <>Pay UGX {booking.total.toLocaleString("en-UG")}</>
              )}
            </button>
          </div>
          <p className="sandbox-note">
            Development note: with sandbox mode and no MoMo credentials,
            approval is safely simulated. Add production keys in{" "}
            <code>.env</code> when ready.
          </p>
        </section>
        <BookingSummary trip={trip} seats={seats} />
      </div>
    </>
  );
}
