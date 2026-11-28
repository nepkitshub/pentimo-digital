import Link from "next/link";
import {ArrowUpRight} from "lucide-react";
import {ServicesGrid} from "@/components/ServicesGrid";
import {PricingSection} from "@/components/PricingSection";

export function ServicesListing(){
 return <><section className="page-hero"><div className="container"><div className="eyebrow">What we can create together</div><h1>Creative thinking.<br/><span className="gradient-text">Practical technology.</span></h1><p>Choose a service to see what it includes and how we can shape it around your goals.</p></div></section>
 <section className="section"><div className="container"><ServicesGrid/></div></section>
 <PricingSection/>
 <section className="cta-band"><div className="container cta-inner"><div><h2>Not sure what your project needs?</h2><p>Share the challenge. We’ll help shape a sensible starting point.</p></div><Link className="button" href="/contact">Start a conversation <ArrowUpRight size={16}/></Link></div></section></>
}
