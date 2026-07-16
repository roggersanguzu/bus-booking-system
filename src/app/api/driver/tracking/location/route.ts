import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/config/auth";
import { BusLocation } from "@/models/BusLocation";
import { DriverTrackingSession } from "@/models/DriverTrackingSession";
import { getDriverIdentity } from "@/services/driver-tracking.service";
import { driverLocationSchema } from "@/validations/tracking";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Sign in as a driver" }, { status: 401 });
  const parsed = driverLocationSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "The phone returned an invalid location", details: parsed.error.flatten() }, { status: 422 });
  try {
    const driver = await getDriverIdentity(session.user);
    const sharing = await DriverTrackingSession.findOne({ _id: parsed.data.trackingSessionId, driver: driver._id, status: "active" });
    if (!sharing) return NextResponse.json({ error: "Location-sharing session has ended" }, { status: 409 });

    const now = new Date();
    if (sharing.lastPingAt && now.getTime() - sharing.lastPingAt.getTime() < 2_500) {
      return NextResponse.json({ accepted: false, reason: "rate_limited", lastPingAt: sharing.lastPingAt });
    }
    const point = {
      busPlate: sharing.busPlate,
      scheduleId: sharing.scheduleExternalId,
      driver: driver._id,
      trackingSession: sharing._id,
      source: "driver_phone",
      coordinates: { type: "Point", coordinates: [parsed.data.longitude, parsed.data.latitude] },
      speedKph: parsed.data.speedKph,
      heading: parsed.data.heading,
      accuracyMeters: parsed.data.accuracyMeters,
      recordedAt: now,
      clientRecordedAt: parsed.data.recordedAt,
    };
    await Promise.all([
      BusLocation.create(point),
      DriverTrackingSession.updateOne({ _id: sharing._id }, { lastPingAt: now, lastAccuracyMeters: parsed.data.accuracyMeters }),
    ]);
    return NextResponse.json({ accepted: true, recordedAt: now.toISOString(), busPlate: sharing.busPlate });
  } catch (error) {
    console.error("Unable to record driver location", error);
    return NextResponse.json({ error: "Unable to send this location to operations" }, { status: 500 });
  }
}
