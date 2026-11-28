import type {MetadataRoute} from "next";

const siteUrl=process.env.NEXT_PUBLIC_SITE_URL||"https://pentimo-digital-nepkits-hub.vercel.app";

export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const now=new Date();
 const pages:MetadataRoute.Sitemap=[
  {url:siteUrl,lastModified:now,changeFrequency:"weekly",priority:1},
  {url:siteUrl+"/services",lastModified:now,changeFrequency:"weekly",priority:0.9},
  {url:siteUrl+"/work",lastModified:now,changeFrequency:"monthly",priority:0.7},
  {url:siteUrl+"/work/cafe-hotel-ordering",lastModified:now,changeFrequency:"monthly",priority:0.8},
  {url:siteUrl+"/about",lastModified:now,changeFrequency:"monthly",priority:0.6},
  {url:siteUrl+"/contact",lastModified:now,changeFrequency:"monthly",priority:0.7}
 ];
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)return pages;
 try{
  const response=await fetch(url+"/rest/v1/pd_services?select=slug,updated_at&is_active=eq.true",{
   headers:{apikey:key,Authorization:"Bearer "+key},next:{revalidate:3600}
  });
  if(!response.ok)return pages;
  const services=await response.json() as {slug:string;updated_at?:string}[];
  return pages.concat(services.filter(item=>item.slug).map(item=>({
   url:siteUrl+"/services/"+encodeURIComponent(item.slug),
   lastModified:item.updated_at?new Date(item.updated_at):now,
   changeFrequency:"monthly" as const,priority:0.8
  })));
 }catch{return pages}
}
