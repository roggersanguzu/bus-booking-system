import { AlertTriangle, ShieldCheck, UserCheck, UsersRound } from "lucide-react";
import { ManagementPage } from "@/components/dashboard/ManagementPage";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { userRows } from "@/services/management.service";
import { getUserOverview } from "@/services/user-analytics.service";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [rows, analytics] = await Promise.all([userRows(), getUserOverview()]);
  const overview = <>
    <div className="dash-stats user-overview-stats">
      <StatsCard label="System users" value={analytics.total} detail="All platform identities" icon={UsersRound}/>
      <StatsCard label="Active access" value={analytics.active} detail={`${analytics.total ? Math.round((analytics.active / analytics.total) * 100) : 0}% of accounts can sign in`} icon={UserCheck} tone="green"/>
      <StatsCard label="GPS-ready drivers" value={`${analytics.gpsReadyDrivers}/${analytics.driverAccounts}`} detail={`${analytics.linkedDrivers} linked; assignment required to track`} icon={ShieldCheck} tone={analytics.gpsReadyDrivers === analytics.driverAccounts ? "green" : "gold"}/>
      <StatsCard label="Needs attention" value={analytics.needsAttention} detail="Disabled access or incomplete driver setup" icon={AlertTriangle} tone={analytics.needsAttention ? "alert" : "river"}/>
    </div>
    <section className="user-role-overview" aria-label="Users by role">
      <span>ACCESS DISTRIBUTION</span>
      <div>{analytics.roleCounts.map((item) => <article key={item.role}><b>{item.count}</b><small>{item.role.replace("_", " ")}</small><i style={{ width: `${(item.count / Math.max(analytics.total, 1)) * 100}%` }}/></article>)}</div>
    </section>
  </>;
  return <ManagementPage eyebrow="IDENTITY & ACCESS" title="System users" description="Every passenger, staff and operations identity—with driver readiness visible before a journey starts." action={{ label: "Create user", href: "/users/new" }} columns={["User", "Phone", "Role & profile", "Last login", "Status"]} rows={rows} overview={overview}/>;
}
