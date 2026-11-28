"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Brand } from "@/components/Brand";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/work", label: "Our work" },
  { href: "/about", label: "About" },
  { href: "/services#pricing", label: "Pricing" },
  { href: "/#reviews", label: "Reviews" },
  { href: "/#faq", label: "FAQs" },
  { href: "/contact", label: "Contact" }
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Brand />
        <Link href="/contact" className="button button-small nav-cta">Start a project <ArrowUpRight size={15}/></Link>
        <button className={`menu-toggle ${open ? "is-open" : ""}`} aria-label={open ? "Close site menu" : "Open site menu"} aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(v => !v)}>
          {open ? <X size={21}/> : <Menu size={21}/>}
          <span>Menu</span>
        </button>
      </div>
      {open && <div className="site-menu-backdrop" onClick={() => setOpen(false)}>
        <nav id="site-menu" className="site-menu" aria-label="All website sections" onClick={event => event.stopPropagation()}>
          <div className="site-menu-head"><span>Explore Pentimo</span><button aria-label="Close menu" onClick={() => setOpen(false)}><X size={19}/></button></div>
          <div className="site-menu-links">{links.map(item => <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={pathname === item.href ? "active" : ""}>{item.label}<ChevronRight size={16}/></Link>)}</div>
          <Link className="site-menu-cta" href="/contact" onClick={() => setOpen(false)}>Let’s discuss your project <ArrowUpRight size={16}/></Link>
        </nav>
      </div>}
    </header>
  );
}
