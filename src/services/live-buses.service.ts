import { connectDatabase } from "@/lib/mongodb";
import "@/models/Bus";
import { BusLocation } from "@/models/BusLocation";
import { DriverTrackingSession } from "@/models/DriverTrackingSession";
import "@/models/Route";
import { Schedule } from "@/models/Schedule";
import "@/models/Station";
import { ensureSessionTrackingCode } from "@/services/tracking-code.service";

export type PublicLiveBus = {
  trackingCode: string;
  busPlate: string;
  scheduleId: string;
  travelDate: string;
  route: string;
  from: string;
  to: string;
  departureTime: string;
  latitude: number | null;
  longitude: number | null;
  speedKph: number;
  accuracyMeters: number | null;
  lastUpdated: string | null;
  fresh: boolean;
};

export async function getPublicLiveBuses(): Promise<PublicLiveBus[]> {
  await connectDatabase();
  const liveCutoff = new Date(Date.now() - 30 * 60_000);
  const connectionGrace = new Date(Date.now() - 5 * 60_000);
  const sessions = await DriverTrackingSession.find({
    status: "active",
    $or: [
      { lastPingAt: { $gte: liveCutoff } },
      { lastPingAt: null, startedAt: { $gte: connectionGrace } },
    ],
  }).sort({ lastPingAt: -1, startedAt: -1 }).lean();
  if (!sessions.length) return [];

  const [schedules, locations] = await Promise.all([
    Schedule.find({ _id: { $in: sessions.map((session) => session.schedule) } })
      .populate({ path: "route", populate: { path: "origin destination" } })
      .lean(),
    BusLocation.aggregate([
      { $match: { trackingSession: { $in: sessions.map((session) => session._id) }, recordedAt: { $gte: liveCutoff } } },
      { $sort: { recordedAt: -1 } },
      { $group: { _id: "$trackingSession", point: { $first: "$$ROOT" } } },
    ]),
  ]);
  const scheduleById = new Map(schedules.map((schedule) => [String(schedule._id), schedule]));
  const pointBySession = new Map(locations.map((item) => [String(item._id), item.point]));
  const now = Date.now();

  return Promise.all(sessions.flatMap((session) => {
    const schedule = scheduleById.get(String(session.schedule)) as unknown as {
      externalId: string; departureTime: string; direction: string;
      route?: { name: string; origin?: { city: string }; destination?: { city: string } };
    } | undefined;
    if (!schedule?.route) return [];
    const route = schedule.route;
    const reverse = schedule.direction === "return";
    const point = pointBySession.get(String(session._id));
    return [(async () => ({
      trackingCode: await ensureSessionTrackingCode(session),
      busPlate: session.busPlate,
      scheduleId: schedule.externalId,
      travelDate: session.travelDate || new Date(session.startedAt).toISOString().slice(0, 10),
      route: route.name,
      from: (reverse ? route.destination?.city : route.origin?.city) || "Origin",
      to: (reverse ? route.origin?.city : route.destination?.city) || "Destination",
      departureTime: schedule.departureTime,
      latitude: point?.coordinates.coordinates[1] ?? null,
      longitude: point?.coordinates.coordinates[0] ?? null,
      speedKph: point?.speedKph || 0,
      accuracyMeters: point?.accuracyMeters ?? null,
      lastUpdated: point?.recordedAt ? new Date(point.recordedAt).toISOString() : null,
      fresh: Boolean(point?.recordedAt && now - new Date(point.recordedAt).getTime() < 60_000),
    }))()];
  }));
}
