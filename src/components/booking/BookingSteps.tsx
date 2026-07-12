import { Check } from "lucide-react";

const steps = ["Trip & seats", "Passengers", "Review", "Payment", "Ticket"];

export function BookingSteps({ current }: { current: number }) {
  return <ol className="booking-steps" aria-label="Booking progress">
    {steps.map((label, index) => <li key={label} className={index < current ? "done" : index === current ? "active" : ""} aria-current={index === current ? "step" : undefined}>
      <span>{index < current ? <Check size={15}/> : index + 1}</span><small>{label}</small>
    </li>)}
  </ol>;
}
