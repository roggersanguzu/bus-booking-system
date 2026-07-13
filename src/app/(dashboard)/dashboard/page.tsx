import Link from "next/link";
import { BusFront, CalendarCheck2, CalendarDays, CircleDollarSign, ShieldAlert, UsersRound } from "lucide-react";
import { getDashboardData } from "@/services/dashboard.service";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { RecentBookings } from "@/components/dashboard/RecentBookings";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";

export default async function DashboardPage() {
  const data = await getDashboardData();
  const today = new Date().toLocaleDateString("en-UG", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return <>
    <div className="dash-page-head"><div><span>{today.toUpperCase()}</span><h1>Operations overview</h1><p>Live commercial, fleet and passenger-safety status.</p></div><Link className="button primary" href="/booking">Create counter booking</Link></div>
    {!data.databaseOnline && <div className="database-warning"><ShieldAlert/><span><strong>MongoDB is offline</strong>Dashboard figures require a reachable MONGODB_URI. Customer booking can still use the development fallback.</span></div>}
    <div className="dash-stats"><StatsCard label="Today&apos;s bookings" value={data.stats.todayBookings} detail="New reservations since midnight" icon={CalendarCheck2} href="/bookings?period=today"/><StatsCard label="Collected revenue" value={`UGX ${data.stats.todayRevenue.toLocaleString("en-UG")}`} detail="Successful payments today" icon={CircleDollarSign} tone="green" href="/reports/revenue"/><StatsCard label="Active coaches" value={data.stats.activeBuses} detail="60-seat fleet ready for service" icon={BusFront} tone="gold" href="/buses?status=active"/><StatsCard label="Open safety cases" value={data.stats.openSafety} detail="New, reviewing or escalated" icon={ShieldAlert} tone={data.stats.openSafety ? "alert" : "river"} href="/safety-center"/><StatsCard label="Live schedules" value={data.stats.activeSchedules} detail="Scheduled through arrived" icon={CalendarDays} href="/schedules?status=active"/><StatsCard label="Operations staff" value={data.stats.staff} detail="Active authorized accounts" icon={UsersRound} tone="gold" href="/users?status=active"/></div>
    <div className="dash-content-grid"><RecentBookings items={data.recentBookings}/><QuickActions/><ActivityFeed items={data.safety}/></div>
  </>;
}
export const dynamic="force-dynamic";
