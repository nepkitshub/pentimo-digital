import Link from "next/link";
import { ArrowRight, ArrowUpRight, Code2, Palette, Clapperboard, Cpu, Sparkles, Layers, Compass, Rocket, MessageCircle } from "lucide-react";

const services = [
  { icon: Code2, number: "01", title: "Web development", body: "Fast, responsive websites and digital products that turn a first visit into a meaningful next step." },
  { icon: Palette, number: "02", title: "Graphic design", body: "Distinctive visual identities and design assets that make your brand easier to recognize." },
  { icon: Clapperboard, number: "03", title: "Video editing", body: "Purposeful edits, motion, and short-form content that make your message move." },
  { icon: Cpu, number: "04", title: "Digital solutions", body: "Practical technology, integrations, and digital support that connect the pieces." }
];

const steps = [
  ["01", "Discover", "We learn about your goals, audience, and the challenge behind the brief."],
  ["02", "Shape", "We map the right approach, creative direction, and delivery milestones."],
  ["03", "Create", "Design and development move through focused feedback and refinement."],
  ["04", "Launch", "We prepare the handoff and help your new digital work go live."]
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <div className="eyebrow">Creative technology studio</div>
            <h1>Ideas deserve<br /><span className="gradient-text">better digital.</span></h1>
            <p>We bring design, technology, and storytelling together to build digital experiences that help your business move forward.</p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/contact">Start a project <ArrowUpRight size={17} /></Link>
              <Link className="button button-outline" href="/services">Explore our services <ArrowRight size={16} /></Link>
            </div>
            <div className="hero-meta"><span>WEB DEVELOPMENT</span><i /><span>GRAPHIC DESIGN</span><i /><span>VIDEO & TECHNOLOGY</span></div>
          </div>
          <div className="hero-visual" aria-label="Pentimo Digital creative technology visual">
            <div className="visual-glow" /><div className="visual-ring" />
            <div className="brand-orb"><svg className="brand-symbol" viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="hero-grad" x1="0" y1="1" x2="1" y2="0"><stop stopColor="#0758e8"/><stop offset="1" stopColor="#06c4e8"/></linearGradient></defs><path d="M19 75V25c0-5 4-9 9-9h30c17 0 28 10 28 25S75 66 58 66H43" fill="none" stroke="url(#hero-grad)" strokeWidth="14" strokeLinecap="square"/><path d="M43 66 24 85" fill="none" stroke="#0879f9" strokeWidth="14" strokeLinecap="square"/><rect x="7" y="7" width="8" height="8" rx="2" fill="#08c4e8"/><rect x="22" y="2" width="8" height="8" rx="2" fill="#0879f9"/></svg></div>
            <div className="float-card float-one"><span className="float-icon"><Code2 size={17}/></span><span><strong>Digital experiences</strong><small>Designed to work beautifully</small></span></div>
            <div className="float-card float-two"><span className="float-icon"><Palette size={17}/></span><span><strong>Creative direction</strong><small>Made to be remembered</small></span></div>
            <div className="float-card float-three"><span className="float-icon"><Sparkles size={17}/></span><span><strong>Ideas into impact</strong><small>One thoughtful step at a time</small></span></div>
          </div>
        </div>
        <div className="hero-scroll">SCROLL TO EXPLORE</div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div><div className="section-kicker">01 / What we do</div><h2>One creative partner.<br /><span className="gradient-text">More ways forward.</span></h2></div>
            <p>From the first sketch to the final screen, Pentimo Digital helps turn business ideas into useful, memorable digital experiences.</p>
          </div>
          <div className="service-grid">
            {services.map(({icon: Icon, number, title, body}) => <Link href="/services" className="service-card" key={number}>
              <span className="service-number">{number}</span><span className="service-icon"><Icon size={23}/></span><h3>{title}</h3><p>{body}</p><span className="card-arrow"><ArrowUpRight size={18}/></span>
            </Link>)}
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <div className="section-head">
            <div><div className="section-kicker">02 / The possibilities</div><h2>Good work should<br />make you <span className="gradient-text">look twice.</span></h2></div>
            <p>A glimpse at the kinds of digital experiences we can create. These are concept directions, not client case studies.</p>
          </div>
          <div className="work-grid">
            <article className="work-card"><div className="work-art work-art-web"><div className="browser"><div className="browser-top"><i/><i/><i/></div><div className="browser-body"><small>BUILT FOR WHAT’S NEXT</small><b>A clearer kind<br/>of commerce.</b><div className="browser-block"/><div className="browser-shot"/></div></div></div><div className="work-caption"><div><small>CONCEPT DIRECTION / 01</small><h3>Web experiences</h3></div><ArrowUpRight color="#0879ed"/></div><p className="work-note">Interface concept · Responsive design</p></article>
            <article className="work-card"><div className="work-art work-art-brand"><div className="brand-study">P<span className="gradient-text">.</span></div></div><div className="work-caption"><div><small>CONCEPT DIRECTION / 02</small><h3>Visual identities</h3></div><ArrowUpRight color="#0879ed"/></div><p className="work-note">Brand concept · Visual language</p></article>
            <article className="work-card"><div className="work-art work-art-motion"><div className="motion-shape"/><div className="motion-caption">FRAME YOUR STORY.</div></div><div className="work-caption"><div><small>CONCEPT DIRECTION / 03</small><h3>Video & motion</h3></div><ArrowUpRight color="#0879ed"/></div><p className="work-note">Motion concept · Content direction</p></article>
          </div>
          <div style={{marginTop:28}}><Link className="button" href="/work">View work showcase <ArrowUpRight size={16}/></Link></div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head"><div><div className="section-kicker">03 / How we work</div><h2>Clear thinking.<br /><span className="gradient-text">Thoughtful making.</span></h2></div><p>Good outcomes come from a process that keeps the goal visible and the collaboration straightforward.</p></div>
          <div className="process-grid">{steps.map(([number,title,body])=><div className="process-item" key={number}><span>{number} / THE PROCESS</span><h3>{title}</h3><p>{body}</p></div>)}</div>
        </div>
      </section>

      <section className="cta-band"><div className="container cta-inner"><div><h2>Have an idea worth moving forward?</h2><p>Let’s talk about what you’re building and how we can help.</p></div><Link className="button" href="/contact">Tell us about it <ArrowUpRight size={17}/></Link></div></section>
    </>
  );
}
