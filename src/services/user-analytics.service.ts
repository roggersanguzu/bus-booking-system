import { connectDatabase } from "@/lib/mongodb";
import { Driver } from "@/models/Driver";
import { Schedule } from "@/models/Schedule";
import { User } from "@/models/User";

const roles = ["passenger", "agent", "driver", "manager", "admin", "super_admin"] as const;
const trackableStatuses = ["scheduled", "boarding", "departed"];

export type UserOverview = {
  total: number;
  active: number;
  linkedDrivers: number;
  gpsReadyDrivers: number;
  driverAccounts: number;
  needsAttention: number;
  roleCounts: Array<{ role: string; count: number }>;
};

export async function getUserOverview(): Promise<UserOverview> {
  await connectDatabase();
  const [accounts, activeDrivers, assignedSchedules] = await Promise.all([
    User.find().select("role status driverProfile").lean(),
    Driver.find({ status: "active" }).select("_id").lean(),
    Schedule.find({ status: { $in: trackableStatuses } }).select("driver coDriver").lean(),
  ]);

  const activeDriverIds = new Set(activeDrivers.map((driver) => String(driver._id)));
  const assignedDriverIds = new Set(
    assignedSchedules.flatMap((schedule) =>
      [schedule.driver, schedule.coDriver].filter(Boolean).map(String),
    ),
  );
  const driverAccounts = accounts.filter((account) => account.role === "driver");
  const linkedDrivers = driverAccounts.filter(
    (account) => account.driverProfile && activeDriverIds.has(String(account.driverProfile)),
  ).length;
  const gpsReadyDrivers = driverAccounts.filter(
    (account) =>
      account.status === "active" &&
      account.driverProfile &&
      activeDriverIds.has(String(account.driverProfile)) &&
      assignedDriverIds.has(String(account.driverProfile)),
  ).length;
  const needsAttention = accounts.filter((account) => {
    if (account.status !== "active") return true;
    if (account.role !== "driver") return false;
    return (
      !account.driverProfile ||
      !activeDriverIds.has(String(account.driverProfile)) ||
      !assignedDriverIds.has(String(account.driverProfile))
    );
  }).length;

  return {
    total: accounts.length,
    active: accounts.filter((account) => account.status === "active").length,
    linkedDrivers,
    gpsReadyDrivers,
    driverAccounts: driverAccounts.length,
    needsAttention,
    roleCounts: roles.map((role) => ({
      role,
      count: accounts.filter((account) => account.role === role).length,
    })),
  };
}
