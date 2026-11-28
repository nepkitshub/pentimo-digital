"use client";

import Link from "next/link";
import { useEffect,useState } from "react";
import { ArrowRight,ArrowUpRight,Code2,Palette,Sparkles } from "lucide-react";
import { getSupabase } from "@/lib/supabase";

type Settings={hero_title?:string;hero_description?:string;hero_image_url?:string};

export function HomeHero(){
 const [settings,setSettings]=useState<Settings>({});
 useEffect(()=>{let active=true;getSupabase().from("pd_site_settings").select("settings").eq("id",1).maybeSingle().then(({data})=>{if(active&&data?.settings)setSettings(data.settings as Settings)}).then(undefined,()=>undefined);return()=>{active=false}},[]);
 const title=settings.hero_title||"Ideas deserve better digital.";
 const parts=title.split(/\s+(?=better digital\.?$)/i);
 return <section className="hero"><div className="container hero-inner">
  <div className="hero-copy"><div className="eyebrow">Creative technology & digital growth</div><h1>{parts.length>1? <>{parts[0]}<br/><span className="gradient-text">{parts[1]}</span></>:<span className="gradient-text">{title}</span>}</h1>
   <p>{settings.hero_description||"We bring design, technology, video, and online marketing together to help your business show up consistently, connect with people, and move forward."}</p>
   <div className="hero-actions"><Link className="button button-primary" href="/contact">Start a project <ArrowUpRight size={17}/></Link><Link className="button button-outline" href="/services">Explore our services <ArrowRight size={16}/></Link></div>
   <div className="hero-meta"><span>WEB DEVELOPMENT</span><i/><span>CREATIVE DESIGN</span><i/><span>ONLINE MARKETING</span></div>
  </div>
  <div className="hero-visual" aria-label="Pentimo Digital creative workspace"><div className="hero-photo-frame">
   <img className="hero-photo" src={settings.hero_image_url||"https://images.unsplash.com/photo-1778146476147-5f8d4bd03c79?auto=format&fit=crop&w=1600&q=85"} alt="Modern creative technology workspace" fetchPriority="high"/>
   <div className="hero-photo-shade"/><div className="hero-photo-caption"><span>ONE CONNECTED DIGITAL PARTNER</span><strong>Design. Build.<br/>Grow.</strong></div>
  </div>
  <div className="float-card float-one"><span className="float-icon"><Code2 size={17}/></span><span><strong>Digital experiences</strong><small>Built around your goals</small></span></div>
  <div className="float-card float-two"><span className="float-icon"><Palette size={17}/></span><span><strong>Creative direction</strong><small>Made to be remembered</small></span></div>
  <div className="float-card float-three"><span className="float-icon"><Sparkles size={17}/></span><span><strong>Connected growth</strong><small>Creative + online marketing</small></span></div></div>
 </div><div className="hero-scroll">SCROLL TO EXPLORE</div></section>;
}
