import { getSupabase } from "@/lib/supabase";

export type SiteSettings = Record<string, string>;
export type PublicService = {
  id: string; slug: string; title: string; summary: string; description?: string;
  image_url: string; starting_price: number | null; maximum_price: number | null; currency: string;
  price_note: string; sort_order: number;
};
export type PublicFaq = { id: string; question: string; answer: string; sort_order: number };
export type PublicProject = {
  id: string; title: string; category: string; summary: string;
  image_url: string; project_url: string; sort_order: number;
};
type CacheEntry<T> = { promise: Promise<T>; expiresAt: number };
const CACHE_TTL_MS = 60_000;
let settingsCache: CacheEntry<SiteSettings> | null = null;
let servicesCache: CacheEntry<PublicService[]> | null = null;
let faqsCache: CacheEntry<PublicFaq[]> | null = null;
let projectsCache: CacheEntry<PublicProject[]> | null = null;

function isFresh<T>(entry: CacheEntry<T> | null): entry is CacheEntry<T> {
  return Boolean(entry && entry.expiresAt > Date.now());
}

export function getSiteSettings(): Promise<SiteSettings> {
  if (!isFresh(settingsCache)) {
    const promise = Promise.resolve()
      .then(() => getSupabase().from("pd_site_settings").select("settings").eq("id", 1).maybeSingle())
      .then(({ data }) => (data?.settings as SiteSettings) || {})
      .catch(() => ({}));
    settingsCache = { promise, expiresAt: Date.now() + CACHE_TTL_MS };
  }
  return settingsCache.promise;
}

export function getActiveServices(): Promise<PublicService[]> {
  if (!isFresh(servicesCache)) {
    const promise = Promise.resolve()
      .then(() => getSupabase().from("pd_services")
        .select("id,slug,title,summary,description,image_url,starting_price,maximum_price,currency,price_note,sort_order")
        .eq("is_active", true).order("sort_order"))
      .then(({ data }) => (data || []) as PublicService[])
      .catch(() => []);
    servicesCache = { promise, expiresAt: Date.now() + CACHE_TTL_MS };
  }
  return servicesCache.promise;
}

export function getActiveFaqs(): Promise<PublicFaq[]> {
  if (!isFresh(faqsCache)) {
    const promise = Promise.resolve()
      .then(() => getSupabase().from("pd_faqs").select("id,question,answer,sort_order")
        .eq("is_active", true).order("sort_order"))
      .then(({ data }) => (data || []) as PublicFaq[])
      .catch(() => []);
    faqsCache = { promise, expiresAt: Date.now() + CACHE_TTL_MS };
  }
  return faqsCache.promise;
}

export function getPublishedProjects(): Promise<PublicProject[]> {
  if (!isFresh(projectsCache)) {
    const promise = Promise.resolve()
      .then(() => getSupabase().from("pd_portfolio")
        .select("id,title,category,summary,image_url,project_url,sort_order")
        .eq("is_published", true).order("sort_order"))
      .then(({ data }) => (data || []) as PublicProject[])
      .catch(() => []);
    projectsCache = { promise, expiresAt: Date.now() + CACHE_TTL_MS };
  }
  return projectsCache.promise;
}

export function normalizeExternalUrl(value: string): string {
  const raw=value.trim();
  if(!raw)return "";
  if(/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw)&&!/^https?:\/\//i.test(raw))return "";
  const candidate=/^https?:\/\//i.test(raw)?raw:"https://"+raw;
  try{
    const parsed=new URL(candidate);
    if(parsed.protocol!=="http:"&&parsed.protocol!=="https:")return "";
    return parsed.toString();
  }catch{
    return "";
  }
}

export function clearPublicDataCache() {
  settingsCache = null;
  servicesCache = null;
  faqsCache = null;
  projectsCache = null;
}
