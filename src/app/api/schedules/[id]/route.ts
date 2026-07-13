import { NextRequest, NextResponse } from "next/server";
import { findTrip, getDefaultTravelDate } from "@/lib/booking/catalog";
import { connectDatabase } from "@/lib/mongodb";
import { apiError, requireAdminSession } from "@/lib/api/admin";
import { Schedule } from "@/models/Schedule";
import { updateScheduleSchema } from "@/validations/schedule";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await connectDatabase();
    const query = /^[a-f\d]{24}$/i.test(id) ? { _id: id } : { externalId: id.toLowerCase() };
    const item = await Schedule.findOne(query).populate({ path: "route", populate: { path: "origin destination" } }).populate("bus driver coDriver").lean();
    if (item) return NextResponse.json({ item });
  } catch (error) { console.warn("MongoDB schedule lookup unavailable; using operational catalog", error); }
  const travelDate = request.nextUrl.searchParams.get("travelDate") || getDefaultTravelDate();
  const trip = findTrip(id, travelDate);
  if (!trip) return NextResponse.json({ error: "Schedule not found" }, { status: 404 });
  return NextResponse.json({ trip });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdminSession(); if (denied) return denied;
  try { const parsed=updateScheduleSchema.safeParse(await request.json());if(!parsed.success)return NextResponse.json({error:"Invalid schedule update",details:parsed.error.flatten()},{status:422});await connectDatabase();const {id}=await params;const query=/^[a-f\d]{24}$/i.test(id)?{_id:id}:{externalId:id.toLowerCase()};const item=await Schedule.findOneAndUpdate(query,parsed.data,{new:true,runValidators:true}).populate("route bus driver coDriver").lean();return item?NextResponse.json({item}):NextResponse.json({error:"Schedule not found"},{status:404});}catch(error){return apiError(error,"Unable to update schedule");}
}
export async function DELETE(_request:NextRequest,{params}:{params:Promise<{id:string}>}){const denied=await requireAdminSession();if(denied)return denied;try{await connectDatabase();const {id}=await params;const query=/^[a-f\d]{24}$/i.test(id)?{_id:id}:{externalId:id.toLowerCase()};const item=await Schedule.findOneAndUpdate(query,{status:"cancelled"},{new:true}).lean();return item?NextResponse.json({item}):NextResponse.json({error:"Schedule not found"},{status:404});}catch(error){return apiError(error,"Unable to cancel schedule");}}
