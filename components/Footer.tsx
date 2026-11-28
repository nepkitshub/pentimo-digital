import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand } from "@/components/Brand";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div>
          <Brand light />
          <p className="footer-note">Design with purpose. Build with precision. Create what’s next.</p>
        </div>
        <div className="footer-links">
          <div><span className="footer-label">EXPLORE</span><Link href="/services">Services</Link><Link href="/work">Our work</Link><Link href="/about">About us</Link></div>
          <div><span className="footer-label">START HERE</span><Link href="/contact">Start a project <ArrowUpRight size={14} /></Link><a href="mailto:">Company email to be added</a></div>
        </div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Pentimo Digital. All rights reserved.</span><span>Built for ideas in motion.</span></div>
    </footer>
  );
}
