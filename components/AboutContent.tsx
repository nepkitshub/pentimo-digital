"use client";

import { useEffect,useState } from "react";
import Link from "next/link";
import { ArrowUpRight,Compass,Layers,MessageCircle,Rocket,Handshake } from "lucide-react";
import { getSupabase } from "@/lib/supabase";

type Settings=Record<string,string>;

const values=[
 {icon:Compass,title:"Clarity before complexity",text:"We start by understanding the real need, then choose a practical path forward."},
 {icon:Layers,title:"Design and technology together",text:"Every experience should look considered, work reliably, and make sense as a whole."},
 {icon:MessageCircle,title:"Straightforward collaboration",text:"Clear communication and useful feedback keep the process moving."},
 {icon:Rocket,title:"Built to move forward",text:"We focus on practical outcomes that can grow with your business."}
];

export function AboutContent(){
 const [settings,setSettings]=useState<Settings>({});
 useEffect(()=>{let active=true;getSupabase().from("pd_site_settings").select("settings").eq("id",1).maybeSingle().then(({data})=>{if(active&&data?.settings)setSettings(data.settings as Settings)}).then(undefined,()=>undefined);return()=>{active=false}},[]);
 return <><section className="page-hero"><div className="container"><div className="eyebrow">A little about Pentimo</div><h1>{settings.about_title||"Technology with"}<br/><span className="gradient-text">a creative point of view.</span></h1><p>{settings.about_description||"Pentimo Digital brings digital craft and creative thinking together to help people and businesses present ideas, communicate clearly, and build with confidence."}</p></div></section>
 <section className="section"><div className="container"><div className="section-head"><div><div className="section-kicker">Our approach</div><h2>Thoughtful work.<br/><span className="gradient-text">Useful outcomes.</span></h2></div><p>We believe good digital work should solve a real problem, make the message clearer, and be easy for people to use.</p></div>
 <div className="content-grid">{values.map(({icon:Icon,title,text})=><article className="content-card" key={title}><span className="service-icon"><Icon size={23}/></span><h3>{title}</h3><p>{text}</p></article>)}</div>
 <div className="about-partner"><div className="about-partner-image"><img src="https://images.unsplash.com/photo-1759215524649-78b47fc790e0?auto=format&fit=crop&w=1200&q=82" alt="Online marketing planning" loading="lazy"/></div><div className="about-partner-copy"><span className="service-icon"><Handshake size={23}/></span><div className="section-kicker">A wider digital team</div><h2>More connected support for your business.</h2><p>Our sister-company partnership lets us coordinate online marketing alongside creative and technical delivery, keeping your website, brand visuals, content, and promotion aligned.</p><Link className="text-link" href="/services">Explore our services <ArrowUpRight size={16}/></Link></div></div>
 </div></section><section className="cta-band"><div className="container cta-inner"><div><h2>Let’s make something meaningful.</h2><p>Start with a conversation about your goals.</p></div><Link className="button" href="/contact">Get in touch <ArrowUpRight size={16}/></Link></div></section></>
}
