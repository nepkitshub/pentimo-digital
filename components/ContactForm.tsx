"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";

export function ContactForm() {
  const [status, setStatus] = useState("");
  const [state, setState] = useState<"idle"|"success"|"error">("idle");
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true); setStatus("");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const result = await response.json() as { message?: string };
      if (!response.ok) throw new Error(result.message || "Your message could not be sent.");
      setState("success"); setStatus("Thanks — your project enquiry has been received."); form.reset();
    } catch (error) {
      setState("error"); setStatus(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally { setSending(false); }
  }

  return <form className="contact-form" onSubmit={handleSubmit}>
    <div className="content-grid">
      <div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" required autoComplete="name" placeholder="Name"/></div>
      <div className="field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com"/></div>
    </div>
    <div className="field"><label htmlFor="service">What do you need?</label><select id="service" name="service" defaultValue=""><option value="" disabled>Select a service</option><option>Web development</option><option>Graphic design</option><option>Video editing</option><option>Digital solutions</option><option>Something else</option></select></div>
    <div className="field"><label htmlFor="message">Tell us about your project</label><textarea id="message" name="message" required minLength={10} placeholder="A little about your idea, goals, and timeline..."/></div>
    <button className="button button-primary" type="submit" disabled={sending}>{sending ? "Sending..." : "Send enquiry"} <Send size={16}/></button>
    <p className="form-status" data-state={state} aria-live="polite">{status}</p>
  </form>;
}
