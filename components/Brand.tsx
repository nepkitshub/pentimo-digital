"use client";

import Link from "next/link";

type BrandProps = { light?: boolean; compact?: boolean };

export function Brand({ light = false }: BrandProps) {
  return (
    <Link href="/" className={`brand ${light ? "brand-light" : ""}`} aria-label="Pentimo Digital home">
      <span className="brand-lockup">
        <img
          className="brand-logo-mark"
          src="/pentimo-mark.webp?v=2"
          alt=""
          aria-hidden="true"
          width="44"
          height="38"
          loading="eager"
          decoding="sync"
        />
        <span className="brand-wordmark-frame">
          <img
            className="brand-logo-wordmark"
            src="/pentimo-wordmark.jpg?v=2"
            alt="Pentimo Digital"
            width="338"
            height="90"
            loading="eager"
            decoding="sync"
          />
        </span>
      </span>
    </Link>
  );
}
