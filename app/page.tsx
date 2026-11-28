import Link from "next/link";
import {ArrowUpRight} from "lucide-react";
import {HomeHero} from "@/components/HomeHero";
import {ServicesGrid} from "@/components/ServicesGrid";
import {WorkShowcase} from "@/components/WorkShowcase";
import {ReviewsSection} from "@/components/ReviewsSection";
import {FaqSection} from "@/components/FaqSection";

type Copy = Record<string,string>;

async function getSiteCopy():Promise<Copy>{
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)return {};
 try{
  const response=await fetch(`${url}/rest/v1/pd_site_settings?select=settings&id=eq.1`,{headers:{apikey:key,Authorization:`Bearer ${key}`},next:{revalidate:60}});
  if(!response.ok)return {};
  const rows=await response.json() as {settings?:Copy}[];
  return rows[0]?.settings||{};
 }catch{return {}}
}

const defaultSteps=[
 ["01","Discover","We learn about your goals, audience, and the challenge behind the brief."],
 ["02","Shape","We map the right approach, creative direction, and delivery milestones."],
 ["03","Create","Design and development move through focused feedback and refinement."],
 ["04","Launch","We prepare the handoff and help your new digital work go live."]
];

export default async function HomePage(){
 const copy=await getSiteCopy();
 const steps=defaultSteps.map(([number,title,description],index)=>[
  number,
  copy[`process_step_${index+1}_title`]||title,
  copy[`process_step_${index+1}_description`]||description
 ]);
 return <>
 <HomeHero/>
 <section className="section" id="services"><div className="container">
  <div className="section-head"><div><div className="section-kicker">{copy.services_kicker||"What we do"}</div><h2>{copy.services_heading||"One creative partner. More ways forward."}</h2></div><p>{copy.services_description||"From the first sketch to the final campaign, Pentimo Digital helps connect your brand, website, content, and online presence."}</p></div>
  <ServicesGrid limit={5}/><div className="section-link-row"><Link className="text-link" href="/services">Explore all services <ArrowUpRight size={16}/></Link></div>
 </div></section>
 <section className="section section-soft" id="work"><div className="container">
  <div className="section-head"><div><div className="section-kicker">{copy.work_kicker||"Selected projects"}</div><h2>{copy.work_heading||"Good work should make you look twice."}</h2></div><p>{copy.work_description||"Selected projects are added by our team as work is completed and approved for display."}</p></div>
  <WorkShowcase limit={3}/><div className="section-link-row"><Link className="text-link" href="/work">View all projects <ArrowUpRight size={16}/></Link></div>
 </div></section>
 <section className="partner-section"><div className="container partner-grid">
  <div className="partner-copy"><div className="eyebrow">{copy.partner_kicker||"Extended digital capabilities"}</div><h2>{copy.partner_heading||"From creating your presence to growing it online."}</h2><p>{copy.partner_description||"Pentimo Digital brings together website development, creative production, content planning, and online promotion under one team. We coordinate the digital work your business needs, keeping your brand, content, and campaigns aligned."}</p><div className="partner-tags"><span>{copy.partner_tag_1||"Social media"}</span><span>{copy.partner_tag_2||"Content planning"}</span><span>{copy.partner_tag_3||"Digital campaigns"}</span><span>{copy.partner_tag_4||"Online promotion"}</span></div><Link className="button button-primary" href="/services">Explore the full offering <ArrowUpRight size={16}/></Link></div>
  <div className="partner-photo-wrap"><img src="https://images.unsplash.com/photo-1759215524649-78b47fc790e0?auto=format&fit=crop&w=1400&q=82" alt="Online marketing planning" loading="lazy"/><div className="partner-photo-label"><span><strong>{copy.partner_image_title||"One connected digital team."}</strong><small>{copy.partner_image_caption||"Digital capabilities by Pentimo Digital"}</small></span></div></div>
 </div></section>
 <section className="section"><div className="container">
  <div className="section-head"><div><div className="section-kicker">{copy.process_kicker||"How we work"}</div><h2>{copy.process_heading||"Clear thinking. Thoughtful making."}</h2></div><p>{copy.process_description||"Good outcomes come from a process that keeps the goal visible and collaboration straightforward."}</p></div>
  <div className="process-grid">{steps.map(([number,title,description])=><div className="process-item" key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></div>)}</div>
 </div></section>
 <ReviewsSection heading={copy.reviews_heading} description={copy.reviews_description}/>
 <FaqSection heading={copy.faqs_heading} description={copy.faqs_description}/>
 <section className="cta-band"><div className="container cta-inner"><div><h2>{copy.home_cta_heading||"Have an idea worth moving forward?"}</h2><p>{copy.home_cta_description||"Let’s talk about what you’re building and how we can help."}</p></div><Link className="button" href="/contact">{copy.home_cta_button||"Tell us about it"} <ArrowUpRight size={17}/></Link></div></section>
 </>;
}
