import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/config/auth";
import { ugandaDate } from "@/lib/date";
import { DriverTrackingSession } from "@/models/DriverTrackingSession";
import { getAssignedSchedule, getDriverAssignments, getDriverIdentity } from "@/services/driver-tracking.service";
import { generateTrackingCode } from "@/services/tracking-code.service";
import { trackingSessionSchema } from "@/validations/tracking";

function message(error: unknown) {
  if (!(error instanceof Error)) return ["Unable to manage location sharing", 500] as const;
  if (error.message === "DRIVER_ROLE_REQUIRED") return ["A driver account is required", 403] as const;
  if (error.message === "DRIVER_PROFILE_NOT_LINKED") return ["This login is not linked to an active driver record. Ask operations to use the same email on both records.", 409] as const;
  if (error.message === "ASSIGNMENT_NOT_FOUND") return ["This departure is unavailable or was claimed by another driver", 409] as const;
  return ["Unable to manage location sharing", 500] as const;
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Sign in as a driver" }, { status: 401 });
  try {
    return NextResponse.json(await getDriverAssignments(session.user));
  } catch (error) {
    const [errorMessage, status] = message(error);
    return NextResponse.json({ error: errorMessage }, { status });
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Sign in as a driver" }, { status: 401 });
  const parsed = trackingSessionSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Choose a valid departure" }, { status: 422 });
  try {
    const { driver, schedule, bus } = await getAssignedSchedule(session.user, parsed.data.scheduleId, parsed.data.claimUnassigned);
    const now = new Date();
    const trackingCode = await generateTrackingCode();
    await DriverTrackingSession.updateMany({ status: "active", $or: [{ driver: driver._id }, { schedule: schedule._id }] }, { status: "stopped", stoppedAt: now });
    const sharing = await DriverTrackingSession.create({
      driver: driver._id,
      user: session.user.id,
      schedule: schedule._id,
      scheduleExternalId: schedule.externalId,
      travelDate: ugandaDate(),
      bus: bus._id,
      busPlate: bus.registrationNumber,
      trackingCode,
      assignmentRole: String(schedule.driver) === String(driver._id) ? "primary" : "co_driver",
      deviceLabel: parsed.data.deviceLabel || request.headers.get("user-agent")?.slice(0, 180),
      startedAt: now,
    });
    return NextResponse.json({ sharing: { id: String(sharing._id), trackingCode: sharing.trackingCode, busPlate: sharing.busPlate, scheduleId: sharing.scheduleExternalId, startedAt: sharing.startedAt } }, { status: 201 });
  } catch (error) {
    const [errorMessage, status] = message(error);
    return NextResponse.json({ error: errorMessage }, { status });
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Sign in as a driver" }, { status: 401 });
  try {
    const driver = await getDriverIdentity(session.user);
    const payload = await request.json().catch(() => ({}));
    const query = payload.trackingSessionId ? { _id: payload.trackingSessionId, driver: driver._id } : { driver: driver._id, status: "active" };
    await DriverTrackingSession.updateMany(query, { status: "stopped", stoppedAt: new Date() });
    return NextResponse.json({ stopped: true });
  } catch (error) {
    const [errorMessage, status] = message(error);
    return NextResponse.json({ error: errorMessage }, { status });
  }
}
