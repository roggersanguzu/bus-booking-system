/* eslint-disable @typescript-eslint/no-explicit-any */
import { connectDatabase } from "@/lib/mongodb";
import SafetyReport from "@/models/SafetyReport";

export type SafetyCase = { _id:string; reference:string; category:string; severity:string; description:string; bookingReference?:string; reporterPhone?:string; anonymous:boolean; status:string; severityScore:number; actionNotes?:string; createdAt:string; updatedAt:string; resolvedAt?:string; statusHistory:Array<{status:string;note?:string;changedAt:string}> };
export type SafetyOverview = { reports:SafetyCase[]; counts:{total:number;open:number;critical:number;resolved:number;byStatus:Record<string,number>;bySeverity:Record<string,number>} };
export async function getSafetyOverview():Promise<SafetyOverview>{
  await connectDatabase();
  const [rows,statusRows,severityRows]=await Promise.all([
    SafetyReport.find().select("+reporterPhone").sort({severityScore:-1,createdAt:-1}).limit(300).lean(),
    SafetyReport.aggregate([{$group:{_id:"$status",count:{$sum:1}}}]),
    SafetyReport.aggregate([{$group:{_id:"$severity",count:{$sum:1}}}]),
  ]);
  const byStatus=Object.fromEntries(statusRows.map((item:any)=>[item._id,item.count]));
  const bySeverity=Object.fromEntries(severityRows.map((item:any)=>[item._id,item.count]));
  const reports=JSON.parse(JSON.stringify(rows)) as SafetyCase[];
  return {reports,counts:{total:reports.length,open:reports.filter(r=>!["resolved","dismissed"].includes(r.status)).length,critical:bySeverity.critical||0,resolved:byStatus.resolved||0,byStatus,bySeverity}};
}
