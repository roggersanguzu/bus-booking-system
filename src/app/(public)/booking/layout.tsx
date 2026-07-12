import { SiteShell } from "@/components/layouts/SiteShell";
import "./booking.css";

export default function BookingLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell><main className="booking-page"><div className="container booking-container">{children}</div></main></SiteShell>;
}
