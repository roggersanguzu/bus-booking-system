import {ScheduleEditor} from "@/components/dashboard/ScheduleEditor";
import {scheduleOptions} from "@/services/schedule-options.service";
export const dynamic="force-dynamic";
export default async function Page(){const options=await scheduleOptions();return <ScheduleEditor {...options}/>;}
