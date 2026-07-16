import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/config/auth";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import "./dashboard.css";
import "./admin-enhancements.css";
import "./dashboard-dark.css";
import "./dashboard-mobile.css";
import "./coach-dashboard-theme.css";
import "./dashboard-live.css";
export default async function ProtectedDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login?callbackUrl=/dashboard");
  if (session.user.role === "passenger") redirect("/account");
  return <DashboardLayout user={session.user}>{children}</DashboardLayout>;
}
