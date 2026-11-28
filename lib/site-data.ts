import {getSupabase} from "@/lib/supabase";

export type SiteSettings=Record<string,string>;
export type PublicService={
 id:string;slug:string;title:string;summary:string;description?:string;image_url:string;
 starting_price:number|null;currency:string;price_note:string;sort_order:number;
};
export type PublicFaq={id:string;question:string;answer:string;sort_order:number};

let settingsRequest:Promise<SiteSettings>|null=null;
let servicesRequest:Promise<PublicService[]>|null=null;
let faqsRequest:Promise<PublicFaq[]>|null=null;

export function getSiteSettings():Promise<SiteSettings>{
 if(!settingsRequest){
  settingsRequest=Promise.resolve().then(()=>getSupabase().from("pd_site_settings").select("settings").eq("id",1).maybeSingle())
   .then(({data})=>(data?.settings as SiteSettings)||{}).catch(()=>({}));
 }
 return settingsRequest;
}
export function getActiveServices():Promise<PublicService[]>{
 if(!servicesRequest){
  servicesRequest=Promise.resolve().then(()=>getSupabase().from("pd_services").select("id,slug,title,summary,description,image_url,starting_price,currency,price_note,sort_order").eq("is_active",true).order("sort_order"))
   .then(({data})=>(data||[]) as PublicService[]).catch(()=>[]);
 }
 return servicesRequest;
}
export function getActiveFaqs():Promise<PublicFaq[]>{
 if(!faqsRequest){
  faqsRequest=Promise.resolve().then(()=>getSupabase().from("pd_faqs").select("id,question,answer,sort_order").eq("is_active",true).order("sort_order"))
   .then(({data})=>(data||[]) as PublicFaq[]).catch(()=>[]);
 }
 return faqsRequest;
}
export function clearPublicDataCache(){
 settingsRequest=null;servicesRequest=null;faqsRequest=null;
}
