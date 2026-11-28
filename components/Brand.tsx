"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSiteSettings } from "@/lib/site-data";

const DEFAULT_LOGO = "/pentimo-logo.webp";

export function Brand({ light = false }: { light?: boolean }) {
  const [logo, setLogo] = useState(DEFAULT_LOGO);
  useEffect(() => {
    let active = true;
    getSiteSettings().then((settings) => {
      const candidate = settings.logo_full_url?.trim();
      const safe = Boolean(candidate && (/^https?:\/\//i.test(candidate) || candidate.startsWith("/")));
      if (active && safe && candidate) setLogo(candidate);
    });
    return () => { active = false; };
  }, []);

  return (
    <Link href="/" className={`brand ${light ? "brand-light" : ""}`} aria-label="Pentimo Digital home">
      <span className="brand-image-frame">
        <img className="brand-full-logo" src={logo} alt="Pentimo Digital" width="420" height="126" fetchPriority="high" decoding="async" />
      </span>
    </Link>
  );
}
