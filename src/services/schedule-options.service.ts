import {connectDatabase} from "@/lib/mongodb";
import {Bus} from "@/models/Bus";
import {Driver} from "@/models/Driver";
import {Route} from "@/models/Route";
export async function scheduleOptions(){await connectDatabase();const [routeItems,busItems,driverItems]=await Promise.all([Route.find({active:true}).sort({name:1}).lean(),Bus.find({status:"active"}).sort({registrationNumber:1}).lean(),Driver.find({status:"active"}).sort({lastName:1}).lean()]);return {routes:routeItems.map(item=>({id:String(item._id),label:item.name})),buses:busItems.map(item=>({id:String(item._id),label:`${item.registrationNumber} · ${item.busClass} · 60 seats`})),drivers:driverItems.map(item=>({id:String(item._id),label:`${item.firstName} ${item.lastName} · ${item.employeeId}`}))};}
