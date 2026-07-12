import type {LucideIcon} from "lucide-react";
export function StatsCard({label,value,detail,icon:Icon,tone="river"}:{label:string;value:string|number;detail:string;icon:LucideIcon;tone?:"river"|"gold"|"alert"|"green"}){return <article className={`dash-stat ${tone}`}><div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div><i><Icon/></i></article>}
