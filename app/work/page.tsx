import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata: Metadata = { title: "Our work", description: "Explore concept directions for the kinds of digital work Pentimo Digital can create." };

export default function WorkPage() {
  return <><section className="page-hero"><div className="container"><div className="eyebrow">Ideas made visible</div><h1>Work that starts<br/><span className="gradient-text">with a possibility.</span></h1><p>This showcase presents creative directions and sample treatments. It is not a list of commissioned client projects.</p></div></section>
    <section className="section"><div className="container"><div className="work-grid"><article className="work-card"><div className="work-art work-art-web"><div className="browser"><div className="browser-top"><i/><i/><i/></div><div className="browser-body"><small>BUILT FOR WHAT’S NEXT</small><b>A clearer kind<br/>of commerce.</b><div className="browser-block"/><div className="browser-shot"/></div></div></div><div className="work-caption"><div><small>CONCEPT DIRECTION / 01</small><h3>Web experiences</h3></div><ArrowUpRight color="#0879ed"/></div><p className="work-note">Interface concept · Responsive design</p></article>
    <article className="work-card"><div className="work-art work-art-brand"><div className="brand-study">P<span className="gradient-text">.</span></div></div><div className="work-caption"><div><small>CONCEPT DIRECTION / 02</small><h3>Visual identities</h3></div><ArrowUpRight color="#0879ed"/></div><p className="work-note">Brand concept · Visual language</p></article>
    <article className="work-card"><div className="work-art work-art-motion"><div className="motion-shape"/><div className="motion-caption">FRAME YOUR STORY.</div></div><div className="work-caption"><div><small>CONCEPT DIRECTION / 03</small><h3>Video & motion</h3></div><ArrowUpRight color="#0879ed"/></div><p className="work-note">Motion concept · Content direction</p></article></div>
    <div className="content-card" style={{marginTop:42}}><h2 style={{fontSize:25}}>Your project could be next.</h2><p>When approved client work is available, this page can grow into detailed case studies with the brief, process, and outcomes.</p><Link className="button" href="/contact">Discuss a project <ArrowUpRight size={16}/></Link></div></div></section></>;
}
