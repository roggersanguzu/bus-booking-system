"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, LoaderCircle, Search, ShieldX } from "lucide-react";
import type { PublicTicket } from "@/types/booking";

export function TicketVerifyForm({
  initialCode = "",
  initialResult = null,
}: {
  initialCode?: string;
  initialResult?: { valid: boolean; ticket: PublicTicket } | null;
}) {
  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    valid: boolean;
    ticket: PublicTicket;
  } | null>(initialResult);
  const [error, setError] = useState("");
  const verify = async (event?: FormEvent) => {
    event?.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch(
        `/api/qr/verify?code=${encodeURIComponent(code.trim())}`,
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setResult(data);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to verify ticket",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="verify-widget">
      <form onSubmit={verify}>
        <label>
          Ticket or verification code
          <div>
            <Search size={18} />
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. TKT-MABC123-ABC123"
              autoFocus
            />
            <button
              className="button primary"
              disabled={loading || code.trim().length < 6}
            >
              {loading ? <LoaderCircle className="spin" /> : "Verify ticket"}
            </button>
          </div>
        </label>
      </form>
      {error && (
        <div className="verify-result invalid">
          <ShieldX />
          <div>
            <strong>Ticket not verified</strong>
            <span>{error}</span>
          </div>
        </div>
      )}
      {result && (
        <div className={`verify-result ${result.valid ? "valid" : "invalid"}`}>
          {result.valid ? <CheckCircle2 /> : <ShieldX />}
          <div>
            <strong>
              {result.valid
                ? "Valid Bus Booking ticket"
                : "Ticket is not valid for travel"}
            </strong>
            <span>
              {result.ticket.booking.passengers
                .map((p) => `${p.firstName} ${p.lastName}`)
                .join(", ")}{" "}
              · {result.ticket.booking.trip.from} to{" "}
              {result.ticket.booking.trip.to} ·{" "}
              {result.ticket.booking.trip.travelDate}
            </span>
            <Link href={`/ticket/${result.ticket.id}`}>Open full ticket →</Link>
          </div>
        </div>
      )}
    </div>
  );
}
