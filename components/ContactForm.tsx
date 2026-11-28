"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { getSupabase } from "@/lib/supabase";

export function ContactForm() {
  const [status, setStatus] = useState("");
  const [state, setState] = useState<"idle" | "success" | "error">("idle");
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true); setStatus("");
    const form = event.currentTarget;
    const data = new FormData(form);
    if (String(data.get("company_website") || "").trim()) { setState("success"); setStatus("Thanks — your enquiry has been received."); setSending(false); form.reset(); return; }
    try {
      const { error } = await getSupabase().from("pd_enquiries").insert({
        name: String(data.get("name") || "").trim(),
        email: String(data.get("email") || "").trim(),
        service: String(data.get("service") || "").trim(),
        budget: String(data.get("budget") || "").trim(),
        message: String(data.get("message") || "").trim()
      });
      if (error) throw error;
      setState("success"); setStatus("Thank you — your project enquiry has been received. The Pentimo team can now review your message."); form.reset();
    } catch (error) {
      setState("error");
      setStatus(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally { setSending(false); }
  }

  return <form className="contact-form" onSubmit={handleSubmit}>
    <div className="content-grid">
      <div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" required maxLength={100} autoComplete="name" placeholder="Name"/></div>
      <div className="field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com"/></div>
    </div>
    <div className="content-grid">
      <div className="field"><label htmlFor="service">What do you need?</label><select id="service" name="service" defaultValue=""><option value="">Select a service</option><option>Web development</option><option>Graphic design</option><option>Video editing</option><option>Online marketing</option><option>Digital solutions</option><option>Something else</option></select></div>
      <div className="field"><label htmlFor="budget">Estimated budget <span>(optional)</span></label><select id="budget" name="budget" defaultValue=""><option value="">Not decided yet</option><option>Under NPR 10,000</option><option>NPR 10,000–25,000</option><option>NPR 25,000–50,000</option><option>NPR 50,000–100,000</option><option>Above NPR 100,000</option><option>Prefer to discuss</option></select></div>
    </div>
    <div className="field"><label htmlFor="message">Tell us about your project</label><textarea id="message" name="message" required minLength={10} maxLength={4000} placeholder="A little about your idea, goals, deliverables, and timeline…"/></div>
    <div className="contact-honeypot" aria-hidden="true"><label htmlFor="company-website">Company website</label><input id="company-website" name="company_website" tabIndex={-1} autoComplete="off"/></div>
    <button className="button button-primary" type="submit" disabled={sending}>{sending ? "Sending…" : "Send enquiry"} <Send size={16}/></button>
    <p className="form-status" data-state={state} aria-live="polite">{status}</p>
    <small className="contact-form-note">Your details are used to respond to this enquiry. Please do not include passwords or confidential account information.</small>
  </form>;
}
