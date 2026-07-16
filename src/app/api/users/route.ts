import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/config/auth";
import { connectDatabase } from "@/lib/mongodb";
import { Driver } from "@/models/Driver";
import { User } from "@/models/User";
import { registerUser } from "@/services/auth.service";

const privileged = ["admin", "super_admin"];
const objectId = z.string().regex(/^[a-f\d]{24}$/i);
const createUserSchema = z.object({
  name: z.string().min(2), email: z.string().email(), phone: z.string().regex(/^\+?256\d{9}$/),
  password: z.string().min(8).regex(/[A-Z]/).regex(/[a-z]/).regex(/\d/),
  role: z.enum(["passenger", "agent", "driver", "manager", "admin", "super_admin"]),
  driverProfile: objectId.optional(),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || !privileged.includes(session.user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await connectDatabase();
  return NextResponse.json({ items: await User.find().populate("driverProfile", "employeeId firstName lastName").sort({ createdAt: -1 }).select("-password").lean() });
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "super_admin") return NextResponse.json({ error: "Only a super administrator can create staff accounts." }, { status: 403 });
  const parsed = createUserSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Correct the highlighted fields", fields: parsed.error.flatten().fieldErrors }, { status: 422 });
  try {
    await connectDatabase();
    let account = parsed.data;
    if (account.role === "driver") {
      if (!account.driverProfile) return NextResponse.json({ error: "Select an available driver record from the database." }, { status: 422 });
      const driver = await Driver.findOne({ _id: account.driverProfile, status: "active" }).lean();
      if (!driver) return NextResponse.json({ error: "The selected driver is no longer active or available." }, { status: 409 });
      if (!driver.email) return NextResponse.json({ error: "Add an email address to this driver record before creating its login." }, { status: 409 });
      const linked = await User.exists({ driverProfile: driver._id });
      if (linked) return NextResponse.json({ error: "This driver already has a system login. Edit that user instead." }, { status: 409 });
      account = { ...account, name: `${driver.firstName} ${driver.lastName}`, email: driver.email, phone: driver.phone };
    } else {
      account = { ...account, driverProfile: undefined };
    }
    return NextResponse.json({ user: await registerUser(account, account.role) }, { status: 201 });
  } catch (error) {
    const duplicate = error instanceof Error && (error.message === "USER_EXISTS" || error.message.includes("duplicate"));
    return NextResponse.json({ error: duplicate ? "Email, phone or driver profile already has a system account" : "Unable to create user" }, { status: duplicate ? 409 : 500 });
  }
}
