import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/config/auth";
import { DriverLocationShare } from "@/components/tracking/DriverLocationShare";
import "../fleet-tracking/tracking-dashboard.css";

export const dynamic = "force-dynamic";

export default async function DriverTrackingPage() {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== "driver") redirect("/dashboard");
  return <>
    <div className="dash-page-head"><div><span>DRIVER LIVE LINK</span><h1>Share coach location</h1><p>Securely connect this phone to the coach assigned to your departure.</p></div></div>
    <DriverLocationShare />
  </>;
}
