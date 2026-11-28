import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Code2, Palette, Clapperboard, Cpu, CheckCircle2, Megaphone } from "lucide-react";
import { PricingSection } from "@/components/PricingSection";

export const metadata: Metadata = { title: "Services", description: "Web development, graphic design, video editing, online marketing through a sister-company partnership, and digital technology services from Pentimo Digital." };

const items = [
  { icon: Code2, number: "01", title: "Web development", intro: "Digital foundations built around the people who use them.", image: "https://images.unsplash.com/photo-1652067871281-7b691554346a?auto=format&fit=crop&w=1300&q=82", alt: "Creative web design workspace and computer", points: ["Business and portfolio websites", "Responsive landing pages", "E-commerce experiences", "Website refreshes and maintenance"] },
  { icon: Palette, number: "02", title: "Graphic design", intro: "A consistent visual language that gives your brand a recognizable presence.", image: "https://images.unsplash.com/photo-1716471330463-f475b00f0506?auto=format&fit=crop&w=1300&q=82", alt: "Colour cards and graphic design planning desk", points: ["Brand identity and logo systems", "Social media design", "Marketing and campaign creatives", "Print-ready design assets"] },
  { icon: Clapperboard, number: "03", title: "Video editing", intro: "Clear, engaging stories shaped for the screens where your audience spends time.", image: "https://images.unsplash.com/photo-1744686912094-5a25e7c329b6?auto=format&fit=crop&w=1300&q=82", alt: "Professional video editor at a post-production workstation", points: ["Short-form and social video", "Promotional and brand videos", "Editing, titles, and motion graphics", "Content repurposing"] },
  { icon: Megaphone, number: "04", title: "Online marketing", intro: "We work with our sister company to coordinate online marketing as part of a wider digital plan.", image: "https://images.unsplash.com/photo-1759215524649-78b47fc790e0?auto=format&fit=crop&w=1300&q=82", alt: "Social media planning and marketing on a laptop", partner: true, points: ["Social media strategy and management", "Content calendars and campaign planning", "Online advertising and promotion", "Brand communication and digital visibility"] },
  { icon: Cpu, number: "05", title: "Digital solutions", intro: "Useful technology that makes everyday digital work simpler.", image: "https://images.unsplash.com/photo-1778146476147-5f8d4bd03c79?auto=format&fit=crop&w=1300&q=82", alt: "Blue-toned software development workstation", points: ["Workflow and tool integrations", "Digital setup and consultation", "Automation concepts", "Technical support and guidance"] }
];

export default function ServicesPage() {
  return <>
    <section className="page-hero"><div className="container"><div className="eyebrow">What we can create together</div><h1>Creative thinking.<br/><span className="gradient-text">Practical technology.</span></h1><p>A connected range of digital services, shaped around your goals instead of a one-size-fits-all package.</p></div></section>
    <section className="section"><div className="container"><div className="service-detail-grid">{items.map(({icon:Icon,number,title,intro,image,alt,points,partner})=><article className="service-detail-card" key={number}>
      <div className="service-detail-image"><img src={image} alt={alt} loading="lazy" decoding="async"/><span>{number}</span></div>
      <div className="service-detail-content"><div className="service-detail-heading"><span className="service-icon"><Icon size={23}/></span><div><span className="section-kicker">{partner ? "PARTNER-ENABLED SERVICE" : "OUR SERVICE"}</span><h2>{title}</h2></div></div><p>{intro}</p><div className="service-detail-points">{points.map(point=><div key={point}><CheckCircle2 size={16} color="#0781ed"/>{point}</div>)}</div></div>
    </article>)}</div>
    <div className="partner-note"><div className="section-kicker">One connected experience</div><h2>Creative, technical, and marketing work that moves in the same direction.</h2><p>When a project needs online marketing, we coordinate with our sister-company partner so the website, visuals, content, and promotion can be planned together. The scope is shaped around your business and brief.</p></div>
    </div></section>
    <PricingSection/>
    <section className="cta-band"><div className="container cta-inner"><div><h2>Not sure what your project needs?</h2><p>Share the challenge. We’ll help shape a sensible starting point.</p></div><Link className="button" href="/contact">Start a conversation <ArrowUpRight size={16}/></Link></div></section>
  </>;
}
