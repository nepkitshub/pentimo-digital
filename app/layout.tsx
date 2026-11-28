import type {Metadata} from "next";
import type {ReactNode} from "react";
import "@/app/globals.css";
import {SiteShell} from "@/components/SiteShell";

const siteUrl=process.env.NEXT_PUBLIC_SITE_URL||"https://pentimo-digital-nepkits-hub.vercel.app";

export const metadata:Metadata={
 metadataBase:new URL(siteUrl),
 title:{default:"Pentimo Digital — Ideas into impact",template:"%s | Pentimo Digital"},
 description:"Web development, graphic design, video editing and connected digital services.",
 applicationName:"Pentimo Digital",
 openGraph:{
  type:"website",siteName:"Pentimo Digital",
  title:"Pentimo Digital — Ideas into impact",
  description:"Web development, graphic design, video editing and connected digital services.",
  url:siteUrl,
  images:[{url:"/pentimo-logo.webp",width:420,height:126,alt:"Pentimo Digital"}]
 },
 twitter:{
  card:"summary_large_image",title:"Pentimo Digital — Ideas into impact",
  description:"Web development, graphic design, video editing and connected digital services.",
  images:["/pentimo-logo.webp"]
 }
};

export default function RootLayout({children}:{children:ReactNode}){
 return <html lang="en"><body><SiteShell>{children}</SiteShell></body></html>;
}
