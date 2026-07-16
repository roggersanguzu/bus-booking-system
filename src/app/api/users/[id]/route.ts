import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/config/auth";
import { connectDatabase } from "@/lib/mongodb";
import { Driver } from "@/models/Driver";
import { User } from "@/models/User";

const privileged = ["admin", "super_admin"];
const objectId = z.string().regex(/^[a-f\d]{24}$/i);

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions), { id } = await params;
  if (!session?.user || (session.user.id !== id && !privileged.includes(session.user.role))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await connectDatabase();
  const item = await User.findById(id).populate("driverProfile", "employeeId firstName lastName").select("-password").lean();
  return item ? NextResponse.json({ item }) : NextResponse.json({ error: "User not found" }, { status: 404 });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions), { id } = await params;
  if (!session?.user || (session.user.id !== id && !privileged.includes(session.user.role))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const base = z.object({ name: z.string().trim().min(2).max(100).optional(), phone: z.string().regex(/^\+?256\d{9}$/).optional(), preferences: z.object({ theme: z.enum(["light", "dark", "system"]), notifications: z.boolean() }).partial().optional() });
  const admin = base.extend({ role: z.enum(["passenger", "agent", "driver", "manager", "admin", "super_admin"]).optional(), status: z.enum(["active", "suspended", "disabled"]).optional(), driverProfile: objectId.nullable().optional() });
  const parsed = (privileged.includes(session.user.role) ? admin : base).safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Correct the highlighted fields", fields: parsed.error.flatten().fieldErrors }, { status: 422 });
  await connectDatabase();
  const target = await User.findById(id);
  if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });
  const data = parsed.data as z.infer<typeof admin>;
  const nextRole = data.role || target.role;
  const nextDriverProfile = data.driverProfile === undefined ? target.driverProfile : data.driverProfile;
  const update: Record<string, unknown> = { ...data };

  if (nextRole === "driver") {
    if (!nextDriverProfile) return NextResponse.json({ error: "Select an available driver database record for this driver account." }, { status: 422 });
    const driver = await Driver.findOne({ _id: nextDriverProfile, status: "active" }).lean();
    if (!driver) return NextResponse.json({ error: "The selected driver is no longer active." }, { status: 409 });
    const conflict = await User.exists({ _id: { $ne: id }, driverProfile: driver._id });
    if (conflict) return NextResponse.json({ error: "The selected driver is already linked to another system user." }, { status: 409 });
    update.driverProfile = driver._id;
    update.name = `${driver.firstName} ${driver.lastName}`;
    update.phone = driver.phone;
  } else {
    delete update.driverProfile;
  }

  try {
    const operation = nextRole === "driver" ? { $set: update } : { $set: update, $unset: { driverProfile: 1 } };
    const item = await User.findByIdAndUpdate(id, operation, { returnDocument: "after", runValidators: true }).select("-password").lean();
    return NextResponse.json({ item });
  } catch (error) {
    const duplicate = typeof error === "object" && error !== null && "code" in error && error.code === 11000;
    return NextResponse.json({ error: duplicate ? "The driver phone, email or profile is already used by another account." : "Unable to update user" }, { status: duplicate ? 409 : 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions), { id } = await params;
  if (!session?.user || !privileged.includes(session.user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (session.user.id === id) return NextResponse.json({ error: "You cannot delete your own signed-in account." }, { status: 400 });
  await connectDatabase();
  const target = await User.findById(id);
  if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });
  if (target.role === "super_admin" && session.user.role !== "super_admin") return NextResponse.json({ error: "Only a super administrator can delete this account." }, { status: 403 });
  await target.deleteOne();
  return NextResponse.json({ message: "Account deleted" });
}
