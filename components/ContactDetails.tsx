"use client";

import {useEffect,useState} from "react";
import {Mail,MapPin,Phone} from "lucide-react";
import {getSupabase} from "@/lib/supabase";

type Settings=Record<string,string>;
export function ContactDetails(){
 const [s,setS]=useState<Settings>({});
 useEffect(()=>{let active=true;getSupabase().from("pd_site_settings").select("settings").eq("id",1).maybeSingle().then(({data})=>{if(active&&data?.settings)setS(data.settings as Settings)}).then(undefined,()=>undefined);return()=>{active=false}},[]);
 return <div className="contact-details">{s.contact_email&&<a href={`mailto:${s.contact_email}`}><Mail size={17}/>{s.contact_email}</a>}{s.contact_phone&&<a href={`tel:${s.contact_phone}`}><Phone size={17}/>{s.contact_phone}</a>}{s.contact_address&&<span><MapPin size={17}/>{s.contact_address}</span>}</div>
}
