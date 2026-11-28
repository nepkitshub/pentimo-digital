"use client";

import Link from "next/link";

type BrandProps = { light?: boolean; compact?: boolean };

export function Brand({ light = false, compact = false }: BrandProps) {
  return (
    <Link href="/" className={`brand ${light ? "brand-light" : ""} ${compact ? "brand-compact" : ""}`} aria-label="Pentimo Digital home">
      <img className="brand-symbol" src="/pentimo-mark.webp" alt="" width="44" height="40" />
      <span className="brand-type">
        <strong>Pentimo</strong>
        <small>DIGITAL</small>
      </span>
    </Link>
  );
}
