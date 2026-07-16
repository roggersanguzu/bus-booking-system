import { randomInt } from "node:crypto";
import { connectDatabase } from "@/lib/mongodb";
import { DriverTrackingSession } from "@/models/DriverTrackingSession";

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const codePattern = /^NSC-[A-Z2-9]{4}-[A-Z2-9]{4}$/;

export function normalizeTrackingCode(value: string) {
  const compact = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const suffix = compact.startsWith("NSC") ? compact.slice(3) : compact;
  return suffix.length === 8 ? `NSC-${suffix.slice(0, 4)}-${suffix.slice(4)}` : value.trim().toUpperCase();
}

function randomCode() {
  const value = Array.from({ length: 8 }, () => alphabet[randomInt(0, alphabet.length)]).join("");
  return `NSC-${value.slice(0, 4)}-${value.slice(4)}`;
}

export async function generateTrackingCode() {
  await connectDatabase();
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const code = randomCode();
    if (!await DriverTrackingSession.exists({ trackingCode: code })) return code;
  }
  throw new Error("TRACKING_CODE_UNAVAILABLE");
}

export async function ensureSessionTrackingCode(session: { _id: unknown; trackingCode?: string | null }) {
  if (session.trackingCode && codePattern.test(session.trackingCode)) return session.trackingCode;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const trackingCode = await generateTrackingCode();
    try {
      const updated = await DriverTrackingSession.findOneAndUpdate(
        { _id: session._id, $or: [{ trackingCode: { $exists: false } }, { trackingCode: null }] },
        { $set: { trackingCode } },
        { returnDocument: "after" },
      ).select("trackingCode").lean();
      if (updated?.trackingCode) return updated.trackingCode;
      const current = await DriverTrackingSession.findById(session._id).select("trackingCode").lean();
      if (current?.trackingCode) return current.trackingCode;
    } catch (error) {
      const duplicate = typeof error === "object" && error !== null && "code" in error && error.code === 11000;
      if (!duplicate) throw error;
    }
  }
  throw new Error("TRACKING_CODE_UNAVAILABLE");
}

export async function findActiveTrackingSession(value: string) {
  const trackingCode = normalizeTrackingCode(value);
  if (!codePattern.test(trackingCode)) return null;
  await connectDatabase();
  const liveCutoff = new Date(Date.now() - 30 * 60_000);
  const connectionGrace = new Date(Date.now() - 5 * 60_000);
  return DriverTrackingSession.findOne({
    trackingCode,
    status: "active",
    $or: [
      { lastPingAt: { $gte: liveCutoff } },
      { lastPingAt: null, startedAt: { $gte: connectionGrace } },
    ],
  }).lean();
}
