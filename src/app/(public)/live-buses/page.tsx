import { Radio } from "lucide-react";
import { SiteShell } from "@/components/layouts/SiteShell";
import { PublicLiveBuses } from "@/components/tracking/PublicLiveBuses";
import { getPublicLiveBuses } from "@/services/live-buses.service";
import "./live-buses.css";

export const dynamic = "force-dynamic";

export default async function LiveBusesPage() {
  const buses = await getPublicLiveBuses().catch(() => []);
  return <SiteShell><main className="public-live-page"><div className="container">
    <div className="public-live-head"><span><Radio/> PUBLIC LIVE FLEET</span><h1>Buses in transit</h1><p>See every coach currently connected to a driver phone, copy its public tracking code, or open the live Google Map.</p></div>
    <PublicLiveBuses initialBuses={buses}/>
  </div></main></SiteShell>;
}
