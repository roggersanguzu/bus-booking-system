import { NextRequest, NextResponse } from "next/server";
import {getServerSession} from "next-auth";import {authOptions} from "@/config/auth";
export async function requireAdminSession(){const session=await getServerSession(authOptions);return session?.user&&["admin","super_admin","manager"].includes(session.user.role)?null:NextResponse.json({error:"Administrator authorization required"},{status:403})}

export function requireAdmin(request: NextRequest): NextResponse | null {
  const configured = process.env.ADMIN_API_KEY;
  if (!configured && process.env.NODE_ENV !== "production") return null;
  if (!configured) return NextResponse.json({ error: "ADMIN_API_KEY is not configured" }, { status: 503 });
  if (request.headers.get("x-admin-key") !== configured) return NextResponse.json({ error: "Administrator authorization required" }, { status: 401 });
  return null;
}

export function pagination(request: NextRequest) {
  const page = Math.max(1, Number(request.nextUrl.searchParams.get("page")) || 1);
  const limit = Math.min(100, Math.max(1, Number(request.nextUrl.searchParams.get("limit")) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

export function apiError(error: unknown, fallback: string) {
  console.error(fallback, error);
  const duplicate = typeof error === "object" && error !== null && "code" in error && error.code === 11000;
  return NextResponse.json({ error: duplicate ? "A record with that unique value already exists" : fallback }, { status: duplicate ? 409 : 500 });
}
