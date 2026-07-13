"use client";
import {useCallback,useEffect,useState,useTransition} from "react";
import {RefreshCw} from "lucide-react";
import {useRouter} from "next/navigation";
export function AccountLiveRefresh(){const router=useRouter();const [pending,startTransition]=useTransition();const [updated,setUpdated]=useState(()=>new Date());const refresh=useCallback(()=>{startTransition(()=>{router.refresh();setUpdated(new Date())})},[router]);useEffect(()=>{const timer=window.setInterval(refresh,30000);return()=>window.clearInterval(timer)},[refresh]);return <button type="button" className="account-live" onClick={refresh} disabled={pending}><i/><span><b>{pending?"Refreshing":"Live from MongoDB"}</b><small>Updated {updated.toLocaleTimeString("en-UG",{hour:"2-digit",minute:"2-digit"})}</small></span><RefreshCw className={pending?"spinning":""}/></button>}
