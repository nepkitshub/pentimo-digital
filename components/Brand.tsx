"use client";

import {useEffect,useState} from "react";
import Link from "next/link";
import {getSupabase} from "@/lib/supabase";

export function Brand({light=false}:{light?:boolean}){
 const [mark,setMark]=useState("/pentimo-mark.webp?v=4");
 const [wordmark,setWordmark]=useState("/pentimo-wordmark.jpg?v=4");
 useEffect(()=>{
  let active=true;
  getSupabase().from("pd_site_settings").select("settings").eq("id",1).maybeSingle().then(({data})=>{
   if(!active||!data?.settings)return;
   const s=data.settings as Record<string,string>;
   if(s.logo_mark_url)setMark(s.logo_mark_url);
   if(s.logo_wordmark_url)setWordmark(s.logo_wordmark_url);
  }).then(undefined,()=>undefined);
  return()=>{active=false};
 },[]);
 return <Link href="/" className={"brand "+(light?"brand-light":"")} aria-label="Pentimo Digital home">
  <span className="brand-lockup">
   <img className="brand-mark" src={mark} alt="" width="42" height="38" onError={e=>{e.currentTarget.src="/pentimo-mark.webp?v=4"}}/>
   <span className="brand-wordmark-plate"><img className="brand-wordmark" src={wordmark} alt="Pentimo Digital" width="170" height="42" onError={e=>{e.currentTarget.src="/pentimo-wordmark.jpg?v=4"}}/></span>
  </span>
 </Link>;
}
