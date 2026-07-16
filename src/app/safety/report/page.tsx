import type { Metadata } from "next";
import { SiteShell } from "@/components/layouts/SiteShell";
import { SafetyReportForm } from "@/components/safety/SafetyReportForm";
export const metadata: Metadata = {
  title: "Report a safety concern",
  description:
    "Securely report an unsafe situation during your journey.",
};
export default function SafetyReportPage() {
  return (
    <SiteShell>
      <section className="page-hero safety-page-hero">
        <div className="container">
          <span>PASSENGER SAFETY CENTER</span>
          <h1>Your voice can make this journey safer.</h1>
          <p>
            Share a concern securely. Add your location and booking reference to
            help our operations team respond quickly.
          </p>
        </div>
      </section>
      <section className="form-section">
        <div className="container narrow">
          <SafetyReportForm />
        </div>
      </section>
    </SiteShell>
  );
}
