"use client";

import {useEffect,useState} from "react";
import Link from "next/link";
import {ArrowUpRight,Code2,Palette,Clapperboard,Cpu,Megaphone} from "lucide-react";
import {getActiveServices} from "@/lib/site-data";

type Service={id:string;slug:string;title:string;summary:string;image_url:string;starting_price:number|null;maximum_price:number|null;currency:string;price_note:string;sort_order:number};
const icons=[Code2,Palette,Clapperboard,Megaphone,Cpu];
const imageBySlug:Record<string,string>={
 "web-development":"https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=1200",
 "graphic-design":"https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&q=80&w=1200",
 "video-editing":"https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=1200",
 "online-marketing":"https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200",
 "digital-solutions":"https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=1200"
};
const initialServices:Service[]=[
 {id:"web-development",slug:"web-development",title:"Web Development",summary:"Custom websites and web applications for growing businesses.",image_url:imageBySlug["web-development"],starting_price:null,maximum_price:null,currency:"NPR",price_note:"Custom quote based on pages, features, and integrations",sort_order:1},
 {id:"graphic-design",slug:"graphic-design",title:"Graphic Design",summary:"Visual identities and creative assets that make brands recognizable.",image_url:imageBySlug["graphic-design"],starting_price:null,maximum_price:null,currency:"NPR",price_note:"Custom quote based on deliverables and usage",sort_order:2},
 {id:"video-editing",slug:"video-editing",title:"Video Editing",summary:"Clear, engaging video content for digital platforms.",image_url:imageBySlug["video-editing"],starting_price:null,maximum_price:null,currency:"NPR",price_note:"Custom quote based on length and editing complexity",sort_order:3},
 {id:"online-marketing",slug:"online-marketing",title:"Online Marketing",summary:"Digital campaigns and content coordination by Pentimo Digital.",image_url:imageBySlug["online-marketing"],starting_price:null,maximum_price:null,currency:"NPR",price_note:"Custom quote based on campaign scope",sort_order:4},
 {id:"digital-solutions",slug:"digital-solutions",title:"Digital Solutions",summary:"Practical technology and integrations for everyday workflows.",image_url:imageBySlug["digital-solutions"],starting_price:null,maximum_price:null,currency:"NPR",price_note:"Custom quote based on requirements",sort_order:5}
];

function servicePrice(service:Service){
 const min=service.starting_price;
 const max=service.maximum_price;
 const currency=service.currency||"NPR";
 if(min!==null&&max!==null)return `${currency} ${Number(min).toLocaleString("en-IN")}–${Number(max).toLocaleString("en-IN")}`;
 if(min!==null)return `From ${currency} ${Number(min).toLocaleString("en-IN")}`;
 return "Custom quotation";
}

export function ServicesGrid({limit}:{limit?:number}){
 const [items,setItems]=useState<Service[]>(initialServices);
 useEffect(()=>{
  let active=true;
  getActiveServices().then(data=>{
   if(!active||!data.length)return;
   setItems(data.map(item=>({...item,image_url:item.image_url||imageBySlug[item.slug]||""})));
  },()=>undefined);
  return()=>{active=false};
 },[]);
 const shown=limit?items.slice(0,limit):items;
 return <div className="service-grid">{shown.map((service,index)=>{
  const Icon=icons[index%icons.length];
  return <Link href={`/services/${service.slug}`} className="service-card" key={service.id}>
   <div className="service-card-media">{(service.image_url||imageBySlug[service.slug])?<img src={service.image_url||imageBySlug[service.slug]} alt={service.title+" project visual"} loading={index<3?"eager":"lazy"} decoding="async"/>:<div className="service-card-placeholder" aria-hidden="true"><Icon size={42}/></div>}<span className="service-number">{String(service.sort_order).padStart(2,"0")}</span></div>
   <div className="service-card-body"><span className="service-icon"><Icon size={21}/></span><h3>{service.title}</h3><p>{service.summary}</p><div className="service-card-bottom"><small>{servicePrice(service)}</small><ArrowUpRight size={17}/></div></div>
  </Link>;
 })}</div>;
}
