"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  BarChart3,
  Bell,
  BusFront,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  LogOut,
  MapPin,
  MapPinned,
  RadioTower,
  Settings,
  ShieldCheck,
  ShieldAlert,
  TicketCheck,
  UserCog,
  UsersRound,
  Smartphone,
} from "lucide-react";
type StaffRole = "agent" | "driver" | "manager" | "admin" | "super_admin";
type NavigationItem = { href: string; label: string; icon: typeof LayoutDashboard; roles?: StaffRole[] };
const groups = [
  {
    label: "OPERATIONS",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/bookings", label: "Bookings", icon: TicketCheck },
      { href: "/payments", label: "Payments", icon: CreditCard },
      { href: "/passengers", label: "Passengers", icon: UsersRound },
      { href: "/schedules", label: "Schedules", icon: CalendarDays },
    ],
  },
  {
    label: "FLEET & NETWORK",
    items: [
      { href: "/buses", label: "Coaches", icon: BusFront },
      { href: "/drivers", label: "Drivers", icon: UsersRound },
      { href: "/admin/routes", label: "Routes", icon: MapPinned },
      { href: "/stations", label: "Stations", icon: MapPin },
      { href: "/fleet-tracking", label: "Live fleet map", icon: RadioTower, roles: ["agent", "manager", "admin", "super_admin"] },
      { href: "/driver-tracking", label: "Share coach location", icon: Smartphone, roles: ["driver"] },
    ],
  },
  {
    label: "INTELLIGENCE",
    items: [
      { href: "/notifications", label: "Notifications", icon: Bell },
      { href: "/reports", label: "Reports", icon: BarChart3 },
      { href: "/safety-center", label: "Safety center", icon: ShieldAlert },
      { href: "/users", label: "Users", icon: UserCog },
      { href: "/roles", label: "Roles", icon: ShieldCheck },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
] as { label: string; items: NavigationItem[] }[];
export function Sidebar({
  user,
}: {
  user: { name?: string | null; email?: string | null; role: string };
}) {
  const pathname = usePathname();
  return (
    <aside className="dash-sidebar">
      <Link href="/" className="dash-brand">
        <i>
          <BusFront />
        </i>
        <span>
          BUS BOOKING<small>CONTROL CENTER</small>
        </span>
      </Link>
      <nav>
        {groups.map((group) => (
          <div key={group.label}>
            <small>{group.label}</small>
            {group.items.filter((item) => !item.roles || item.roles.includes(user.role as StaffRole)).map(({ href, label, icon: Icon }) => (
              <Link
                className={
                  pathname === href || pathname.startsWith(`${href}/`)
                    ? "active"
                    : ""
                }
                href={href}
                key={href}
              >
                <Icon />
                <span>{label}</span>
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="dash-user">
        <Link href="/profile" className="dash-user-avatar">
          {user.name
            ?.split(" ")
            .map((v) => v[0])
            .join("")
            .slice(0, 2) || "BB"}
        </Link>
        <div>
          <strong>{user.name}</strong>
          <small>{user.role.replace("_", " ")}</small>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          title="Sign out"
        >
          <LogOut />
        </button>
      </div>
    </aside>
  );
}
