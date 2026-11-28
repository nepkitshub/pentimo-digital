import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = { title: "Contact", description: "Start a project conversation with Pentimo Digital." };

export default function ContactPage() {
  return <><section className="page-hero"><div className="container"><div className="eyebrow">Start a conversation</div><h1>Tell us what<br/><span className="gradient-text">you have in mind.</span></h1><p>Share a little about your project. We can work out the right next step together.</p></div></section>
    <section className="section"><div className="container contact-layout"><div><div className="section-kicker">Let’s get started</div><h2 style={{fontFamily:"Manrope",fontSize:34,lineHeight:1.15,letterSpacing:-1.6}}>A good project begins with a clear conversation.</h2><p style={{color:"#64718a",lineHeight:1.9}}>Tell us what you are trying to create, improve, or solve. We’ll use your brief to understand the scope and possible next steps.</p><div className="content-card" style={{marginTop:28}}><h3 style={{marginTop:0}}>Before you submit</h3><p>Include the service you are interested in, the goal you want to achieve, and any useful deadline or reference. Company contact details will be added once officially confirmed.</p></div></div><ContactForm/></div></section></>;
}
