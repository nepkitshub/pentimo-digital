"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {ArrowUpRight,Menu,X,ChevronRight} from "lucide-react";
import {useEffect,useRef,useState} from "react";
import {Brand} from "@/components/Brand";

const desktopLinks=[
 {href:"/",label:"Home"},
 {href:"/services",label:"Services"},
 {href:"/work",label:"Our Work"},
 {href:"/about",label:"About"},
 {href:"/contact",label:"Contact"}
];
const menuLinks=[
 ...desktopLinks,
 {href:"/services#pricing",label:"Pricing"},
 {href:"/#reviews",label:"Reviews"},
 {href:"/#faq",label:"FAQs"}
];

export function Header(){
 const pathname=usePathname();
 const [open,setOpen]=useState(false);
 const menuButtonRef=useRef<HTMLButtonElement>(null);
 useEffect(()=>{setOpen(false)},[pathname]);
 useEffect(()=>{
  if(!open)return;
  const previousOverflow=document.body.style.overflow;
  document.body.style.overflow="hidden";
  const closeOnEscape=(event:KeyboardEvent)=>{
   if(event.key==="Escape"){
    setOpen(false);
    menuButtonRef.current?.focus();
   }
  };
  document.addEventListener("keydown",closeOnEscape);
  document.querySelector<HTMLAnchorElement>("#site-menu a")?.focus();
  return ()=>{
   document.body.style.overflow=previousOverflow;
   document.removeEventListener("keydown",closeOnEscape);
  };
 },[open]);
 return <>
  <header className="site-header">
  <div className="nav-wrap">
   <Brand/>
   <nav className="nav-links" aria-label="Primary navigation">
    {desktopLinks.map(item=><Link key={item.href} href={item.href} className={pathname===item.href||(item.href!=="/"&&pathname.startsWith(item.href))?"active":""}>{item.label}</Link>)}
   </nav>
   <Link href="/contact" className="button button-small nav-cta">Start a project <ArrowUpRight size={15}/></Link>
   <button ref={menuButtonRef} className={`menu-toggle ${open?"is-open":""}`} type="button" aria-label={open?"Close section menu":"Open section menu"} aria-expanded={open} aria-controls="site-menu" onClick={()=>setOpen(v=>!v)}>
    {open?<X size={23} strokeWidth={2}/>:<Menu size={25} strokeWidth={2}/>}<span className="menu-toggle-label">{open?"Close":"Menu"}</span>
   </button>
  </div>
 </header>
  {open&&<div className="site-menu-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setOpen(false)}}>
   <nav id="site-menu" className="site-menu" aria-label="All website sections" onClick={event=>event.stopPropagation()}>
    <div className="site-menu-head"><span>Explore Pentimo</span><button type="button" aria-label="Close menu" onClick={()=>setOpen(false)}><X size={19}/></button></div>
    <div className="site-menu-links">{menuLinks.map(item=><Link key={item.href} href={item.href} aria-current={pathname===item.href?"page":undefined} onClick={()=>setOpen(false)}>{item.label}<ChevronRight size={16}/></Link>)}</div>
    <Link className="site-menu-cta" href="/contact" onClick={()=>setOpen(false)}>Let’s discuss your project <ArrowUpRight size={16}/></Link>
   </nav>
  </div>}
 </>;
}
