"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, BadgeCheck } from "lucide-react";
import Link from "next/link";
import {getActiveServices} from "@/lib/site-data";

type Service = { id: string; title: string; summary: string; starting_price: number | null; maximum_price:number|null; currency: string; price_note: string };

function displayPrice(service:Service){
  const min=service.starting_price;
  const max=service.maximum_price;
  const currency=service.currency||"NPR";
  if(min!==null&&max!==null)return `${currency} ${Number(min).toLocaleString("en-IN")}–${Number(max).toLocaleString("en-IN")}`;
  if(min!==null)return `From ${currency} ${Number(min).toLocaleString("en-IN")}`;
  return "Custom quote";
}

export function PricingSection() {
  const [services, setServices] = useState<Service[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active=true;
    getActiveServices().then(data=>{
      if(active)setServices(data);
      if(active)setLoaded(true);
    });
    return()=>{active=false};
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
          <div className="price-value">
            <small>{service.starting_price!==null&&service.maximum_price!==null?"Estimated project range":service.starting_price!==null?"Starting from":"Pricing approach"}</small>
            <strong>{displayPrice(service)}</strong>
            <small>{service.price_note||"Final pricing is confirmed after reviewing the project scope."}</small>
          </div>
          <Link href={`/contact?service=${encodeURIComponent(service.title)}`} className="pricing-link">Discuss this service <ArrowUpRight size={15}/></Link>
        </article>)}
        {!loaded && <div className="review-empty">Loading service pricing…</div>}
        {loaded && services.length === 0 && <div className="review-empty">Service pricing will appear here once it is available.</div>}
      </div>
      <p className="pricing-note">Prices are indicative. A confirmed quotation is shared after the project requirements are understood.</p>
    </div>
  </section>;
}
