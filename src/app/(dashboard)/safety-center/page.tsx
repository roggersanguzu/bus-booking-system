import { SafetyCaseDesk } from "@/components/safety/SafetyCaseDesk";
import { getSafetyOverview } from "@/services/safety.service";
export const dynamic="force-dynamic";
export default async function Page(){const overview=await getSafetyOverview();return <><div className="dash-page-head"><div><span>SAFETY OPERATIONS</span><h1>Safety Center</h1><p>Receive, prioritise, investigate and resolve passenger cases through one auditable workflow.</p></div></div><SafetyCaseDesk initial={overview}/></>}
