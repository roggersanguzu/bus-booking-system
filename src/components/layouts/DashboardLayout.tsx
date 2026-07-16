"use client";
import { useState } from "react";
import { Bell, Menu, Search, X } from "lucide-react";
import { Sidebar } from "@/components/navigation/Sidebar";
import { ThemeToggle } from "@/components/navigation/ThemeToggle";
export function DashboardLayout({
  children,
  user,
}: {
  children: React.ReactNode;
  user: { name?: string | null; email?: string | null; role: string };
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`dashboard-shell ${open ? "mobile-open" : ""}`}>
      <Sidebar user={user} />
      {open && (
        <button
          className="dash-overlay"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
        />
      )}
      <div className="dashboard-main">
        <header className="dash-topbar">
          <button className="dash-menu" onClick={() => setOpen((v) => !v)}>
            {open ? <X /> : <Menu />}
          </button>
          <div className="dash-search">
            <Search />
            <input placeholder="Search bookings, passengers, coaches…" />
          </div>
          <div>
            <span className="environment-pill">LIVE OPERATIONS</span>
            <ThemeToggle />
            <button className="dash-bell">
              <Bell />
              <i />
            </button>
          </div>
        </header>
        <main>{children}</main>
        <footer className="dashboard-footer">
          <span>© {new Date().getFullYear()} Bus Booking App</span>
          <span>Secure operations · Live data · Passenger safety first</span>
        </footer>
      </div>
    </div>
  );
}
