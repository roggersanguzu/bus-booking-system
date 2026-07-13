import Link from "next/link";
import {ArrowUpRight,type LucideIcon} from "lucide-react";
type Props={label:string;value:string|number;detail:string;icon:LucideIcon;tone?:"river"|"gold"|"alert"|"green";href?:string};
export function StatsCard({label,value,detail,icon:Icon,tone="river",href}:Props){const content=<><div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div><i><Icon/>{href&&<ArrowUpRight className="dash-stat-arrow"/>}</i></>;return href?<Link href={href} className={`dash-stat ${tone} is-link`} aria-label={`${label}: ${value}`}>{content}</Link>:<article className={`dash-stat ${tone}`}>{content}</article>}
