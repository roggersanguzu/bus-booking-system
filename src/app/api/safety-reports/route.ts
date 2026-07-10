import { NextResponse } from "next/server";
import { connectDatabase } from "@/lib/mongodb";
import SafetyReport from "@/models/SafetyReport";
import { safetyReportSchema } from "@/validations/safety";

const weights: Record<string, number> = { "Suspected intoxication": 5, "Reckless driving": 4, "Mechanical fault": 4, Overspeeding: 4, "Dangerous overtaking": 4, "Driver distraction": 3, Overloading: 3, "Passenger harassment": 3, "Conductor misconduct": 2, Other: 2 };
export async function POST(request: Request) {
  try {
    const parsed = safetyReportSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ message: "Please check the highlighted information.", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
    await connectDatabase();
    const data = parsed.data;
    const reference = `SAFE-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
    const severityBonus = { low: 0, medium: 1, high: 2, critical: 3 }[data.severity];
    await SafetyReport.create({ reference, category: data.category, severity: data.severity, description: data.description, bookingReference: data.bookingReference || undefined, reporterPhone: data.anonymous ? undefined : data.phone || undefined, anonymous: data.anonymous, severityScore: (weights[data.category] ?? 2) + severityBonus, location: data.latitude !== undefined && data.longitude !== undefined ? { type: "Point", coordinates: [data.longitude, data.latitude], accuracy: data.accuracy } : undefined, userAgent: request.headers.get("user-agent") });
    return NextResponse.json({ reference }, { status: 201 });
  } catch (error) {
    console.error("Safety report submission failed", error);
    return NextResponse.json({ message: "We could not securely save the report. Please try again or call our operations line." }, { status: 500 });
  }
}
