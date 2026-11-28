import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata: Metadata = { title: "Our work", description: "Explore the kinds of creative and technology work Pentimo Digital can create." };

const concepts = [
  { image: "https://images.unsplash.com/photo-1652067871281-7b691554346a?auto=format&fit=crop&w=1600&q=82", alt: "Creative computer workspace for web design", tag: "CONCEPT DIRECTION / 01", title: "Web experiences", detail: "Interface and responsive website direction" },
  { image: "https://images.unsplash.com/photo-1716471330463-f475b00f0506?auto=format&fit=crop&w=1400&q=82", alt: "Colour swatches and brand design materials", tag: "CONCEPT DIRECTION / 02", title: "Visual identities", detail: "Brand systems and graphic direction" },
  { image: "https://images.unsplash.com/photo-1744686912094-5a25e7c329b6?auto=format&fit=crop&w=1400&q=82", alt: "Video-editing workstation and timeline", tag: "CONCEPT DIRECTION / 03", title: "Video & motion", detail: "Editing and visual storytelling" },
  { image: "https://images.unsplash.com/photo-1759215524649-78b47fc790e0?auto=format&fit=crop&w=1400&q=82", alt: "Online marketing and social media planning scene", tag: "CONCEPT DIRECTION / 04", title: "Online marketing", detail: "Content and campaign planning" },
  { image: "https://images.unsplash.com/photo-1778146476147-5f8d4bd03c79?auto=format&fit=crop&w=1400&q=82", alt: "Software development workstation", tag: "CONCEPT DIRECTION / 05", title: "Digital solutions", detail: "Technology and product thinking" }
];

export default function WorkPage() {
  return <><section className="page-hero"><div className="container"><div className="eyebrow">Ideas made visible</div><h1>Work that starts<br/><span className="gradient-text">with a possibility.</span></h1><p>This showcase uses illustrative references to show the areas we work across. These are not commissioned client projects or claims of completed work.</p></div></section>
    <section className="section"><div className="container"><div className="work-grid work-grid-expanded">{concepts.map((item,index)=><article className="work-card" key={item.title}><div className="work-art work-image-wrap"><img src={item.image} alt={item.alt} loading="lazy" decoding="async"/><span className="work-image-index">0{index+1}</span></div><div className="work-caption"><div><small>{item.tag}</small><h3>{item.title}</h3></div><ArrowUpRight color="#0879ed"/></div><p className="work-note">{item.detail} · Illustrative reference</p></article>)}</div>
    <div className="content-card" style={{marginTop:42}}><h2 style={{fontSize:25}}>Your project could be next.</h2><p>When approved client work is available, this page can grow into detailed case studies with the brief, process, and outcomes.</p><Link className="button" href="/contact">Discuss a project <ArrowUpRight size={16}/></Link></div></div></section></>;
}
