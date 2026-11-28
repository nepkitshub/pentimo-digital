"use client";

import { useEffect, useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { getSiteSettings, type SiteSettings } from "@/lib/site-data";

export function ContactDetails() {
  const [settings, setSettings] = useState<SiteSettings>({});
  useEffect(() => {
    let active = true;
    getSiteSettings().then((data) => { if (active) setSettings(data); });
    return () => { active = false; };
  }, []);

  return (
    <div className="contact-details">
      {settings.contact_email && <a href={"mailto:" + settings.contact_email}><Mail size={17} />{settings.contact_email}</a>}
      {settings.contact_phone && <a href={"tel:" + settings.contact_phone.replace(/[^+\d]/g, "")}><Phone size={17} />{settings.contact_phone}</a>}
      {settings.contact_address && <span><MapPin size={17} />{settings.contact_address}</span>}
    </div>
  );
}
