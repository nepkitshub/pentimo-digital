"use client";

import { useEffect,useState } from "react";
import Link from "next/link";
import { ArrowUpRight,Code2,Palette,Clapperboard,Cpu,Megaphone } from "lucide-react";
import { getSupabase } from "@/lib/supabase";

type Service={id:string;slug:string;title:string;summary:string;image_url:string;starting_price:number|null;currency:string;price_note:string;sort_order:number};
const icons=[Code2,Palette,Clapperboard,Megaphone,Cpu];

export function ServicesGrid({limit}:{limit?:number}){
 const [items,setItems]=useState<Service[]>([]);
 const [loaded,setLoaded]=useState(false);
 useEffect(()=>{let active=true;getSupabase().from("pd_services").select("id,slug,title,summary,image_url,starting_price,currency,price_note,sort_order").eq("is_active",true).order("sort_order").then(({data})=>{if(active&&data)setItems(data as Service[]);if(active)setLoaded(true)}).then(undefined,()=>setLoaded(true));return()=>{active=false}},[]);
 const shown=limit?items.slice(0,limit):items;
 if(loaded&&!shown.length)return <p className="empty-note">Service information is being updated. Please contact the team for details.</p>;
 return <div className="service-grid">{shown.map((service,index)=>{const Icon=icons[index%icons.length];return <Link href={`/services/${service.slug}`} className="service-card" key={service.id}>
  <div className="service-card-media">{service.image_url&&<img src={service.image_url} alt={service.title} loading="lazy" decoding="async"/>}<span className="service-number">{String(service.sort_order).padStart(2,"0")}</span></div>
  <div className="service-card-body"><span className="service-icon"><Icon size={21}/></span><h3>{service.title}</h3><p>{service.summary}</p><div className="service-card-bottom"><small>{service.starting_price!==null?`From ${service.currency} ${Number(service.starting_price).toLocaleString("en-IN")}`:"Custom quotation"}</small><ArrowUpRight size={17}/></div></div>
 </Link>})}{!loaded&&<p className="empty-note">Loading services…</p>}</div>
}
