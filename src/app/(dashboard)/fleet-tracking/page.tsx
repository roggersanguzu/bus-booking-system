import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/config/auth";
import { FleetTrackingBoard } from "@/components/tracking/FleetTrackingBoard";
import "./tracking-dashboard.css";

export const dynamic = "force-dynamic";

export default async function FleetTrackingPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || !["agent", "manager", "admin", "super_admin"].includes(session.user.role)) redirect("/dashboard");
  return <>
    <div className="dash-page-head"><div><span>LIVE FLEET INTELLIGENCE</span><h1>Coach location control</h1><p>Positions supplied by assigned driver phones, with freshness and signal accuracy shown clearly.</p></div></div>
    <FleetTrackingBoard />
  </>;
}
