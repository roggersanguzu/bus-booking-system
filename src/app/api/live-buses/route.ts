import { NextResponse } from "next/server";
import { getPublicLiveBuses } from "@/services/live-buses.service";

export async function GET() {
  try {
    return NextResponse.json({ buses: await getPublicLiveBuses(), generatedAt: new Date().toISOString() });
  } catch (error) {
    console.error("Unable to load public live buses", error);
    return NextResponse.json({ error: "Live buses are temporarily unavailable" }, { status: 500 });
  }
}
