import { NextResponse } from "next/server";
export async function GET() { return NextResponse.json({ message: "Endpoint is not yet available." }, { status: 501 }); }
