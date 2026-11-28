"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Send, Star, X } from "lucide-react";
import { getSupabase } from "@/lib/supabase";

export function ReviewsSection({heading,description}:{heading?:string;description?:string}) {
  const [open,setOpen]=useState(false);
  const [sending,setSending]=useState(false);
  const [status,setStatus]=useState("");
  const [state,setState]=useState<"idle"|"success"|"error">("idle");
  const [rating,setRating]=useState(5);
  useEffect(()=>{ if(!open) return; const old=document.body.style.overflow; document.body.style.overflow="hidden"; return ()=>{document.body.style.overflow=old}; },[open]);

  async function submitReview(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSending(true); setStatus("");
    const form=event.currentTarget; const data=new FormData(form);
    try {
      const {error}=await getSupabase().from("pd_reviews").insert({
        name:String(data.get("name")||"").trim(),
        company_role:String(data.get("company_role")||"").trim(),
        rating,
        message:String(data.get("message")||"").trim()
      });
      if(error) throw error;
      setState("success"); setStatus("Thank you. Your review has been sent for approval."); form.reset(); setRating(5);
    } catch(error) {
      setState("error"); setStatus(error instanceof Error ? error.message : "We could not submit your review. Please try again.");
    } finally { setSending(false); }
  }

  return <section className="section reviews-section" id="reviews">
    <div className="container review-cta-inner">
      <div><div className="section-kicker">Your experience matters</div><h2 className="editable-section-heading">{heading||"Worked with us?\nReview Pentimo."}</h2><p>{description||"Share feedback about your experience with our team."}</p></div>
      <button className="button button-primary review-open-button" type="button" onClick={()=>{setOpen(true);setStatus("");setState("idle")}}>Review us <Star size={16}/></button>
    </div>
    {open && <div className="modal-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setOpen(false)}}>
      <section className="review-modal" role="dialog" aria-modal="true" aria-labelledby="review-modal-title">
        <button className="modal-close" type="button" onClick={()=>setOpen(false)} aria-label="Close review form"><X size={19}/></button>
        <div className="section-kicker">Pentimo Digital</div><h2 id="review-modal-title">Review us</h2><p className="review-modal-intro">Tell us how your project went. Reviews are checked by our team before they appear on the website.</p>
        <form className="review-form" onSubmit={submitReview}>
          <div className="field"><label htmlFor="review-name">Your name</label><input id="review-name" name="name" autoComplete="name" required maxLength={80} placeholder="Name"/></div>
          <div className="field"><label htmlFor="review-role">Company or role <span>(optional)</span></label><input id="review-role" name="company_role" maxLength={100} placeholder="Company or role"/></div>
          <div className="field"><label>Your rating</label><div className="rating-picker" role="radiogroup" aria-label="Choose a rating">{[1,2,3,4,5].map(value=><button key={value} type="button" role="radio" aria-checked={rating===value} aria-label={`${value} stars`} onClick={()=>setRating(value)}><Star size={25} fill={value<=rating?"currentColor":"none"}/></button>)}</div></div>
          <div className="field"><label htmlFor="review-message">Your feedback</label><textarea id="review-message" name="message" required minLength={10} maxLength={1200} placeholder="Share your experience…"/></div>
          <button className="button button-primary" type="submit" disabled={sending}>{sending?"Submitting…":"Send review"} <Send size={16}/></button>
          <p className="form-status" data-state={state} aria-live="polite">{status}</p>
        </form>
      </section>
    </div>}
  </section>;
}
