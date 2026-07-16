import Link from "next/link";
import { BusFront, CalendarCheck2, CalendarDays, CircleDollarSign, LocateFixed, Route, ShieldAlert, Smartphone, UsersRound } from "lucide-react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/config/auth";
import { getDashboardData } from "@/services/dashboard.service";
import { getDriverAssignments } from "@/services/driver-tracking.service";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { RecentBookings } from "@/components/dashboard/RecentBookings";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { OperationsPulse } from "@/components/dashboard/OperationsPulse";
import { DriverLocationShare } from "@/components/tracking/DriverLocationShare";
import "../fleet-tracking/tracking-dashboard.css";

export const dynamic = "force-dynamic";

const roleOverview: Record<string, { eyebrow: string; title: string; description: string; action: { label: string; href: string } }> = {
  agent: { eyebrow: "BOOKING DESK", title: "Agent overview", description: "Bookings, passengers, payments and departures requiring attention.", action: { label: "Create counter booking", href: "/booking" } },
  manager: { eyebrow: "OPERATIONS MANAGEMENT", title: "Network overview", description: "Live fleet, schedules, revenue and passenger-safety performance.", action: { label: "Open live fleet", href: "/fleet-tracking" } },
  admin: { eyebrow: "SYSTEM ADMINISTRATION", title: "Administration overview", description: "Operational health, staff access, fleet readiness and safety controls.", action: { label: "Manage users", href: "/users" } },
  super_admin: { eyebrow: "PLATFORM CONTROL", title: "Platform overview", description: "Complete commercial, operational and access-control intelligence.", action: { label: "System settings", href: "/settings" } },
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (session?.user.role === "driver") {
    const data = await getDriverAssignments(session.user).catch(() => null);
    const assignments = data?.assignments || [];
    const assigned = assignments.filter((item) => !item.claimable);
    const available = assignments.filter((item) => item.claimable);
    return <>
      <div className="dash-page-head"><div><span>DRIVER JOURNEY CONTROL</span><h1>Welcome, {data?.driver.name || session.user.name || "Driver"}</h1><p>Your assigned coaches, departure readiness and phone GPS connection in one place.</p></div><Link className="button primary" href="/driver-tracking"><Smartphone/> Open phone tracker</Link></div>
      <div className="dash-stats driver-overview-stats">
        <StatsCard label="Assigned departures" value={assigned.length} detail={assigned.length ? "Ready for phone connection" : "Select an available coach below"} icon={CalendarDays} tone={assigned.length ? "green" : "gold"}/>
        <StatsCard label="Available coaches" value={available.length} detail="Unassigned departures you can claim" icon={BusFront} tone="gold"/>
        <StatsCard label="GPS status" value={assigned.some((item) => item.sharing) ? "Sharing" : "Offline"} detail="Controlled from this phone" icon={LocateFixed} tone={assigned.some((item) => item.sharing) ? "green" : "river"}/>
        <StatsCard label="Driver profile" value={data ? "Linked" : "Needs link"} detail={data?.driver.employeeId || "Ask an administrator to link it"} icon={Route} tone={data ? "green" : "alert"}/>
      </div>
      {!assigned.length && available.length > 0 && <div className="driver-assignment-warning"><ShieldAlert/><span><b>No departure is assigned yet</b><small>Select an available coach below. The system will claim it for your driver profile when you connect this phone.</small></span></div>}
      <DriverLocationShare/>
    </>;
  }

  const data = await getDashboardData();
  const copy = roleOverview[session?.user.role || "agent"] || roleOverview.agent;
  return <>
    <div className="dash-page-head"><div><span>{copy.eyebrow}</span><h1>{copy.title}</h1><p>{copy.description}</p></div><Link className="button primary" href={copy.action.href}>{copy.action.label}</Link></div>
    {!data.databaseOnline && <div className="database-warning"><ShieldAlert/><span><strong>MongoDB is offline</strong>Dashboard figures require a reachable MONGODB_URI. Customer booking can still use the development fallback.</span></div>}
    <div className="dash-stats"><StatsCard label="Today&apos;s bookings" value={data.stats.todayBookings} detail="New reservations since midnight" icon={CalendarCheck2} href="/bookings?period=today"/><StatsCard label="Collected revenue" value={`UGX ${data.stats.todayRevenue.toLocaleString("en-UG")}`} detail="Successful payments today" icon={CircleDollarSign} tone="green" href="/reports/revenue"/><StatsCard label="Active coaches" value={data.stats.activeBuses} detail="60-seat fleet ready for service" icon={BusFront} tone="gold" href="/buses?status=active"/><StatsCard label="Open safety cases" value={data.stats.openSafety} detail="New, reviewing or escalated" icon={ShieldAlert} tone={data.stats.openSafety ? "alert" : "river"} href="/safety-center"/><StatsCard label="Live schedules" value={data.stats.activeSchedules} detail="Scheduled through arrived" icon={CalendarDays} href="/schedules?status=active"/><StatsCard label="Operations staff" value={data.stats.staff} detail="Active authorized accounts" icon={UsersRound} tone="gold" href="/users?status=active"/></div>
    <OperationsPulse activeBuses={data.stats.activeBuses} activeSchedules={data.stats.activeSchedules} openSafety={data.stats.openSafety}/>
    <div className="dash-content-grid"><RecentBookings items={data.recentBookings}/><QuickActions/><ActivityFeed items={data.safety}/></div>
  </>;
}
