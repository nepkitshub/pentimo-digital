"use client";

import Link from "next/link";

type BrandProps = { light?: boolean; compact?: boolean };

export function Brand({ light = false, compact = false }: BrandProps) {
  return (
    <Link href="/" className={`brand ${light ? "brand-light" : ""} ${compact ? "brand-compact" : ""}`} aria-label="Pentimo Digital home">
      <svg className="brand-symbol" viewBox="0 0 96 96" role="img" aria-label="Pentimo mark">
        <defs>
          <linearGradient id="pentimo-blue" x1="12%" y1="92%" x2="88%" y2="8%">
            <stop offset="0%" stopColor="#0758e8" />
            <stop offset="52%" stopColor="#078bf7" />
            <stop offset="100%" stopColor="#05c4e8" />
          </linearGradient>
          <linearGradient id="pentimo-ribbon" x1="12%" y1="0%" x2="92%" y2="100%">
            <stop offset="0%" stopColor="#06c5e8" />
            <stop offset="100%" stopColor="#0753db" />
          </linearGradient>
        </defs>
        <path d="M19 75V25c0-5 4-9 9-9h30c17 0 28 10 28 25S75 66 58 66H43" fill="none" stroke="url(#pentimo-ribbon)" strokeWidth="14" strokeLinecap="square" strokeLinejoin="round" />
        <path d="M43 66 24 85" fill="none" stroke="url(#pentimo-blue)" strokeWidth="14" strokeLinecap="square" />
        <path d="M19 25h39c7 0 12 4 12 11s-5 11-12 11H43" fill="none" stroke="#08265f" strokeWidth="7" strokeLinecap="square" strokeLinejoin="round" opacity=".85" />
        <rect x="7" y="7" width="8" height="8" rx="2" fill="#08bce9" />
        <rect x="22" y="2" width="8" height="8" rx="2" fill="#0876ed" />
      </svg>
      <span className="brand-type">
        <strong>Pentimo</strong>
        <small> DIGITAL</small>
      </span>
    </Link>
  );
}
