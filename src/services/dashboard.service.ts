import { connectDatabase } from "@/lib/mongodb";
import { Booking } from "@/models/Booking";
import { Payment } from "@/models/Payment";
import { Bus } from "@/models/Bus";
import { Schedule } from "@/models/Schedule";
import SafetyReport from "@/models/SafetyReport";
import { User } from "@/models/User";

export type DashboardData = {
  databaseOnline: boolean;
  stats: { todayBookings:number;todayRevenue:number;activeBuses:number;openSafety:number;activeSchedules:number;staff:number };
  recentBookings: Array<{id:string;reference:string;route:string;passenger:string;seats:number;total:number;status:string;paymentStatus:string;createdAt:string}>;
  safety: Array<{id:string;reference:string;category:string;severity:string;status:string;createdAt:string}>;
};
type BookingProjection={_id:unknown;reference:string;trip:{from:string;to:string};passengers:Array<{firstName:string;lastName:string}>;seats:string[];total:number;status:string;paymentStatus:string;createdAt:Date};
type SafetyProjection={_id:unknown;reference:string;category:string;severity:string;status:string;createdAt:Date};

export async function getDashboardData():Promise<DashboardData>{
  const empty:DashboardData={databaseOnline:false,stats:{todayBookings:0,todayRevenue:0,activeBuses:0,openSafety:0,activeSchedules:0,staff:0},recentBookings:[],safety:[]};
  try{
    await connectDatabase();const start=new Date();start.setHours(0,0,0,0);
    const [todayBookings,revenue,activeBuses,openSafety,activeSchedules,staff,recentRaw,safetyRaw]=await Promise.all([
      Booking.countDocuments({createdAt:{$gte:start}}),Payment.aggregate([{$match:{status:"successful",createdAt:{$gte:start}}},{$group:{_id:null,total:{$sum:"$amount"}}}]),Bus.countDocuments({status:"active"}),SafetyReport.countDocuments({status:{$in:["new","acknowledged","under-review","escalated"]}}),Schedule.countDocuments({status:{$in:["scheduled","boarding","departed"]}}),User.countDocuments({role:{$in:["agent","driver","manager","admin","super_admin"]},status:"active"}),Booking.find().sort({createdAt:-1}).limit(7).lean(),SafetyReport.find().sort({createdAt:-1}).limit(5).lean(),
    ]);
    const recent=recentRaw as unknown as BookingProjection[];const safety=safetyRaw as unknown as SafetyProjection[];
    return {databaseOnline:true,stats:{todayBookings,todayRevenue:revenue[0]?.total||0,activeBuses,openSafety,activeSchedules,staff},recentBookings:recent.map(item=>({id:String(item._id),reference:item.reference,route:`${item.trip.from} → ${item.trip.to}`,passenger:item.passengers[0]?`${item.passengers[0].firstName} ${item.passengers[0].lastName}`:"Passenger",seats:item.seats.length,total:item.total,status:item.status,paymentStatus:item.paymentStatus,createdAt:new Date(item.createdAt).toISOString()})),safety:safety.map(item=>({id:String(item._id),reference:item.reference,category:item.category,severity:item.severity,status:item.status,createdAt:new Date(item.createdAt).toISOString()}))};
  }catch(error){console.error("Dashboard database error",error);return empty;}
}
