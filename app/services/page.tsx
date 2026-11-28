import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Code2, Palette, Clapperboard, Cpu, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = { title: "Services", description: "Web development, graphic design, video editing, and digital technology services from Pentimo Digital." };

const items = [
  { icon: Code2, number: "01", title: "Web development", intro: "Digital foundations built around the people who use them.", points: ["Business and portfolio websites", "Responsive landing pages", "E-commerce experiences", "Website refreshes and maintenance"] },
  { icon: Palette, number: "02", title: "Graphic design", intro: "A consistent visual language that gives your brand a recognizable presence.", points: ["Brand identity and logo systems", "Social media design", "Marketing and campaign creatives", "Print-ready design assets"] },
  { icon: Clapperboard, number: "03", title: "Video editing", intro: "Clear, engaging stories shaped for the screens where your audience spends time.", points: ["Short-form and social video", "Promotional and brand videos", "Editing, titles, and motion graphics", "Content repurposing"] },
  { icon: Cpu, number: "04", title: "Digital solutions", intro: "Useful technology that makes everyday digital work simpler.", points: ["Workflow and tool integrations", "Digital setup and consultation", "Automation concepts", "Technical support and guidance"] }
];

export default function ServicesPage() {
  return <><section className="page-hero"><div className="container"><div className="eyebrow">What we can create together</div><h1>Creative thinking.<br/><span className="gradient-text">Practical technology.</span></h1><p>A connected range of digital services, shaped around your goals instead of a one-size-fits-all package.</p></div></section>
    <section className="section"><div className="container" style={{display:"grid",gap:18}}>{items.map(({icon:Icon,number,title,intro,points})=><article className="content-card" key={number}><div style={{display:"flex",alignItems:"center",gap:16}}><span className="service-icon"><Icon size={24}/></span><span className="section-kicker">{number} / SERVICE</span></div><h2 style={{fontSize:28,marginBottom:5}}>{title}</h2><p>{intro}</p><div className="content-grid">{points.map(point=><div key={point} style={{display:"flex",alignItems:"center",gap:10,fontSize:14,color:"#3a4a64"}}><CheckCircle2 size={16} color="#0781ed"/>{point}</div>)}</div></article>)}</div></section>
    <section className="cta-band"><div className="container cta-inner"><div><h2>Not sure what your project needs?</h2><p>Share the challenge. We’ll help shape a sensible starting point.</p></div><Link className="button" href="/contact">Start a conversation <ArrowUpRight size={16}/></Link></div></section></>;
}
