"use client";

import { useEffect,useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSupabase } from "@/lib/supabase";

type Project={id:string;title:string;category:string;summary:string;image_url:string;project_url:string};

export function WorkShowcase({limit}:{limit?:number}){
 const [projects,setProjects]=useState<Project[]>([]);
 const [loaded,setLoaded]=useState(false);
 useEffect(()=>{let active=true;getSupabase().from("pd_portfolio").select("id,title,category,summary,image_url,project_url").eq("is_published",true).order("sort_order").then(({data})=>{if(active&&data)setProjects(data as Project[]);if(active)setLoaded(true)}).then(undefined,()=>setLoaded(true));return()=>{active=false}},[]);
 if(loaded&&!projects.length)return <div className="work-empty">Selected projects will be added here as they are completed.</div>;
 return <div className="work-grid work-grid-expanded">{projects.slice(0,limit).map(project=><article className="work-card" key={project.id}><div className="work-art work-image-wrap">{project.image_url&&<img src={project.image_url} alt={project.title} loading="lazy"/>}</div><div className="work-caption"><div><small>{project.category}</small><h3>{project.title}</h3></div>{project.project_url&&<a href={project.project_url} target="_blank" rel="noreferrer" aria-label={`Open ${project.title}`}><ArrowUpRight color="#0879ed"/></a>}</div><p className="work-note">{project.summary}</p></article>)}{!loaded&&<div className="work-empty">Loading projects…</div>}</div>
}
