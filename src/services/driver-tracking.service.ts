import { connectDatabase } from "@/lib/mongodb";
import "@/models/Bus";
import { Driver } from "@/models/Driver";
import { DriverTrackingSession } from "@/models/DriverTrackingSession";
import "@/models/Route";
import { Schedule } from "@/models/Schedule";
import "@/models/Station";
import { User } from "@/models/User";
import { ensureSessionTrackingCode } from "@/services/tracking-code.service";

type SessionUser = { id: string; email?: string | null; role: string };
type PopulatedSchedule = {
  _id: unknown;
  externalId: string;
  departureTime: string;
  direction: string;
  status: string;
  driver?: unknown;
  coDriver?: unknown;
  bus?: { registrationNumber: string; fleetNumber: string; busClass: string };
  route?: { name: string; origin?: { city: string }; destination?: { city: string } };
};

const trackableStatuses = ["scheduled", "boarding", "departed"];

export async function getDriverIdentity(user: SessionUser) {
  if (user.role !== "driver") throw new Error("DRIVER_ROLE_REQUIRED");
  await connectDatabase();
  const account = await User.findById(user.id).select("driverProfile email phone").lean();
  let driver = account?.driverProfile
    ? await Driver.findOne({ _id: account.driverProfile, status: "active" }).lean()
    : account
      ? await Driver.findOne({ $or: [{ email: account.email.toLowerCase() }, { phone: account.phone }], status: "active" }).lean()
      : null;
  if (!driver && account && !account.driverProfile) {
    const [unlinkedUsers, linkedAccounts, activeDrivers] = await Promise.all([
      User.find({ role: "driver", status: "active", driverProfile: { $exists: false } }).select("_id").lean(),
      User.find({ driverProfile: { $exists: true } }).select("driverProfile").lean(),
      Driver.find({ status: "active" }).lean(),
    ]);
    const linkedIds = new Set(linkedAccounts.map((item) => String(item.driverProfile)));
    const availableDrivers = activeDrivers.filter((item) => !linkedIds.has(String(item._id)));
    if (unlinkedUsers.length === 1 && String(unlinkedUsers[0]._id) === user.id && availableDrivers.length === 1) driver = availableDrivers[0];
  }
  if (!driver) throw new Error("DRIVER_PROFILE_NOT_LINKED");
  if (!account?.driverProfile) {
    const alreadyLinked = await User.exists({ _id: { $ne: user.id }, driverProfile: driver._id });
    if (!alreadyLinked) await User.updateOne({ _id: user.id, driverProfile: { $exists: false } }, { $set: { driverProfile: driver._id } });
  }
  return driver;
}

export async function getDriverAssignments(user: SessionUser) {
  const driver = await getDriverIdentity(user);
  const now = new Date();
  const start = new Date(now); start.setHours(0, 0, 0, 0);
  const end = new Date(now); end.setHours(23, 59, 59, 999);
  const schedules = await Schedule.find({
    status: { $in: trackableStatuses },
    effectiveFrom: { $lte: end },
    $and: [
      { $or: [{ effectiveTo: { $exists: false } }, { effectiveTo: null }, { effectiveTo: { $gte: start } }] },
      { $or: [{ daysOfWeek: now.getDay() }, { daysOfWeek: { $size: 0 } }] },
      { $or: [{ driver: driver._id }, { coDriver: driver._id }, { driver: null }, { driver: { $exists: false } }] },
    ],
  })
    .populate({ path: "route", populate: { path: "origin destination" } })
    .populate({ path: "bus", match: { status: "active" } })
    .sort({ departureTime: 1 })
    .lean();
  const activeSessionRows = await DriverTrackingSession.find({ driver: driver._id, status: "active" }).lean();
  const activeSessions = await Promise.all(activeSessionRows.map(async (item) => ({
    ...item,
    trackingCode: await ensureSessionTrackingCode(item),
  })));
  const sessionBySchedule = new Map(activeSessions.map((item) => [String(item.schedule), item]));

  return {
    driver: { id: String(driver._id), name: `${driver.firstName} ${driver.lastName}`, employeeId: driver.employeeId },
    assignments: schedules.flatMap((raw) => {
      const schedule = raw as unknown as PopulatedSchedule;
      if (!schedule.bus || !schedule.route) return [];
      const reverse = schedule.direction === "return";
      const sharing = sessionBySchedule.get(String(schedule._id));
      const isPrimary = String(schedule.driver || "") === String(driver._id);
      const isCoDriver = String(schedule.coDriver || "") === String(driver._id);
      const claimable = !schedule.driver && !isCoDriver;
      return [{
        id: String(schedule._id), externalId: schedule.externalId,
        route: schedule.route.name,
        from: reverse ? schedule.route.destination?.city : schedule.route.origin?.city,
        to: reverse ? schedule.route.origin?.city : schedule.route.destination?.city,
        departureTime: schedule.departureTime, status: schedule.status,
        busPlate: schedule.bus.registrationNumber, fleetNumber: schedule.bus.fleetNumber,
        busClass: schedule.bus.busClass,
        assignmentRole: isPrimary ? "Primary driver" : isCoDriver ? "Co-driver" : "Available coach",
        claimable,
        sharing: sharing ? { id: String(sharing._id), trackingCode: sharing.trackingCode, lastPingAt: sharing.lastPingAt?.toISOString() || null } : null,
      }];
    }),
  };
}

export async function getAssignedSchedule(user: SessionUser, scheduleId: string, claimUnassigned = false) {
  const driver = await getDriverIdentity(user);
  const identity = /^[a-f\d]{24}$/i.test(scheduleId) ? { _id: scheduleId } : { externalId: scheduleId.toLowerCase() };
  let schedule = await Schedule.findOne({
    ...identity,
    $or: [{ driver: driver._id }, { coDriver: driver._id }],
    status: { $in: trackableStatuses },
  }).populate("bus");

  if (!schedule && claimUnassigned) {
    schedule = await Schedule.findOneAndUpdate(
      { ...identity, driver: null, status: { $in: trackableStatuses } },
      { $set: { driver: driver._id } },
      { returnDocument: "after", runValidators: true },
    ).populate("bus");
  }
  if (!schedule || !schedule.bus) throw new Error("ASSIGNMENT_NOT_FOUND");
  return { driver, schedule, bus: schedule.bus as unknown as { _id: unknown; registrationNumber: string } };
}
