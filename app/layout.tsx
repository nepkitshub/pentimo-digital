import type {Metadata} from "next";
import "@/app/globals.css";
import {SiteShell} from "@/components/SiteShell";

export async function generateMetadata():Promise<Metadata>{
 let title="Pentimo Digital — Ideas into impact";
 let description="Web development, graphic design, video editing and connected digital services.";
 try{
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(url&&key){const response=await fetch(`${url}/rest/v1/pd_site_settings?select=settings&id=eq.1`,{headers:{apikey:key,Authorization:`Bearer ${key}`},next:{revalidate:60}});if(response.ok){const rows=await response.json() as {settings?:Record<string,string>}[];title=rows[0]?.settings?.seo_title||title;description=rows[0]?.settings?.seo_description||description;}}
 }catch{}
 return {title:{default:title,template:"%s | Pentimo Digital"},description,applicationName:"Pentimo Digital"};
}

export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><SiteShell>{children}</SiteShell></body></html>}
