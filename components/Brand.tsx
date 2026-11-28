import Link from "next/link";

export function Brand({light=false}:{light?:boolean}){
 return <Link href="/" className={`brand ${light?"brand-light":""}`} aria-label="Pentimo Digital home">
  <span className="brand-image-frame">
   <img className="brand-full-logo" src="/pentimo-logo.webp" alt="Pentimo Digital" width="420" height="126" fetchPriority="high"/>
  </span>
 </Link>;
}
