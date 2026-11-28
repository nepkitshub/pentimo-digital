"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, MessageSquareQuote, Send, Star } from "lucide-react";
import { getSupabase } from "@/lib/supabase";

type Review = { id: string; name: string; company_role: string; rating: number; message: string; created_at: string };

export function ReviewsSection() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  const [formState, setFormState] = useState<"idle" | "success" | "error">("idle");

  useEffect(() => {
    let active = true;
    try {
      getSupabase().from("pd_reviews").select("id,name,company_role,rating,message,created_at")
        .eq("is_published", true).order("created_at", { ascending: false }).limit(6)
        .then(({ data, error }) => {
          if (!active) return;
          if (!error && data) setReviews(data as Review[]);
          setLoading(false);
        });
    } catch {
      setLoading(false);
    }
    return () => { active = false; };
  }, []);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true); setStatus("");
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const { error } = await getSupabase().from("pd_reviews").insert({
        name: String(data.get("name") || "").trim(),
        company_role: String(data.get("company_role") || "").trim(),
        rating: Number(data.get("rating")),
        message: String(data.get("message") || "").trim()
      });
      if (error) throw error;
      setFormState("success");
      setStatus("Thank you. Your review has been submitted and will appear after it is reviewed.");
      form.reset();
    } catch (error) {
      setFormState("error");
      setStatus(error instanceof Error ? error.message : "We could not submit your review. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return <section className="section reviews-section" id="reviews">
    <div className="container">
      <div className="section-head">
        <div><div className="section-kicker">04 / Client feedback</div><h2>Good work is built<br /><span className="gradient-text">on good conversations.</span></h2></div>
        <p>Have we worked together? Share your experience. Reviews are checked before they are displayed publicly.</p>
      </div>
      <div className="reviews-layout">
        <div className="reviews-list">
          {loading && <div className="review-empty">Loading feedback…</div>}
          {!loading && reviews.length === 0 && <div className="review-empty"><MessageSquareQuote size={28}/><h3>Client feedback will appear here.</h3><p>There are no published reviews yet. We do not display placeholder testimonials.</p></div>}
          {reviews.map(review => <article className="review-card" key={review.id}>
            <div className="review-stars" aria-label={review.rating + " out of 5 stars"}>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={15} fill={i < review.rating ? "currentColor" : "none"} />)}</div>
            <p>“{review.message}”</p>
            <div className="review-person"><strong>{review.name}</strong>{review.company_role && <span>{review.company_role}</span>}</div>
          </article>)}
          {!loading && reviews.length > 0 && <div className="review-footnote">Showing approved client feedback only.</div>}
        </div>
        <form className="review-form" onSubmit={submitReview}>
          <div className="section-kicker">Leave a review</div>
          <h3>Tell us about your experience.</h3>
          <div className="field"><label htmlFor="review-name">Your name</label><input id="review-name" name="name" required maxLength={80} placeholder="Name"/></div>
          <div className="field"><label htmlFor="review-role">Company or role <span>(optional)</span></label><input id="review-role" name="company_role" maxLength={100} placeholder="Business or role"/></div>
          <div className="field"><label htmlFor="review-rating">Your rating</label><select id="review-rating" name="rating" defaultValue="5"><option value="5">5 — Excellent</option><option value="4">4 — Very good</option><option value="3">3 — Good</option><option value="2">2 — Fair</option><option value="1">1 — Needs improvement</option></select></div>
          <div className="field"><label htmlFor="review-message">Your feedback</label><textarea id="review-message" name="message" required minLength={10} maxLength={1200} placeholder="What did you work on together? How was the experience?"/></div>
          <button className="button button-primary" type="submit" disabled={sending}>{sending ? "Submitting…" : "Submit review"} <Send size={16}/></button>
          <p className="form-status" data-state={formState} aria-live="polite">{status}</p>
          <small className="review-privacy">Your review is not published automatically. The Pentimo team reviews submissions first.</small>
        </form>
      </div>
    </div>
  </section>;
}
