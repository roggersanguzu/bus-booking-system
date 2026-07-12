import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { authOptions } from "@/config/auth";
import { connectDatabase } from "@/lib/mongodb";
import SafetyReport from "@/models/SafetyReport";

const updateSchema = z.object({ status: z.enum(["new", "acknowledged", "under-review", "escalated", "resolved", "dismissed"]), note: z.string().trim().max(1000).optional().default("") });
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !["admin", "super_admin", "manager"].includes(session.user.role)) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ message: "Invalid case identifier." }, { status: 400 });
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ message: "Select a valid status and check the action note." }, { status: 400 });
  await connectDatabase();
  const now = new Date();
  const report = await SafetyReport.findByIdAndUpdate(id, { $set: { status: parsed.data.status, actionNotes: parsed.data.note, resolvedAt: ["resolved", "dismissed"].includes(parsed.data.status) ? now : null }, $push: { statusHistory: { status: parsed.data.status, note: parsed.data.note, changedBy: session.user.id, changedAt: now } } }, { new: true }).populate("assignedTo", "name email").lean();
  if (!report) return NextResponse.json({ message: "Case not found." }, { status: 404 });
  return NextResponse.json({ report });
}
