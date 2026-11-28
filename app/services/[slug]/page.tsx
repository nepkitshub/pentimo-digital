"use client";

import {useEffect,useState} from "react";
import {useParams} from "next/navigation";
import Link from "next/link";
import {ArrowLeft,ArrowUpRight,CheckCircle2} from "lucide-react";
import {getSupabase} from "@/lib/supabase";

type Service={id:string;slug:string;title:string;summary:string;description:string;image_url:string;starting_price:number|null;currency:string;price_note:string};
export default function ServiceDetailPage(){
 const params=useParams<{slug:string}>();const slug=String(params.slug||"");
 const [service,setService]=useState<Service|null>(null);const [loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;if(!slug)return;getSupabase().from("pd_services").select("id,slug,title,summary,description,image_url,starting_price,currency,price_note").eq("slug",slug).eq("is_active",true).maybeSingle().then(({data})=>{if(active)setService(data as Service|null);if(active)setLoading(false)}).then(undefined,()=>setLoading(false));return()=>{active=false}},[slug]);
 if(loading)return <main className="section"><div className="container">Loading service…</div></main>;
 if(!service)return <main className="section"><div className="container"><h1>Service not found</h1><Link href="/services">Back to all services</Link></div></main>;
 const points=service.description.split(/\n|•|;/).map(x=>x.trim()).filter(Boolean);
 return <><section className="page-hero service-detail-hero"><div className="container"><Link className="back-link" href="/services"><ArrowLeft size={15}/> All services</Link><div className="eyebrow">Pentimo Digital service</div><h1>{service.title.split(" ")[0]}<br/><span className="gradient-text">{service.title.split(" ").slice(1).join(" ")||"Services"}</span></h1><p>{service.summary}</p></div></section>
 <section className="section"><div className="container service-single-layout"><div className="service-single-image">{service.image_url?<img src={service.image_url} alt={service.title}/>:<div className="service-image-fallback">{service.title}</div>}</div><div className="service-single-copy"><div className="section-kicker">About this service</div><h2>Built around what you need.</h2><p>{service.description}</p><div className="service-detail-points">{points.slice(0,8).map(point=><div key={point}><CheckCircle2 size={16} color="#0781ed"/>{point}</div>)}</div><div className="service-single-price"><small>Project estimate</small><strong>{service.starting_price!==null?`From ${service.currency} ${Number(service.starting_price).toLocaleString("en-IN")}`:"Custom quotation"}</strong><span>{service.price_note}</span></div><Link className="button button-primary" href={`/contact?service=${encodeURIComponent(service.title)}`}>Discuss this service <ArrowUpRight size={16}/></Link></div></div></section></>
}
