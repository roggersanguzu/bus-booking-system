"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, UserRound } from "lucide-react";
import { BookingSteps } from "@/components/booking/BookingSteps";
import { BookingSummary } from "@/components/booking/BookingSummary";
import { useBookingStore } from "@/store/bookingStore";
import type { PassengerDetails } from "@/types/booking";

const emptyPassenger = (): PassengerDetails => ({ firstName: "", lastName: "", phone: "+256", email: "", idType: "national_id", idNumber: "", emergencyName: "", emergencyPhone: "+256", specialRequests: "" });

export default function PassengerPage() {
  const router = useRouter();
  const { hydrated, trip, seats, passengers: saved, setPassengers } = useBookingStore();
  const [passengers, setLocal] = useState<PassengerDetails[]>(() => saved);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Record<string,string>>({});
  useEffect(() => { if (hydrated && (!trip || !seats.length)) router.replace("/booking"); }, [hydrated, trip, seats.length, router]);
  if (!hydrated || !trip || !seats.length) return <div className="booking-loading">Loading your booking…</div>;
  const displayed = passengers.length === seats.length ? passengers : seats.map((_, i) => saved[i] || emptyPassenger());
  const fieldError=(index:number,field:keyof PassengerDetails)=>errors[`${index}.${field}`];
  const update = (index: number, field: keyof PassengerDetails) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {setErrors(current=>{const next={...current};delete next[`${index}.${field}`];return next;});setLocal(current => (current.length === seats.length ? current : displayed).map((item, i) => i === index ? { ...item, [field]: event.target.value } : item));};
  const submit = () => {
    const validPhone = /^\+?256\d{9}$/;
    const next:Record<string,string>={};displayed.forEach((p,index)=>{if(p.firstName.trim().length<2)next[`${index}.firstName`]="Enter the passenger's first name.";if(p.lastName.trim().length<2)next[`${index}.lastName`]="Enter the passenger's last name.";if(!validPhone.test(p.phone))next[`${index}.phone`]="Use a valid +256 phone number.";if(!/^\S+@\S+\.\S+$/.test(p.email))next[`${index}.email`]="Enter a valid email address.";if(p.idNumber.trim().length<4)next[`${index}.idNumber`]="Enter the identification number.";if(p.emergencyName.trim().length<2)next[`${index}.emergencyName`]="Enter an emergency contact name.";if(!validPhone.test(p.emergencyPhone))next[`${index}.emergencyPhone`]="Use a valid +256 emergency number.";});setErrors(next);
    if (Object.keys(next).length){setError("Please correct the highlighted passenger details before continuing.");setTimeout(()=>document.querySelector<HTMLElement>(".passenger-card .field-invalid input")?.focus(),0);return;}
    setPassengers(displayed); router.push("/booking/confirmation");
  };
  return <>
    <BookingSteps current={1}/><div className="booking-grid"><section className="booking-panel">
      <div className="panel-heading"><div><span className="booking-kicker">Who is travelling?</span><h1>Passenger details</h1><p>Names must match the identification shown when boarding.</p></div></div>
      <div className="passenger-stack">{displayed.map((passenger, index) => <fieldset className="passenger-card" key={seats[index]}>
        <legend><span><UserRound size={16}/></span> Passenger {index + 1} <em>Seat {seats[index]}</em></legend>
        <div className="form-grid two"><label className={fieldError(index,"firstName")?"field-invalid":""}>First name *<input aria-invalid={Boolean(fieldError(index,"firstName"))} value={passenger.firstName} onChange={update(index,"firstName")} autoComplete="given-name"/>{fieldError(index,"firstName")&&<small>{fieldError(index,"firstName")}</small>}</label><label className={fieldError(index,"lastName")?"field-invalid":""}>Last name *<input aria-invalid={Boolean(fieldError(index,"lastName"))} value={passenger.lastName} onChange={update(index,"lastName")} autoComplete="family-name"/>{fieldError(index,"lastName")&&<small>{fieldError(index,"lastName")}</small>}</label><label className={fieldError(index,"phone")?"field-invalid":""}>Phone *<input aria-invalid={Boolean(fieldError(index,"phone"))} value={passenger.phone} onChange={update(index,"phone")} inputMode="tel"/>{fieldError(index,"phone")&&<small>{fieldError(index,"phone")}</small>}</label><label className={fieldError(index,"email")?"field-invalid":""}>Email *<input aria-invalid={Boolean(fieldError(index,"email"))} value={passenger.email} onChange={update(index,"email")} type="email" autoComplete="email"/>{fieldError(index,"email")&&<small>{fieldError(index,"email")}</small>}</label><label>ID type *<select value={passenger.idType} onChange={update(index,"idType")}><option value="national_id">National ID</option><option value="passport">Passport</option><option value="other">Other ID</option></select></label><label className={fieldError(index,"idNumber")?"field-invalid":""}>ID number *<input aria-invalid={Boolean(fieldError(index,"idNumber"))} value={passenger.idNumber} onChange={update(index,"idNumber")}/>{fieldError(index,"idNumber")&&<small>{fieldError(index,"idNumber")}</small>}</label><label className={fieldError(index,"emergencyName")?"field-invalid":""}>Emergency contact name *<input aria-invalid={Boolean(fieldError(index,"emergencyName"))} value={passenger.emergencyName} onChange={update(index,"emergencyName")}/>{fieldError(index,"emergencyName")&&<small>{fieldError(index,"emergencyName")}</small>}</label><label className={fieldError(index,"emergencyPhone")?"field-invalid":""}>Emergency contact phone *<input aria-invalid={Boolean(fieldError(index,"emergencyPhone"))} value={passenger.emergencyPhone} onChange={update(index,"emergencyPhone")} inputMode="tel"/>{fieldError(index,"emergencyPhone")&&<small>{fieldError(index,"emergencyPhone")}</small>}</label><label className="full">Accessibility or special requests<textarea value={passenger.specialRequests} onChange={update(index,"specialRequests")} rows={2} placeholder="Optional"/></label></div>
      </fieldset>)}</div>
      {error && <p className="booking-error" role="alert">{error}</p>}
      <div className="panel-actions"><Link className="button secondary" href={`/booking/${trip.scheduleId}?date=${trip.travelDate}`}><ArrowLeft size={16}/> Seats</Link><button className="button primary" onClick={submit}>Review booking <ArrowRight size={16}/></button></div>
    </section><BookingSummary trip={trip} seats={seats}/></div>
  </>;
}
