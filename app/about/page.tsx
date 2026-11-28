import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Compass, Layers, MessageCircle, Rocket, Handshake } from "lucide-react";

export const metadata: Metadata = { title: "About", description: "Learn about Pentimo Digital's creative, technology-led, and partner-enabled approach." };

const values = [
  { icon: Compass, title: "Clarity before complexity", text: "We start by understanding the real need, then choose the simplest useful path forward." },
  { icon: Layers, title: "Design and technology together", text: "The experience should look considered, work reliably, and make sense as one whole." },
  { icon: MessageCircle, title: "Straightforward collaboration", text: "Clear communication and useful feedback keep the process moving." },
  { icon: Rocket, title: "Built to move forward", text: "We focus on practical outcomes that can grow with your business." }
];

export default function AboutPage() {
  return <><section className="page-hero"><div className="container"><div className="eyebrow">A little about Pentimo</div><h1>Technology with<br/><span className="gradient-text">a creative point of view.</span></h1><p>Pentimo Digital brings digital craft and creative thinking together to help people and businesses present ideas, communicate clearly, and build with confidence.</p></div></section>
    <section className="section"><div className="container"><div className="section-head"><div><div className="section-kicker">Our approach</div><h2>Thoughtful work.<br/><span className="gradient-text">Useful outcomes.</span></h2></div><p>We believe good digital work is more than appearance. It should solve a real problem, make the message clearer, and be easy for people to use.</p></div>
    <div className="content-grid">{values.map(({icon:Icon,title,text})=><article className="content-card" key={title}><span className="service-icon"><Icon size={23}/></span><h3>{title}</h3><p>{text}</p></article>)}</div>
    <div className="about-partner">
      <div className="about-partner-image"><img src="https://images.unsplash.com/photo-1759215524649-78b47fc790e0?auto=format&fit=crop&w=1200&q=82" alt="Social media and online marketing planning on a laptop" loading="lazy" decoding="async"/></div>
      <div className="about-partner-copy"><span className="service-icon"><Handshake size={23}/></span><div className="section-kicker">A wider digital team</div><h2>More connected support for your business.</h2><p>Our sister-company partnership allows us to coordinate online marketing requirements alongside creative and technical delivery. That means your website, brand visuals, content, and online promotion can be considered as parts of one connected plan.</p><Link className="text-link" href="/services">See how our services connect <ArrowUpRight size={16}/></Link></div>
    </div>
    <div className="content-card" style={{marginTop:22,background:"#f5f8fc"}}><div className="section-kicker">Company profile</div><h2 style={{fontSize:27}}>Pentimo Digital</h2><p>Creative technology and digital services. Company location, registration details, team profiles, sister-company name, and official contact channels can be added here once confirmed.</p></div>
    </div></section><section className="cta-band"><div className="container cta-inner"><div><h2>Let’s make something meaningful.</h2><p>Start with a conversation about your goals.</p></div><Link className="button" href="/contact">Get in touch <ArrowUpRight size={16}/></Link></div></section></>;
}
