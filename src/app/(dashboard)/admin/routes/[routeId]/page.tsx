import {notFound} from "next/navigation";
import {connectDatabase} from "@/lib/mongodb";
import {Route} from "@/models/Route";
import {RecordDetail} from "@/components/dashboard/RecordDetail";
export const dynamic="force-dynamic";
export default async function Page({params}:{params:Promise<{routeId:string}>}){
 const{routeId}=await params;await connectDatabase();const r=await Route.findById(routeId).populate("origin destination").lean();if(!r)notFound();
 const origin=r.origin as unknown as{name:string;city:string},destination=r.destination as unknown as{name:string;city:string};
 return <RecordDetail eyebrow="NETWORK RECORD" title={r.name} description={`${origin.city} → ${destination.city} · ${r.distanceKm} km`} back="/admin/routes" edit={`/admin/routes/${routeId}/edit`} items={[{label:"Slug",value:r.slug},{label:"Origin",value:origin.name},{label:"Destination",value:destination.name},{label:"Duration",value:`${Math.floor(r.durationMinutes/60)}h ${r.durationMinutes%60}m`},{label:"Classic fare",value:`UGX ${r.classicFareUGX.toLocaleString("en-UG")}`},{label:"Premium fare",value:`UGX ${r.premiumFareUGX.toLocaleString("en-UG")}`},{label:"Stops",value:r.stops.map((x:{name:string})=>x.name).join(" → ")},{label:"Safety notes",value:r.safetyNotes.join(" · ")||"None"},{label:"Status",value:r.active?"Active":"Inactive"}]}/>
}
