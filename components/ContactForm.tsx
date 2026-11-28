"use client";

import {useState,type FormEvent} from "react";
import {Send} from "lucide-react";
import {getSupabase} from "@/lib/supabase";

type ContactFormProps={initialService?:string};

const serviceOptions=[
 "Web Development",
 "Graphic Design",
 "Video Editing",
 "Online Marketing",
 "Digital Solutions",
 "Something else"
];

export function ContactForm({initialService=""}:ContactFormProps){
 const [status,setStatus]=useState("");
 const [state,setState]=useState<"idle"|"success"|"error">("idle");
 const [sending,setSending]=useState(false);

 async function handleSubmit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  setSending(true);setStatus("");
  const form=event.currentTarget;
  const data=new FormData(form);
  if(String(data.get("company_website")||"").trim()){
   setState("success");setStatus("Thank you — your enquiry has been received.");setSending(false);form.reset();return;
  }
  try{
   const {error}=await getSupabase().from("pd_enquiries").insert({
    name:String(data.get("name")||"").trim(),
    email:String(data.get("email")||"").trim(),
    phone:String(data.get("phone")||"").trim(),
    service:String(data.get("service")||"").trim(),
    budget:String(data.get("budget")||"").trim(),
    message:String(data.get("message")||"").trim()
   });
   if(error)throw error;
   try {
    await fetch("/api/contact",{
     method:"POST",headers:{"Content-Type":"application/json"},
     body:JSON.stringify({
      name:String(data.get("name")||"").trim(),
      email:String(data.get("email")||"").trim(),
      phone:String(data.get("phone")||"").trim(),
      service:String(data.get("service")||"").trim(),
      budget:String(data.get("budget")||"").trim(),
      message:String(data.get("message")||"").trim()
     })
    });
   } catch {
    // The database submission remains successful when an email notification is unavailable.
   }
   setState("success");
   setStatus("Thank you — your project enquiry has been received. Our team will review the details and get back to you.");
   form.reset();
  }catch(error){
   setState("error");setStatus(error instanceof Error?error.message:"Something went wrong. Please try again.");
  }finally{setSending(false)}
 }

 return <form className="contact-form" onSubmit={handleSubmit}>
  <div className="content-grid">
   <div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" required maxLength={100} autoComplete="name" placeholder="Full name"/></div>
   <div className="field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com"/></div>
  </div>
  <div className="content-grid">
   <div className="field"><label htmlFor="phone">Contact number</label><input id="phone" name="phone" type="tel" required maxLength={30} autoComplete="tel" inputMode="tel" placeholder="+977 98XXXXXXXX"/></div>
   <div className="field"><label htmlFor="service">Service you’re interested in</label><select id="service" name="service" defaultValue={initialService}><option value="">Select a service</option>{[...serviceOptions,...(initialService&&!serviceOptions.some(item=>item.toLowerCase()===initialService.toLowerCase())?[initialService]:[])].map(item=><option key={item} value={item}>{item}</option>)}</select></div>
  </div>
  <div className="field"><label htmlFor="budget">Estimated budget <span>(optional)</span></label><select id="budget" name="budget" defaultValue=""><option value="">Not decided yet</option><option>Under NPR 10,000</option><option>NPR 10,000–25,000</option><option>NPR 25,000–50,000</option><option>NPR 50,000–100,000</option><option>Above NPR 100,000</option><option>Prefer to discuss</option></select></div>
  <div className="field"><label htmlFor="message">Project details</label><textarea id="message" name="message" required minLength={10} maxLength={4000} rows={6} placeholder="Tell us what you want to create, who it is for, the pages or design items you need, features, references, preferred style, deadline, and anything else that will help us understand your project…"/></div>
  <div className="contact-honeypot" aria-hidden="true"><label htmlFor="company-website">Company website</label><input id="company-website" name="company_website" tabIndex={-1} autoComplete="off"/></div>
  <button className="button button-primary" type="submit" disabled={sending}>{sending?"Sending…":"Send enquiry"} <Send size={16}/></button>
  <p className="form-status" data-state={state} aria-live="polite">{status}</p>
  <small className="contact-form-note">We’ll use these details only to follow up about your project. Please do not include passwords or confidential account information.</small>
 </form>;
}
