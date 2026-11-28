"use client";

import Link from "next/link";

type BrandProps = { light?: boolean; compact?: boolean };

export function Brand({ light = false }: BrandProps) {
  return (
    <Link href="/" className={`brand ${light ? "brand-light" : ""}`} aria-label="Pentimo Digital home">
      <span className="brand-logo-frame"><img className="brand-logo" src="/pentimo-wordmark.jpg" alt="Pentimo Digital" width="338" height="90"/></span>
    </Link>
  );
}
