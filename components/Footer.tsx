"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Facebook, Instagram, Linkedin, MessageCircle, Music2 } from "lucide-react";
import { Brand } from "@/components/Brand";
import { getSupabase } from "@/lib/supabase";

type Settings = Record<string,string>;

const socials = [
  { key:"facebook_url", label:"Facebook", Icon:Facebook },
  { key:"instagram_url", label:"Instagram", Icon:Instagram },
  { key:"tiktok_url", label:"TikTok", Icon:Music2 },
  { key:"linkedin_url", label:"LinkedIn", Icon:Linkedin },
  { key:"whatsapp_url", label:"WhatsApp", Icon:MessageCircle }
];

export function Footer() {
  const [settings,setSettings] = useState<Settings>({});
  useEffect(() => {
    let active=true;
    getSupabase().from("pd_site_settings").select("settings").eq("id",1).maybeSingle()
      .then(({data}) => { if(active && data?.settings) setSettings(data.settings as Settings); })
      .then(undefined,() => undefined);
    return () => { active=false; };
  }, []);
  const activeSocials=socials.filter(item => /^https?:\/\//i.test(settings[item.key] || ""));
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand-column">
          <Brand light />
          <p className="footer-note">{settings.footer_tagline || "Design with purpose. Build with precision. Create what’s next."}</p>
          {activeSocials.length>0 && <div className="footer-socials" aria-label="Social media">{activeSocials.map(({key,label,Icon})=><a key={key} href={settings[key]} target="_blank" rel="noreferrer" aria-label={label} title={label}><Icon size={17}/></a>)}</div>}
          {(settings.contact_email || settings.contact_phone) && <div className="footer-contact-links">{settings.contact_email && <a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a>}{settings.contact_phone && <a href={`tel:${settings.contact_phone.replace(/[^+\d]/g,"")}`}>{settings.contact_phone}</a>}</div>}
        </div>
        <div className="footer-links">
          <div><span className="footer-label">EXPLORE</span><Link href="/services">Services</Link><Link href="/work">Our work</Link><Link href="/about">About us</Link><Link href="/services#pricing">Pricing</Link></div>
          <div><span className="footer-label">GET IN TOUCH</span><Link href="/contact">Contact us <ArrowUpRight size={14}/></Link><Link href="/#reviews">Review us</Link><Link href="/#faq">FAQs</Link><Link href="/admin">Admin portal</Link></div>
        </div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Pentimo Digital. All rights reserved.</span><span>Ideas into impact.</span></div>
    </footer>
  );
}
