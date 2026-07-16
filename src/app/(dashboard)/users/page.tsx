import { AlertTriangle, ShieldCheck, UserCheck, UsersRound } from "lucide-react";
import { ManagementPage } from "@/components/dashboard/ManagementPage";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { connectDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { userRows } from "@/services/management.service";

export const dynamic = "force-dynamic";

export default async function Page() {
  await connectDatabase();
  const [rows, roleCounts, total, active, attention] = await Promise.all([
    userRows(),
    User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    User.countDocuments(),
    User.countDocuments({ status: "active" }),
    User.countDocuments({ $or: [{ status: { $ne: "active" } }, { role: "driver", driverProfile: { $exists: false } }] }),
  ]);
  const linkedDrivers = await User.countDocuments({ role: "driver", driverProfile: { $exists: true } });
  const overview = <>
    <div className="dash-stats user-overview-stats">
      <StatsCard label="System users" value={total} detail="All platform identities" icon={UsersRound}/>
      <StatsCard label="Active access" value={active} detail="Accounts allowed to sign in" icon={UserCheck} tone="green"/>
      <StatsCard label="Linked drivers" value={linkedDrivers} detail="Driver accounts ready for GPS" icon={ShieldCheck} tone="gold"/>
      <StatsCard label="Needs attention" value={attention} detail="Suspended or missing profile link" icon={AlertTriangle} tone={attention ? "alert" : "river"}/>
    </div>
    <section className="user-role-overview" aria-label="Users by role">
      <span>ACCESS DISTRIBUTION</span>
      <div>{roleCounts.map((role) => <article key={role._id}><b>{role.count}</b><small>{String(role._id).replace("_", " ")}</small><i style={{ width: `${Math.max(10, (role.count / Math.max(total, 1)) * 100)}%` }}/></article>)}</div>
    </section>
  </>;
  return <ManagementPage eyebrow="IDENTITY & ACCESS" title="System users" description="Every passenger, staff and operations identity—with driver readiness visible before a journey starts." action={{ label: "Create user", href: "/users/new" }} columns={["User", "Phone", "Role & profile", "Last login", "Status"]} rows={rows} overview={overview}/>;
}
