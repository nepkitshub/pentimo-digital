"use client";

import {useEffect,useState} from "react";
import {useParams} from "next/navigation";
import Link from "next/link";
import {ArrowLeft,ArrowUpRight,CheckCircle2,X} from "lucide-react";
import {getActiveServices, type PublicService} from "@/lib/site-data";
import {ContactForm} from "@/components/ContactForm";

type Service=PublicService;
type ServiceContent={title:string;summary:string;intro:string;image:string;whatWeDo:string[];deliverables:string[];goodFor:string;process:string[]};

const contentBySlug:Record<string,ServiceContent>={
 "web-development":{
  title:"Web Development",
  summary:"Custom websites and web applications for growing businesses.",
  intro:"We plan and build responsive digital experiences that help people understand your business, explore your services, and take the next step. From a focused business website to a more capable online platform, the structure and features are chosen around what your customers actually need.",
  image:"https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=1400",
  whatWeDo:["Business and company websites","Landing pages and campaign websites","Portfolio and personal websites","E-commerce and product catalogue websites","Custom web applications and dashboards","Website updates, performance and maintenance"],
  deliverables:["Responsive desktop, tablet and mobile layouts","Page structure and navigation planning","Contact forms and enquiry workflows","Content management options","Search-friendly page structure","Integrations scoped to your project"],
  goodFor:"Businesses launching online, replacing an outdated website, collecting enquiries, showcasing work, selling products, or moving a manual workflow online.",
  process:["Discuss goals, audience and required features","Plan the pages and user journey","Design and build the experience","Review, test and prepare the launch"]
 },
 "graphic-design":{
  title:"Graphic Design",
  summary:"Visual identities and creative assets that make brands recognizable.",
  intro:"We create visual systems that help your brand look consistent and communicate clearly. Whether you need a new identity or individual campaign designs, every piece is developed around your audience, message, platform and intended use.",
  image:"https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&q=80&w=1400",
  whatWeDo:["Logo design and logo variations","Complete brand identity and visual guidelines","Social media posts, stories and carousel designs","Promotional posters, flyers and banners","Brochures, business cards and stationery","Presentation, packaging and advertising creatives","Website graphics, icons and digital assets"],
  deliverables:["Primary logo and supporting variations where included","Brand colours and typography direction","Social media and campaign artwork","Print-ready layouts and digital exports","Editable source files where agreed in the project scope","Consistent layouts sized for the required platforms"],
  goodFor:"New businesses building a recognisable identity, established brands refreshing their visual style, and teams that need regular social, campaign, print or presentation designs.",
  process:["Understand your brand, audience and design purpose","Explore visual references and creative direction","Develop concepts and refine the selected route","Prepare final files for the agreed digital and print uses"]
 },
 "video-editing":{
  title:"Video Editing",
  summary:"Clear, engaging video content for digital platforms.",
  intro:"We turn raw footage and creative ideas into polished videos that are easier to watch and ready for their intended platform. Editing style, pacing, sound and graphics are selected to suit the message, audience and format.",
  image:"https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=1400",
  whatWeDo:["Short-form reels and social videos","Promotional and product videos","YouTube and longer-form editing","Cutting, pacing and scene arrangement","Captions, subtitles, titles and lower thirds","Colour correction, sound cleanup and motion graphics"],
  deliverables:["Edited video in the agreed aspect ratio and resolution","Platform-ready exports","Captions and title treatments where required","Music and sound treatment using appropriately supplied or licensed assets","Revision rounds agreed before production"],
  goodFor:"Businesses, creators and organisations that have footage or a video concept and need professional editing for social media, promotion, education or presentations.",
  process:["Confirm the audience, platform and video objective","Review footage, references and required assets","Edit the story, pacing, sound and visual treatment","Collect feedback and export final versions"]
 },
 "online-marketing":{
  title:"Online Marketing",
  summary:"Digital marketing and content coordination by Pentimo Digital.",
  intro:"Pentimo Digital connects your website and creative work with wider online promotion. We plan and coordinate campaign content, creative assets, and digital activity around your goals, with the scope and quotation confirmed before work begins.",
  image:"https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1400",
  whatWeDo:["Digital presence and campaign planning","Social media content coordination","Creative assets for online campaigns","Campaign landing page coordination","Content calendars and promotional planning","Campaign coordination by Pentimo Digital"],
  deliverables:["A clear campaign brief and objectives","Content and creative requirements","Agreed platform and audience plan","Campaign assets and coordination details","A clear campaign scope and quotation from Pentimo Digital"],
  goodFor:"Businesses that need their website, brand content and digital promotion to work together rather than as disconnected activities.",
  process:["Understand the audience and campaign goal","Confirm the campaign scope, platforms, and responsibilities","Coordinate content, creative and website requirements","Review agreed campaign materials and next steps"]
 },
 "digital-solutions":{
  title:"Digital Solutions",
  summary:"Practical technology and integrations for everyday workflows.",
  intro:"We look at the practical technology behind your day-to-day work and identify opportunities to simplify it. This can include connecting existing tools, automating repeat tasks, or planning a custom digital feature when an off-the-shelf solution is not enough.",
  image:"https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=1400",
  whatWeDo:["Workflow and task automation planning","Third-party service and API integrations","Business dashboards and internal tools","Forms, data collection and reporting workflows","Technical consultation and solution planning","Improvements to existing digital products"],
  deliverables:["A scoped technical recommendation","Integration and workflow outline","Custom functionality where agreed","Testing and handover notes","Documentation for the delivered solution"],
  goodFor:"Teams that repeat manual tasks, work across disconnected tools, need better visibility of information, or have a specific business process that technology could improve.",
  process:["Map the current process and pain points","Identify a practical solution and constraints","Build or configure the agreed workflow","Test with real usage scenarios and hand over"]
 }
};

function fallbackService(slug:string):Service|null {
 const detail=contentBySlug[slug];
 if(!detail)return null;
 return {
  id:slug,slug,title:detail.title,summary:detail.summary,description:detail.intro,
  image_url:detail.image,starting_price:null,maximum_price:null,currency:"NPR",
  price_note:"Custom quotation based on your requirements",sort_order:0
 };
}

export default function ServiceDetailPage(){
 const params=useParams<{slug:string}>();
 const slug=String(params.slug||"");
 const [loading,setLoading]=useState(true);
 const [service,setService]=useState<Service|null>(()=>fallbackService(slug));
 const [enquiryOpen,setEnquiryOpen]=useState(false);
 const detail:ServiceContent|undefined=service?contentBySlug[slug]?{
  ...contentBySlug[slug],
  title:service.title,
  summary:service.summary||contentBySlug[slug].summary,
  intro:service.description||contentBySlug[slug].intro,
  image:service.image_url||contentBySlug[slug].image
 }:{
  title:service.title,
  summary:service.summary||("A tailored "+service.title.toLowerCase()+" service."),
  intro:service.description||service.summary||("We scope "+service.title.toLowerCase()+" around your goals, requirements and the outcomes you need."),
  image:service.image_url||"",
  whatWeDo:["Planning and direction shaped around your requirements","A project scope built around your goals","Practical recommendations for the right deliverables","Coordinated review and refinement"],
  deliverables:["A written outline of the agreed scope","The files, assets or functionality agreed for the project","Clear review and revision expectations","A final handover appropriate to the work"],
  goodFor:"People and teams who need "+service.title.toLowerCase()+" shaped around a specific business or creative goal.",
  process:["Understand your goals and requirements","Confirm the scope and deliverables","Create and review the agreed work","Prepare the final delivery and handover"]
 }:undefined;

 useEffect(()=>{
  let active=true;
  const fallback=contentBySlug[slug];
  setEnquiryOpen(false);
  setLoading(true);
  setService(fallback?{
   id:slug,slug,title:fallback.title,summary:fallback.summary,description:fallback.intro,
   image_url:fallback.image,starting_price:null,maximum_price:null,currency:"NPR",
   price_note:"Custom quotation based on your requirements",sort_order:0
  }:null);
  if(!slug){setLoading(false);return()=>{active=false};}
  getActiveServices().then(items=>{
   if(!active)return;
   const row=items.find(item=>item.slug===slug);
   if(row)setService(row);
   else if(!fallback)setService(null);
   setLoading(false);
  });
  return()=>{active=false};
 },[slug]);

 if(loading&&!service)return <section className="section"><div className="container"><p>Loading service details…</p></div></section>;
 if(!detail||!service)return <section className="section"><div className="container"><h1>Service not found</h1><Link href="/services">Back to all services</Link></div></section>;

 return <>
  <section className="page-hero service-detail-hero">
   <div className="container">
    <Link className="back-link" href="/services"><ArrowLeft size={15}/> All services</Link>
    <div className="eyebrow">Pentimo Digital service</div>
    <h1>{detail.title.split(" ")[0]}<br/><span className="gradient-text">{detail.title.split(" ").slice(1).join(" ")}</span></h1>
    <p>{detail.summary}</p>
   </div>
  </section>
  <section className="section">
   <div className="container service-single-layout">
    <div className="service-single-image"><img src={service.image_url||detail.image} alt={detail.title} loading="eager" decoding="async"/></div>
    <div className="service-single-copy">
     <div className="section-kicker">About this service</div>
     <h2>Built around what you need.</h2>
     <p>{detail.intro}</p>
     <div className="service-detail-price"><small>Project estimate</small><strong>{service.starting_price!==null&&service.maximum_price!==null?service.currency+" "+Number(service.starting_price).toLocaleString("en-IN")+"–"+Number(service.maximum_price).toLocaleString("en-IN"):service.starting_price!==null?"From "+service.currency+" "+Number(service.starting_price).toLocaleString("en-IN"):"Custom quotation"}</strong><span>{service.price_note||"A clear quote is prepared after reviewing the project scope."}</span></div>
     <div className="service-detail-cta">
      <button className="button button-primary" type="button" onClick={()=>setEnquiryOpen(true)}>Discuss this service <ArrowUpRight size={16}/></button>
      <Link className="button" href="/work">See our work <ArrowUpRight size={16}/></Link>
     </div>
    </div>
   </div>
  </section>
  <section className="section section-soft">
   <div className="container">
    <div className="section-head"><div><div className="section-kicker">What we do</div><h2>How we can help with {detail.title.toLowerCase()}.</h2></div><p>{detail.intro}</p></div>
    <div className="service-detail-list">{detail.whatWeDo.map(item=><div key={item}><CheckCircle2 size={17} color="#0781ed"/><span>{item}</span></div>)}</div>
   </div>
  </section>
  <section className="section">
   <div className="container">
    <div className="section-head"><div><div className="section-kicker">What you can expect</div><h2>Clear deliverables.<br/><span className="gradient-text">A considered process.</span></h2></div><p>{detail.goodFor}</p></div>
    <div className="service-detail-blocks">
     <article className="service-detail-block"><h3>Typical deliverables</h3><div className="service-detail-list">{detail.deliverables.map(item=><div key={item}><CheckCircle2 size={16} color="#0781ed"/><span>{item}</span></div>)}</div></article>
     <article className="service-detail-block"><h3>How we work</h3><div className="service-detail-list">{detail.process.map((item,index)=><div key={item}><CheckCircle2 size={16} color="#0781ed"/><span><strong>{index+1}.</strong> {item}</span></div>)}</div></article>
    </div>
    <div className="service-detail-cta"><button className="button button-primary" type="button" onClick={()=>setEnquiryOpen(true)}>Discuss this service <ArrowUpRight size={16}/></button></div>
   </div>
  </section>
  {enquiryOpen&&<div className="modal-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setEnquiryOpen(false)}}>
   <section className="service-enquiry-modal" role="dialog" aria-modal="true" aria-labelledby="service-enquiry-title">
    <button className="modal-close" type="button" aria-label="Close enquiry form" onClick={()=>setEnquiryOpen(false)}><X size={19}/></button>
    <div className="section-kicker">Project enquiry</div>
    <h2 id="service-enquiry-title">Let’s discuss {detail.title.toLowerCase()}.</h2>
    <p className="review-modal-intro">The service is already selected. Share your contact details and a few project notes so we can follow up with relevant questions.</p>
    <ContactForm initialService={service.title}/>
   </section>
  </div>}
 </>;
}
