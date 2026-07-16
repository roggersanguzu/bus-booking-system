import { NextResponse } from "next/server";
import { connectDatabase } from "@/lib/mongodb";
import SafetyReport from "@/models/SafetyReport";
import { safetyReportSchema } from "@/validations/safety";
import { getServerSession } from "next-auth";
import { authOptions } from "@/config/auth";

const weights: Record<string, number> = {
  "Suspected intoxication": 5,
  "Reckless driving": 4,
  "Mechanical fault": 4,
  Overspeeding: 4,
  "Dangerous overtaking": 4,
  "Driver distraction": 3,
  Overloading: 3,
  "Passenger harassment": 3,
  "Conductor misconduct": 2,
  Other: 2,
};
export async function POST(request: Request) {
  try {
    const parsed = safetyReportSchema.safeParse(await request.json());
    if (!parsed.success)
      return NextResponse.json(
        {
          message: "Please check the highlighted information.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    await connectDatabase();
    const data = parsed.data;
    const day = new Date().toISOString().slice(0, 10).replaceAll("-", "");
    const reference = `NS-SAFE-${day}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
    const severityBonus = { low: 0, medium: 1, high: 2, critical: 3 }[
      data.severity
    ];
    await SafetyReport.create({
      reference,
      category: data.category,
      severity: data.severity,
      description: data.description,
      bookingReference: data.bookingReference || undefined,
      reporterPhone: data.anonymous ? undefined : data.phone || undefined,
      anonymous: data.anonymous,
      severityScore: (weights[data.category] ?? 2) + severityBonus,
      location:
        data.latitude !== undefined && data.longitude !== undefined
          ? {
              type: "Point",
              coordinates: [data.longitude, data.latitude],
              accuracy: data.accuracy,
            }
          : undefined,
      userAgent: request.headers.get("user-agent"),
      statusHistory: [
        {
          status: "new",
          note: "Case received by Bus Booking Safety Operations.",
        },
      ],
    });
    return NextResponse.json(
      {
        reference,
        trackingUrl: `/safety/track?case=${encodeURIComponent(reference)}`,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Safety report submission failed", error);
    return NextResponse.json(
      {
        message:
          "We could not securely save the report. Please try again or call our operations line.",
      },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  try {
    await connectDatabase();
    const url = new URL(request.url);
    const reference = url.searchParams.get("reference")?.trim().toUpperCase();
    if (reference) {
      const report = await SafetyReport.findOne({ reference })
        .select(
          "reference category severity status createdAt updatedAt resolvedAt statusHistory.status statusHistory.changedAt",
        )
        .lean();
      if (!report)
        return NextResponse.json(
          { message: "Case number not found. Check the number and try again." },
          { status: 404 },
        );
      return NextResponse.json({ report });
    }
    const session = await getServerSession(authOptions);
    if (
      !session?.user ||
      !["admin", "super_admin", "manager"].includes(session.user.role)
    )
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    const status = url.searchParams.get("status");
    const severity = url.searchParams.get("severity");
    const filter: Record<string, string> = {};
    if (status && status !== "all") filter.status = status;
    if (severity && severity !== "all") filter.severity = severity;
    const [reports, statusCounts, severityCounts] = await Promise.all([
      SafetyReport.find(filter)
        .select("+reporterPhone")
        .populate("assignedTo", "name email")
        .sort({ severityScore: -1, createdAt: -1 })
        .limit(300)
        .lean(),
      SafetyReport.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      SafetyReport.aggregate([
        { $group: { _id: "$severity", count: { $sum: 1 } } },
      ]),
    ]);
    return NextResponse.json({
      reports,
      counts: {
        total: statusCounts.reduce((sum, item) => sum + item.count, 0),
        byStatus: Object.fromEntries(
          statusCounts.map((item) => [item._id, item.count]),
        ),
        bySeverity: Object.fromEntries(
          severityCounts.map((item) => [item._id, item.count]),
        ),
      },
    });
  } catch (error) {
    console.error("Safety report retrieval failed", error);
    return NextResponse.json(
      { message: "Unable to load safety cases." },
      { status: 500 },
    );
  }
}
