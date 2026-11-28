"use client";

import { useEffect,useState } from "react";
import { ChevronDown } from "lucide-react";
import { getSupabase } from "@/lib/supabase";

type Faq={id:string;question:string;answer:string};

export function FaqSection({heading,description}:{heading?:string;description?:string}){
 const [faqs,setFaqs]=useState<Faq[]>([]);
 useEffect(()=>{let active=true;getSupabase().from("pd_faqs").select("id,question,answer").eq("is_active",true).order("sort_order").then(({data})=>{if(active&&data)setFaqs(data as Faq[])}).then(undefined,()=>undefined);return()=>{active=false}},[]);
 if(!faqs.length)return null;
 return <section className="section faq-section" id="faq"><div className="container faq-layout"><div><div className="section-kicker">Useful information</div><h2 className="editable-section-heading">{heading||"Good questions.\nClear answers."}</h2><p>{description||"Some details about planning a project with Pentimo Digital."}</p></div><div className="faq-list">{faqs.map((faq,index)=><details key={faq.id} className="faq-item" open={index===0}><summary>{faq.question}<ChevronDown size={17}/></summary><p>{faq.answer}</p></details>)}</div></div></section>
}
