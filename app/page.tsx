import Link from "next/link";
import { ArrowRight, ArrowUpRight, Code2, Palette, Clapperboard, Cpu, Sparkles, Megaphone } from "lucide-react";

const services = [
  { icon: Code2, number: "01", title: "Web development", body: "Responsive websites and digital products that turn a first visit into a meaningful next step.", image: "https://images.unsplash.com/photo-1652067871281-7b691554346a?auto=format&fit=crop&w=1200&q=82", alt: "Creative web design workspace with a computer and design tools" },
  { icon: Palette, number: "02", title: "Graphic design", body: "Distinctive visual identities and design assets that make your brand easier to recognize.", image: "https://images.unsplash.com/photo-1716471330463-f475b00f0506?auto=format&fit=crop&w=1200&q=82", alt: "Colour swatches and a designer's sketchbook on a creative desk" },
  { icon: Clapperboard, number: "03", title: "Video editing", body: "Purposeful edits, motion, and short-form content that make your message move.", image: "https://images.unsplash.com/photo-1744686912094-5a25e7c329b6?auto=format&fit=crop&w=1200&q=82", alt: "Video editor working at a professional post-production workstation" },
  { icon: Megaphone, number: "04", title: "Online marketing", body: "A connected online presence, coordinated with our sister-company marketing partner.", image: "https://images.unsplash.com/photo-1759215524649-78b47fc790e0?auto=format&fit=crop&w=1200&q=82", alt: "Social media planning and online marketing work on a laptop" },
  { icon: Cpu, number: "05", title: "Digital solutions", body: "Practical technology, integrations, and digital support that connect the pieces.", image: "https://images.unsplash.com/photo-1778146476147-5f8d4bd03c79?auto=format&fit=crop&w=1200&q=82", alt: "Blue-toned laptop workstation showing software code" }
];

const steps = [
  ["01", "Discover", "We learn about your goals, audience, and the challenge behind the brief."],
  ["02", "Shape", "We map the right approach, creative direction, and delivery milestones."],
  ["03", "Create", "Design and development move through focused feedback and refinement."],
  ["04", "Launch", "We prepare the handoff and help your new digital work go live."]
];

const projectImages = [
  { image: "https://images.unsplash.com/photo-1652067871281-7b691554346a?auto=format&fit=crop&w=1500&q=82", alt: "Web design workspace", label: "WEB DEVELOPMENT", title: "Digital experiences", note: "Website and interface direction" },
  { image: "https://images.unsplash.com/photo-1716471330463-f475b00f0506?auto=format&fit=crop&w=1200&q=82", alt: "Colour palette and graphic design materials", label: "GRAPHIC DESIGN", title: "Visual identities", note: "Brand and creative direction" },
  { image: "https://images.unsplash.com/photo-1744686912094-5a25e7c329b6?auto=format&fit=crop&w=1200&q=82", alt: "Video editing workstation and timeline", label: "VIDEO EDITING", title: "Video & motion", note: "Post-production and storytelling" }
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <div className="eyebrow">Creative technology & digital growth</div>
            <h1>Ideas deserve<br /><span className="gradient-text">better digital.</span></h1>
            <p>We bring design, technology, video, and online marketing together to help your business show up consistently, connect with people, and move forward.</p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/contact">Start a project <ArrowUpRight size={17} /></Link>
              <Link className="button button-outline" href="/services">Explore our services <ArrowRight size={16} /></Link>
            </div>
            <div className="hero-meta"><span>WEB DEVELOPMENT</span><i /><span>CREATIVE DESIGN</span><i /><span>ONLINE MARKETING</span></div>
          </div>
          <div className="hero-visual" aria-label="Pentimo Digital creative technology workspace">
            <div className="hero-photo-frame">
              <img className="hero-photo" src="https://images.unsplash.com/photo-1778146476147-5f8d4bd03c79?auto=format&fit=crop&w=1600&q=85" alt="Modern blue-lit software development workstation" fetchPriority="high" />
              <div className="hero-photo-shade" />
              <div className="hero-photo-caption"><span>ONE CONNECTED DIGITAL PARTNER</span><strong>Design. Build.<br/>Grow.</strong></div>
            </div>
            <div className="float-card float-one"><span className="float-icon"><Code2 size={17}/></span><span><strong>Digital experiences</strong><small>Built around your goals</small></span></div>
            <div className="float-card float-two"><span className="float-icon"><Palette size={17}/></span><span><strong>Creative direction</strong><small>Made to be remembered</small></span></div>
            <div className="float-card float-three"><span className="float-icon"><Sparkles size={17}/></span><span><strong>Connected growth</strong><small>Creative + online marketing</small></span></div>
          </div>
        </div>
        <div className="hero-scroll">SCROLL TO EXPLORE</div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div><div className="section-kicker">01 / What we do</div><h2>One creative partner.<br /><span className="gradient-text">More ways forward.</span></h2></div>
            <p>From the first sketch to the final campaign, Pentimo Digital helps connect your brand, website, content, and online presence.</p>
          </div>
          <div className="service-grid">
            {services.map(({icon: Icon, number, title, body, image, alt}) => <Link href="/services" className="service-card" key={number}>
              <div className="service-card-media"><img src={image} alt={alt} loading="lazy" decoding="async"/><span className="service-number">{number}</span></div>
              <div className="service-card-body"><span className="service-icon"><Icon size={21}/></span><h3>{title}</h3><p>{body}</p><span className="card-arrow"><ArrowUpRight size={18}/></span></div>
            </Link>)}
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <div className="section-head">
            <div><div className="section-kicker">02 / The possibilities</div><h2>Good work should<br />make you <span className="gradient-text">look twice.</span></h2></div>
            <p>A glimpse at the creative disciplines we work across. These are illustrative visual references, not commissioned client case studies.</p>
          </div>
          <div className="work-grid">
            {projectImages.map((project, index) => <article className="work-card" key={project.title}>
              <div className="work-art work-image-wrap"><img src={project.image} alt={project.alt} loading="lazy" decoding="async"/><span className="work-image-index">0{index + 1}</span></div>
              <div className="work-caption"><div><small>{project.label}</small><h3>{project.title}</h3></div><ArrowUpRight color="#0879ed"/></div>
              <p className="work-note">{project.note} · Illustrative reference</p>
            </article>)}
          </div>
          <div style={{marginTop:28}}><Link className="button" href="/work">View work showcase <ArrowUpRight size={16}/></Link></div>
        </div>
      </section>

      <section className="partner-section">
        <div className="container partner-grid">
          <div className="partner-copy">
            <div className="eyebrow">Extended digital capability</div>
            <h2>From creating your presence to <span className="gradient-text">growing it online.</span></h2>
            <p>Through our sister-company partnership, we can coordinate your wider online marketing requirements alongside your website and creative work. One connected approach helps keep your message, content, and campaigns aligned.</p>
            <div className="partner-tags"><span>Social media</span><span>Content planning</span><span>Digital campaigns</span><span>Online promotion</span></div>
            <Link className="button button-primary" href="/services">Explore the full offering <ArrowUpRight size={16}/></Link>
          </div>
          <div className="partner-photo-wrap"><img src="https://images.unsplash.com/photo-1759215524649-78b47fc790e0?auto=format&fit=crop&w=1400&q=82" alt="Online marketing and social media planning on a laptop" loading="lazy" decoding="async"/><div className="partner-photo-label"><Megaphone size={18}/><span><strong>Marketing, connected.</strong><small>Delivered through our sister-company partnership</small></span></div></div>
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
