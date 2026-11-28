"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, BadgeCheck } from "lucide-react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";

type Service = { id: string; title: string; summary: string; starting_price: number | null; currency: string; price_note: string };

export function PricingSection() {
  const [services, setServices] = useState<Service[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    try {
      getSupabase().from("pd_services").select("id,title,summary,starting_price,currency,price_note")
        .eq("is_active", true).order("sort_order", { ascending: true })
        .then(({ data, error }) => {
          if (active && !error && data) setServices(data as Service[]);
          if (active) setLoaded(true);
        });
    } catch {
      setLoaded(true);
    }
    return () => { active = false; };
  }, []);

  return <section className="section pricing-section" id="pricing">
    <div className="container">
      <div className="section-head">
        <div><div className="section-kicker">Transparent project planning</div><h2>Know what shapes<br/><span className="gradient-text">your project cost.</span></h2></div>
        <p>Project pricing depends on scope, deliverables, timeline, and integrations. We confirm a written quotation before work begins.</p>
      </div>
      <div className="pricing-grid">
        {services.map(service => <article className="pricing-card" key={service.id}>
          <span className="pricing-check"><BadgeCheck size={18}/></span>
          <h3>{service.title}</h3>
          <p>{service.summary}</p>
          <div className="price-value">{service.starting_price !== null ? <><small>Starting from</small><strong>{service.currency} {Number(service.starting_price).toLocaleString("en-IN")}</strong></> : <><strong>Custom quote</strong><small>{service.price_note}</small></>}</div>
          <Link href={`/contact?service=${encodeURIComponent(service.title)}`} className="pricing-link">Discuss this service <ArrowUpRight size={15}/></Link>
        </article>)}
        {!loaded && <div className="review-empty">Loading service pricing…</div>}
        {loaded && services.length === 0 && <div className="review-empty">Service pricing will appear here once it is available.</div>}
      </div>
      <p className="pricing-note">No hidden package prices are shown. Ask for a tailored estimate after sharing your requirements.</p>
    </div>
  </section>;
}
