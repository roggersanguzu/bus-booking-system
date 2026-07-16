import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/config/auth";
import { connectDatabase } from "@/lib/mongodb";
import "@/models/Bus";
import { BusLocation } from "@/models/BusLocation";
import "@/models/Driver";
import { DriverTrackingSession } from "@/models/DriverTrackingSession";
import "@/models/Route";
import { Schedule } from "@/models/Schedule";
import "@/models/Station";
import { ensureSessionTrackingCode } from "@/services/tracking-code.service";

const operationsRoles = new Set(["agent", "manager", "admin", "super_admin"]);

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || !operationsRoles.has(session.user.role)) {
    return NextResponse.json({ error: "Operations authorization required" }, { status: 403 });
  }
  try {
    await connectDatabase();
    const cutoff = new Date(Date.now() - 30 * 60_000);
    const latest = await BusLocation.aggregate([
      { $match: { recordedAt: { $gte: cutoff } } },
      { $sort: { recordedAt: -1 } },
      { $group: { _id: "$scheduleId", point: { $first: "$$ROOT" } } },
      { $replaceRoot: { newRoot: "$point" } },
      { $sort: { recordedAt: -1 } },
    ]);
    const [schedules, activeSessionRows] = await Promise.all([
      Schedule.find({ externalId: { $in: latest.map((item) => item.scheduleId) } })
        .populate({ path: "route", populate: { path: "origin destination" } })
        .populate("bus driver coDriver")
        .lean(),
      DriverTrackingSession.find({
        _id: { $in: latest.map((item) => item.trackingSession).filter(Boolean) },
        status: "active",
      }).lean(),
    ]);
    const activeSessions = await Promise.all(activeSessionRows.map(async (item) => ({
      ...item,
      trackingCode: await ensureSessionTrackingCode(item),
    })));
    const sessionById = new Map(activeSessions.map((item) => [String(item._id), item]));
    const byExternalId = new Map(schedules.map((item) => [item.externalId, item]));
    const now = Date.now();
    const vehicles = latest.flatMap((point) => {
      const trackingSession = point.trackingSession ? sessionById.get(String(point.trackingSession)) : undefined;
      if ((point.source || "driver_phone") === "driver_phone" && !trackingSession) return [];
      const item = byExternalId.get(point.scheduleId) as unknown as {
        direction?: string; departureTime?: string; status?: string;
        route?: { name?: string; origin?: { city?: string }; destination?: { city?: string } };
        driver?: { firstName?: string; lastName?: string };
      } | undefined;
      const reverse = item?.direction === "return";
      return [{
        scheduleId: point.scheduleId,
        busPlate: point.busPlate,
        latitude: point.coordinates.coordinates[1],
        longitude: point.coordinates.coordinates[0],
        speedKph: point.speedKph || 0,
        heading: point.heading || 0,
        accuracyMeters: point.accuracyMeters,
        lastUpdated: new Date(point.recordedAt).toISOString(),
        fresh: now - new Date(point.recordedAt).getTime() < 60_000,
        source: point.source || "driver_phone",
        trackingCode: trackingSession?.trackingCode || null,
        route: item?.route?.name || point.scheduleId,
        from: reverse ? item?.route?.destination?.city : item?.route?.origin?.city,
        to: reverse ? item?.route?.origin?.city : item?.route?.destination?.city,
        driver: item?.driver ? `${item.driver.firstName} ${item.driver.lastName}` : "Assigned crew",
        departureTime: item?.departureTime,
        status: item?.status || "departed",
      }];
    });
    return NextResponse.json({ vehicles, generatedAt: new Date().toISOString() });
  } catch (error) {
    console.error("Unable to load fleet positions", error);
    return NextResponse.json({ error: "Live fleet positions are unavailable" }, { status: 500 });
  }
}
