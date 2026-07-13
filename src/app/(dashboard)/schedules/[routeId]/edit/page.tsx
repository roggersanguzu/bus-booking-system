import {notFound} from "next/navigation";
import {ScheduleEditor} from "@/components/dashboard/ScheduleEditor";
import {connectDatabase} from "@/lib/mongodb";
import {Schedule} from "@/models/Schedule";
import {scheduleOptions} from "@/services/schedule-options.service";
export const dynamic="force-dynamic";
export default async function Page({params}:{params:Promise<{routeId:string}>}){const {routeId}=await params;await connectDatabase();const item=await Schedule.findById(routeId).lean();if(!item)notFound();const options=await scheduleOptions();return <ScheduleEditor id={routeId} {...options} initial={{externalId:item.externalId,route:String(item.route),bus:String(item.bus),driver:item.driver?String(item.driver):"",coDriver:item.coDriver?String(item.coDriver):"",departureTime:item.departureTime,direction:item.direction,daysOfWeek:[...item.daysOfWeek],effectiveFrom:new Date(item.effectiveFrom).toISOString().slice(0,10),effectiveTo:item.effectiveTo?new Date(item.effectiveTo).toISOString().slice(0,10):"",status:item.status,fareOverrideUGX:item.fareOverrideUGX===undefined?"":String(item.fareOverrideUGX)}}/>;}
