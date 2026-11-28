import Link from "next/link";
import {ArrowUpRight} from "lucide-react";
import {HomeHero} from "@/components/HomeHero";
import {ServicesGrid} from "@/components/ServicesGrid";
import {WorkShowcase} from "@/components/WorkShowcase";
import {ReviewsSection} from "@/components/ReviewsSection";
import {FaqSection} from "@/components/FaqSection";

const steps=[["01","Discover","We learn about your goals, audience, and the challenge behind the brief."],["02","Shape","We map the right approach, creative direction, and delivery milestones."],["03","Create","Design and development move through focused feedback and refinement."],["04","Launch","We prepare the handoff and help your new digital work go live."]];

export default function HomePage(){return <>
 <HomeHero/>
 <section className="section" id="services"><div className="container"><div className="section-head"><div><div className="section-kicker">What we do</div><h2>One creative partner.<br/><span className="gradient-text">More ways forward.</span></h2></div><p>From the first sketch to the final campaign, Pentimo Digital helps connect your brand, website, content, and online presence.</p></div><ServicesGrid limit={5}/><div className="section-link-row"><Link className="text-link" href="/services">Explore all services <ArrowUpRight size={16}/></Link></div></div></section>
 <section className="section section-soft" id="work"><div className="container"><div className="section-head"><div><div className="section-kicker">Selected projects</div><h2>Good work should<br/>make you <span className="gradient-text">look twice.</span></h2></div><p>Selected projects are added by our team as work is completed and approved for display.</p></div><WorkShowcase limit={3}/><div className="section-link-row"><Link className="text-link" href="/work">View all projects <ArrowUpRight size={16}/></Link></div></div></section>
 <section className="partner-section"><div className="container partner-grid"><div className="partner-copy"><div className="eyebrow">Extended digital capability</div><h2>From creating your presence to <span className="gradient-text">growing it online.</span></h2><p>Through our sister-company partnership, we can coordinate online marketing requirements alongside your website and creative work. One connected approach keeps your message, content, and campaigns aligned.</p><div className="partner-tags"><span>Social media</span><span>Content planning</span><span>Digital campaigns</span><span>Online promotion</span></div><Link className="button button-primary" href="/services">Explore the full offering <ArrowUpRight size={16}/></Link></div><div className="partner-photo-wrap"><img src="https://images.unsplash.com/photo-1759215524649-78b47fc790e0?auto=format&fit=crop&w=1400&q=82" alt="Online marketing planning" loading="lazy"/><div className="partner-photo-label"><span><strong>Marketing, connected.</strong><small>Coordinated with our sister-company partner</small></span></div></div></div></section>
 <section className="section"><div className="container"><div className="section-head"><div><div className="section-kicker">How we work</div><h2>Clear thinking.<br/><span className="gradient-text">Thoughtful making.</span></h2></div><p>Good outcomes come from a process that keeps the goal visible and collaboration straightforward.</p></div><div className="process-grid">{steps.map(([n,t,d])=><div className="process-item" key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></div>)}</div></div></section>
 <ReviewsSection/>
 <FaqSection/>
 <section className="cta-band"><div className="container cta-inner"><div><h2>Have an idea worth moving forward?</h2><p>Let’s talk about what you’re building and how we can help.</p></div><Link className="button" href="/contact">Tell us about it <ArrowUpRight size={17}/></Link></div></section>
 </>}
