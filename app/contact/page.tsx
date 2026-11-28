import type {Metadata} from "next";
import {ContactForm} from "@/components/ContactForm";
import {ContactDetails} from "@/components/ContactDetails";

export const metadata:Metadata={title:"Contact",description:"Start a project conversation with Pentimo Digital."};

export default async function ContactPage({searchParams}:{searchParams:Promise<{service?:string}>}){
 const params=await searchParams;
 const requestedService=(params.service||"").trim();
 const validServices=["Web Development","Graphic Design","Video Editing","Online Marketing","Digital Solutions"];
 const initialService=validServices.find(item=>item.toLowerCase()===requestedService.toLowerCase())||"";
 return <>
  <section className="page-hero"><div className="container"><div className="eyebrow">Start a conversation</div><h1>Tell us what<br/><span className="gradient-text">you have in mind.</span></h1><p>Share a little about your project. We can work out the right next step together.</p></div></section>
  <section className="section"><div className="container contact-layout">
   <div><div className="section-kicker">Let’s get started</div><h2 className="contact-title">A good project begins with a clear conversation.</h2><p className="contact-description">Tell us what you are trying to create, improve, or solve. We’ll use your brief to understand the scope and possible next steps.</p><ContactDetails/></div>
   <ContactForm initialService={initialService}/>
  </div></section>
 </>;
}
