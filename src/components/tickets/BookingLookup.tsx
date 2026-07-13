"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Search } from "lucide-react";

export function BookingLookup({initialReference=""}:{initialReference?:string}) {
  const router = useRouter();
  const [reference, setReference] = useState(initialReference.toUpperCase());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setLoading(true); setError("");
    try { const response = await fetch(`/api/bookings/${encodeURIComponent(reference.trim())}`); const data = await response.json(); if (!response.ok) throw new Error(data.error); if (data.booking.ticketId) router.push(`/ticket/${data.booking.ticketId}`); else throw new Error(`Booking ${data.booking.reference} is ${data.booking.status.replace("_", " ")}. Complete payment from the device where you started it, or contact support.`); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Booking not found"); setLoading(false); }
  };
  return <form className="booking-lookup" onSubmit={submit}><label>Booking reference<div><Search/><input value={reference} onChange={e => setReference(e.target.value.toUpperCase())} placeholder="NSC-MABC123-ABC123"/><button className="button primary" disabled={loading || reference.length < 6}>{loading ? <LoaderCircle className="spin"/> : "Find booking"}</button></div></label>{error && <p className="booking-error">{error}</p>}</form>;
}
