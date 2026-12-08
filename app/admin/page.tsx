"use client";

import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Coffee, ExternalLink, FileImage, Globe, Inbox, LogOut, MessageSquareQuote, Plus, RefreshCw, Save, Settings, ShieldCheck, Star, Trash2, Upload, Wallet } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { CafeProjectsManager } from "@/components/CafeProjectsManager";
import { clearPublicDataCache, normalizeExternalUrl } from "@/lib/site-data";

type Tab = "overview" | "content" | "services" | "portfolio" | "cafe-projects" | "faqs" | "enquiries" | "reviews" | "media";
type SettingsData = Record<string, string>;
type Service = { id:string; slug:string; title:string; summary:string; description:string; starting_price:number|null; maximum_price:number|null; currency:string; price_note:string; image_url:string; is_active:boolean; sort_order:number };
type Project = { id:string; title:string; category:string; summary:string; image_url:string; project_url:string; is_published:boolean; sort_order:number };
type Faq = { id:string; question:string; answer:string; is_active:boolean; sort_order:number };
type Enquiry = { id:string; name:string; email:string; phone:string; service:string; budget:string; message:string; status:string; created_at:string };
type Review = { id:string; name:string; company_role:string; rating:number; message:string; is_published:boolean; created_at:string };
type Media = { name:string; url:string };

const fields = [
 {key:"hero_title",label:"Homepage headline",group:"Homepage"},
 {key:"hero_description",label:"Homepage introduction",group:"Homepage",multi:true},
 {key:"hero_image_url",label:"Homepage image URL",group:"Homepage"},
 {key:"services_kicker",label:"Services section eyebrow",group:"Homepage sections"},
 {key:"services_heading",label:"Services section heading",group:"Homepage sections"},
 {key:"services_description",label:"Services section description",group:"Homepage sections",multi:true},
 {key:"work_kicker",label:"Portfolio section eyebrow",group:"Homepage sections"},
 {key:"work_heading",label:"Portfolio section heading",group:"Homepage sections"},
 {key:"work_description",label:"Portfolio section description",group:"Homepage sections",multi:true},
 {key:"partner_kicker",label:"Extended capabilities eyebrow",group:"Extended Digital Capabilities"},
 {key:"partner_heading",label:"Extended capabilities heading",group:"Extended Digital Capabilities"},
 {key:"partner_description",label:"Extended capabilities description",group:"Extended Digital Capabilities",multi:true},
 {key:"partner_tag_1",label:"Capability label 1",group:"Extended Digital Capabilities"},
 {key:"partner_tag_2",label:"Capability label 2",group:"Extended Digital Capabilities"},
 {key:"partner_tag_3",label:"Capability label 3",group:"Extended Digital Capabilities"},
 {key:"partner_tag_4",label:"Capability label 4",group:"Extended Digital Capabilities"},
 {key:"partner_image_title",label:"Capabilities image title",group:"Extended Digital Capabilities"},
 {key:"partner_image_caption",label:"Capabilities image caption",group:"Extended Digital Capabilities"},
 {key:"process_kicker",label:"Process eyebrow",group:"Homepage sections"},
 {key:"process_heading",label:"Process heading",group:"Homepage sections"},
 {key:"process_description",label:"Process introduction",group:"Homepage sections",multi:true},
 {key:"process_step_1_title",label:"Step 1 title",group:"Homepage sections"},
 {key:"process_step_1_description",label:"Step 1 description",group:"Homepage sections",multi:true},
 {key:"process_step_2_title",label:"Step 2 title",group:"Homepage sections"},
 {key:"process_step_2_description",label:"Step 2 description",group:"Homepage sections",multi:true},
 {key:"process_step_3_title",label:"Step 3 title",group:"Homepage sections"},
 {key:"process_step_3_description",label:"Step 3 description",group:"Homepage sections",multi:true},
 {key:"process_step_4_title",label:"Step 4 title",group:"Homepage sections"},
 {key:"process_step_4_description",label:"Step 4 description",group:"Homepage sections",multi:true},
 {key:"home_cta_heading",label:"Closing call-to-action heading",group:"Homepage sections"},
 {key:"home_cta_description",label:"Closing call-to-action description",group:"Homepage sections",multi:true},
 {key:"home_cta_button",label:"Closing call-to-action button",group:"Homepage sections"},
 {key:"about_title",label:"About headline",group:"About"},
 {key:"about_description",label:"About description",group:"About",multi:true},
 {key:"reviews_heading",label:"Review section heading (use a line break for two lines)",group:"Reviews & FAQs",multi:true},
 {key:"reviews_description",label:"Review section description",group:"Reviews & FAQs",multi:true},
 {key:"faqs_heading",label:"FAQ section heading (use a line break for two lines)",group:"Reviews & FAQs",multi:true},
 {key:"faqs_description",label:"FAQ section description",group:"Reviews & FAQs",multi:true},
 {key:"footer_tagline",label:"Footer tagline",group:"Footer"},
 {key:"assistant_greeting",label:"Chat welcome message",group:"Chatbot",multi:true},
 {key:"assistant_tone",label:"Chat response style",group:"Chatbot"},
 {key:"assistant_contact_prompt",label:"Quotation handoff message",group:"Chatbot",multi:true},
 {key:"contact_email",label:"Public email",group:"Contact"},
 {key:"contact_phone",label:"Public phone",group:"Contact"},
 {key:"contact_address",label:"Office address",group:"Contact"},
 {key:"facebook_url",label:"Facebook URL",group:"Social links"},
 {key:"instagram_url",label:"Instagram URL",group:"Social links"},
 {key:"tiktok_url",label:"TikTok URL",group:"Social links"},
 {key:"linkedin_url",label:"LinkedIn URL",group:"Social links"},
 {key:"whatsapp_url",label:"WhatsApp link",group:"Social links"},
 {key:"logo_full_url",label:"Complete logo URL",group:"Branding"},
 {key:"seo_title",label:"Browser and search title",group:"SEO"},
 {key:"seo_description",label:"Search description",group:"SEO",multi:true}
] as const;

const defaults:SettingsData = {
 hero_title:"Ideas deserve better digital.",
 hero_description:"We bring design, technology, video, and online marketing together to help your business show up consistently, connect with people, and move forward.",
 about_title:"Technology with a creative point of view.",
 about_description:"Pentimo Digital brings digital craft and creative thinking together to help people and businesses present ideas, communicate clearly, and build with confidence.",
 footer_tagline:"Design with purpose. Build with precision. Create what’s next.",
 assistant_greeting:"Hi! Tell me what you’re working on. I can help you compare services, understand project costs, and plan your next step.",
 assistant_tone:"Clear, helpful, professional and conversational",
 assistant_contact_prompt:"Would you like to share your project details so our team can prepare a quotation?",
 services_kicker:"What we do",
 services_heading:"One creative partner. More ways forward.",
 services_description:"From the first sketch to the final campaign, Pentimo Digital helps connect your brand, website, content, and online presence.",
 work_kicker:"Selected projects",
 work_heading:"Good work should make you look twice.",
 work_description:"Selected projects are added by our team as work is completed and approved for display.",
 partner_kicker:"Extended digital capabilities",
 partner_heading:"From creating your presence to growing it online.",
 partner_description:"Pentimo Digital brings together website development, creative production, content planning, and online promotion under one team. We coordinate the digital work your business needs, keeping your brand, content, and campaigns aligned.",
 partner_tag_1:"Social media",partner_tag_2:"Content planning",partner_tag_3:"Digital campaigns",partner_tag_4:"Online promotion",
 partner_image_title:"One connected digital team.",partner_image_caption:"Digital capabilities by Pentimo Digital",
 process_kicker:"How we work",process_heading:"Clear thinking. Thoughtful making.",
 process_description:"Good outcomes come from a process that keeps the goal visible and collaboration straightforward.",
 process_step_1_title:"Discover",process_step_1_description:"We learn about your goals, audience, and the challenge behind the brief.",
 process_step_2_title:"Shape",process_step_2_description:"We map the right approach, creative direction, and delivery milestones.",
 process_step_3_title:"Create",process_step_3_description:"Design and development move through focused feedback and refinement.",
 process_step_4_title:"Launch",process_step_4_description:"We prepare the handoff and help your new digital work go live.",
 home_cta_heading:"Have an idea worth moving forward?",home_cta_description:"Let’s talk about what you’re building and how we can help.",home_cta_button:"Tell us about it",
 reviews_heading:"Worked with us?\nReview Pentimo.",reviews_description:"Share feedback about your experience with our team.",
 faqs_heading:"Good questions.\nClear answers.",faqs_description:"Some details about planning a project with Pentimo Digital.",
 seo_title:"Pentimo Digital — Ideas into impact",
 seo_description:"Web development, graphic design, video editing and connected digital services."
};

export default function AdminPage() {
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [userEmail,setUserEmail]=useState("");
 const [authenticated,setAuthenticated]=useState(false); const [checking,setChecking]=useState(true); const [busy,setBusy]=useState(false);
 const [tab,setTab]=useState<Tab>("overview"); const [error,setError]=useState(""); const [notice,setNotice]=useState("");
 const [settings,setSettings]=useState<SettingsData>(defaults); const [services,setServices]=useState<Service[]>([]);
 const [projects,setProjects]=useState<Project[]>([]); const [faqs,setFaqs]=useState<Faq[]>([]);
 const [enquiries,setEnquiries]=useState<Enquiry[]>([]); const [reviews,setReviews]=useState<Review[]>([]); const [media,setMedia]=useState<Media[]>([]);
 const [newService,setNewService]=useState({title:"",summary:"",description:"",starting_price:null as number|null,maximum_price:null as number|null});
 const [newProject,setNewProject]=useState({title:"",category:"",summary:"",image_url:"",project_url:"",is_published:true});
 const [newFaq,setNewFaq]=useState({question:"",answer:""});
 const db=()=>getSupabase();
 const say=(message:string)=>{setError("");setNotice(message)};

 async function loadAll() {
  const [s,sv,p,f,e,r]=await Promise.all([
   db().from("pd_site_settings").select("settings").eq("id",1).maybeSingle(),
   db().from("pd_services").select("*").order("sort_order"),
   db().from("pd_portfolio").select("*").order("sort_order"),
   db().from("pd_faqs").select("*").order("sort_order"),
   db().from("pd_enquiries").select("*").order("created_at",{ascending:false}).limit(300),
   db().from("pd_reviews").select("*").order("created_at",{ascending:false}).limit(300)
  ]);
  for(const result of [s,sv,p,f,e,r]) if(result.error) throw result.error;
  setSettings({...defaults,...(s.data?.settings as SettingsData || {})});
  setServices((sv.data||[]) as Service[]); setProjects((p.data||[]) as Project[]); setFaqs((f.data||[]) as Faq[]);
  setEnquiries((e.data||[]) as Enquiry[]); setReviews((r.data||[]) as Review[]);
 }
 async function refreshAdminData() {
  setError("");
  setNotice("");
  try {
   await loadAll();
  } catch {
   setError("Could not refresh the dashboard data. Please try again.");
  }
 }
 async function verifyUser() {
  setChecking(true); setError("");
  try {
   const {data:{user},error:authError}=await db().auth.getUser();
   if(authError||!user?.email){setAuthenticated(false);return}
   const {data:admin,error:adminError}=await db().from("pd_admins").select("email").eq("email",user.email.toLowerCase()).maybeSingle();
   if(adminError||!admin){await db().auth.signOut();setAuthenticated(false);setError("This account is not authorized for the Pentimo admin portal.");return}
   setUserEmail(user.email);setAuthenticated(true);await loadAll();
  } catch(reason) {setError(reason instanceof Error?reason.message:"Could not verify administrator access.")}
  finally {setChecking(false)}
 }
 useEffect(()=>{void verifyUser()},[]);
 async function signIn(event:FormEvent<HTMLFormElement>) {
  event.preventDefault();setBusy(true);setError("");
  try {const {error}=await db().auth.signInWithPassword({email:email.trim(),password});if(error)throw error;await verifyUser();setPassword("")}
  catch(reason){setError(reason instanceof Error?reason.message:"Unable to sign in.")}
  finally{setBusy(false)}
 }
 async function signOut(){await db().auth.signOut();setAuthenticated(false);setUserEmail("")}
 async function saveSettings(event:FormEvent<HTMLFormElement>) {
  event.preventDefault();setBusy(true);setError("");setNotice("");
  try {const {error}=await db().from("pd_site_settings").update({settings,updated_at:new Date().toISOString()}).eq("id",1);if(error)throw error;clearPublicDataCache();say("Website content and settings saved.")}
  catch(reason){setError(reason instanceof Error?reason.message:"Could not save settings.")}
  finally{setBusy(false)}
 }
 async function uploadFile(file:File,folder:string) {
  const allowedTypes:Record<string,string>={"image/jpeg":"jpg","image/png":"png","image/webp":"webp"};
  const ext=allowedTypes[file.type];
  if(!ext)throw new Error("Choose a JPG, PNG, or WebP image.");
  if(file.size>8*1024*1024)throw new Error("Images must be 8 MB or smaller.");
  const path=folder+"/"+Date.now()+"-"+Math.random().toString(36).slice(2)+"."+ext;
  const {error}=await db().storage.from("pd-assets").upload(path,file,{upsert:false,contentType:file.type});
  if(error)throw error;
  const {data}=db().storage.from("pd-assets").getPublicUrl(path);
  setMedia(rows=>[{name:file.name,url:data.publicUrl},...rows]);
  return data.publicUrl;
 }
 async function uploadSetting(event:ChangeEvent<HTMLInputElement>,key:string,folder:string) {
  const file=event.target.files?.[0];if(!file)return;setBusy(true);
  try{const url=await uploadFile(file,folder);setSettings(s=>({...s,[key]:url}));say("Image uploaded. Save website content to apply it.")}
  catch(reason){setError(reason instanceof Error?reason.message:"Upload failed.")}
  finally{setBusy(false);event.target.value=""}
 }
 async function saveService(service:Service) {
  if(!service.title.trim()||!service.slug.trim()){setError("A service title and URL slug are required.");return}
  const slug=service.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"");
  if(!slug){setError("The service URL must contain letters or numbers.");return}
  if(services.some(item=>item.id!==service.id&&item.slug===slug)){setError("That service URL is already in use.");return}
  if(service.starting_price!==null&&(!Number.isFinite(service.starting_price)||service.starting_price<0)){setError("The starting price must be a valid non-negative number.");return}
  if(service.maximum_price!==null&&(!Number.isFinite(service.maximum_price)||service.maximum_price<0||service.starting_price===null||service.maximum_price<service.starting_price)){setError("The maximum price must be greater than or equal to the starting price.");return}
  const {error}=await db().from("pd_services").update({
   title:service.title.trim(),slug,summary:service.summary,description:service.description,
   starting_price:service.starting_price,maximum_price:service.maximum_price,currency:service.currency||"NPR",price_note:service.price_note,
   image_url:service.image_url,is_active:service.is_active,sort_order:service.sort_order
  }).eq("id",service.id);
  if(error)setError(error.message);else{clearPublicDataCache();say(service.title+" updated.")}
 }
 async function addService(event:FormEvent<HTMLFormElement>) {
  event.preventDefault();setBusy(true);setError("");
  const slug=newService.title.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  if(!slug){setError("Use a service title containing English letters or numbers to create its URL.");setBusy(false);return}
  if(services.some(service=>service.slug===slug)){setError("A service with this URL slug already exists. Use a distinct title.");setBusy(false);return}
  if(newService.starting_price!==null&&(!Number.isFinite(newService.starting_price)||newService.starting_price<0)){setError("The minimum price must be a valid non-negative number.");setBusy(false);return}
  if(newService.maximum_price!==null&&(!Number.isFinite(newService.maximum_price)||newService.maximum_price<0||newService.starting_price===null||newService.maximum_price<newService.starting_price)){setError("The maximum price must be greater than or equal to the minimum price.");setBusy(false);return}
  try{const {error}=await db().from("pd_services").insert({...newService,slug,price_note:"Custom quote based on project scope",currency:"NPR",is_active:true,sort_order:services.length+1});if(error)throw error;clearPublicDataCache();setNewService({title:"",summary:"",description:"",starting_price:null,maximum_price:null});await loadAll();say("Service added.")}
  catch(reason){setError(reason instanceof Error?reason.message:"Could not add service.")}
  finally{setBusy(false)}
 }
 async function addProject(event:FormEvent<HTMLFormElement>) {
  event.preventDefault();setBusy(true);setError("");
  const projectUrl=normalizeExternalUrl(newProject.project_url);
  if(newProject.project_url.trim()&&!projectUrl){setError("Enter a valid project URL, such as https://example.com.");setBusy(false);return}
  try{
   const {error}=await db().from("pd_portfolio").insert({...newProject,project_url:projectUrl,sort_order:projects.length+1});
   if(error)throw error;
   clearPublicDataCache();
   setNewProject({title:"",category:"",summary:"",image_url:"",project_url:"",is_published:true});
   await loadAll();
   say(newProject.is_published?"Project added and published.":"Project saved as a draft.");
  }catch(reason){setError(reason instanceof Error?reason.message:"Could not add project.")}
  finally{setBusy(false)}
 }
 async function saveProject(project:Project) {
  const projectUrl=normalizeExternalUrl(project.project_url);
  if(project.project_url.trim()&&!projectUrl){setError("Enter a valid project URL, such as https://example.com.");return}
  const {error}=await db().from("pd_portfolio").update({title:project.title.trim(),category:project.category,summary:project.summary,image_url:project.image_url,project_url:projectUrl,is_published:project.is_published,sort_order:project.sort_order,updated_at:new Date().toISOString()}).eq("id",project.id);
  if(error)setError(error.message);else{clearPublicDataCache();say("Project saved.");}
 }
 async function deleteProject(id:string) {
  if(!confirm("Delete this portfolio item?"))return;
  const {error}=await db().from("pd_portfolio").delete().eq("id",id);
  if(error)setError(error.message);else{clearPublicDataCache();setProjects(rows=>rows.filter(row=>row.id!==id));say("Project deleted.")}
 }
 async function addFaq(event:FormEvent<HTMLFormElement>) {
  event.preventDefault();setBusy(true);setError("");
  try{const {error}=await db().from("pd_faqs").insert({...newFaq,is_active:true,sort_order:faqs.length+1});if(error)throw error;clearPublicDataCache();setNewFaq({question:"",answer:""});await loadAll();say("FAQ added.")}
  catch(reason){setError(reason instanceof Error?reason.message:"Could not add FAQ.")}
  finally{setBusy(false)}
 }
 async function saveFaq(faq:Faq) {
  const {error}=await db().from("pd_faqs").update({question:faq.question,answer:faq.answer,is_active:faq.is_active,sort_order:faq.sort_order,updated_at:new Date().toISOString()}).eq("id",faq.id);
  if(error)setError(error.message);else{clearPublicDataCache();say("FAQ saved.");}
 }
 async function deleteFaq(id:string) {
  if(!confirm("Delete this FAQ?"))return;
  const {error}=await db().from("pd_faqs").delete().eq("id",id);
  if(error)setError(error.message);else{clearPublicDataCache();setFaqs(rows=>rows.filter(row=>row.id!==id));say("FAQ deleted.")}
 }
 async function updateEnquiry(id:string,status:string) {
  const {error}=await db().from("pd_enquiries").update({status}).eq("id",id);
  if(error)setError(error.message);else{setEnquiries(rows=>rows.map(row=>row.id===id?{...row,status}:row));say("Enquiry status updated.")}
 }
 async function deleteEnquiry(id:string) {
  if(!confirm("Delete this enquiry?"))return;
  const {error}=await db().from("pd_enquiries").delete().eq("id",id);
  if(error)setError(error.message);else{setEnquiries(rows=>rows.filter(row=>row.id!==id));say("Enquiry deleted.")}
 }
 async function publishReview(id:string,is_published:boolean) {
  const {error}=await db().from("pd_reviews").update({is_published}).eq("id",id);
  if(error)setError(error.message);else{clearPublicDataCache();setReviews(rows=>rows.map(row=>row.id===id?{...row,is_published}:row));say(is_published?"Review published.":"Review hidden.")}
 }
 async function deleteReview(id:string) {
  if(!confirm("Delete this review?"))return;
  const {error}=await db().from("pd_reviews").delete().eq("id",id);
  if(error)setError(error.message);else{clearPublicDataCache();setReviews(rows=>rows.filter(row=>row.id!==id));say("Review deleted.")}
 }

 const pendingReviews=reviews.filter(row=>!row.is_published).length;
 const newEnquiries=enquiries.filter(row=>row.status==="new").length;
 const updateService=(id:string,key:keyof Service,value:unknown)=>setServices(rows=>rows.map(row=>row.id===id?{...row,[key]:value}:row));
 const updateProject=(id:string,key:keyof Project,value:unknown)=>setProjects(rows=>rows.map(row=>row.id===id?{...row,[key]:value}:row));
 const updateFaq=(id:string,key:keyof Faq,value:unknown)=>setFaqs(rows=>rows.map(row=>row.id===id?{...row,[key]:value}:row));

 if(checking)return <main className="admin-shell"><div className="admin-loading">Checking administrator access…</div></main>;
 if(!authenticated)return <main className="admin-shell admin-login-shell"><div className="admin-login-card">
  <Link href="/" className="admin-back"><ArrowLeft size={15}/> Back to website</Link><div className="admin-shield"><ShieldCheck size={25}/></div>
  <div className="section-kicker">Pentimo Digital</div><h1>Website manager</h1><p>Sign in with an approved administrator account.</p>
  <form onSubmit={signIn} className="admin-login-form"><div className="field"><label htmlFor="admin-email">Email address</label><input id="admin-email" type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)}/></div><div className="field"><label htmlFor="admin-password">Password</label><input id="admin-password" type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></div><button className="button button-primary" type="submit" disabled={busy}>{busy?"Signing in…":"Sign in"} <LogOut size={15}/></button>{error&&<p className="form-status" data-state="error">{error}</p>}</form>
  <small>Access is restricted to approved administrators.</small>
 </div></main>;

 return <main className="admin-shell">
  <header className="admin-topbar"><div><Link href="/" className="admin-back"><ArrowLeft size={15}/> View website</Link><h1>Pentimo <span>Website Manager</span></h1></div><div className="admin-user"><span>{userEmail}</span><button type="button" onClick={()=>void signOut()}><LogOut size={15}/> Sign out</button></div></header>
  <div className="admin-main">
   <div className="admin-welcome"><div><div className="section-kicker">Control centre</div><h2>Manage your website.</h2><p>Update content, services, projects, contact details, and customer messages.</p></div><button className="admin-refresh" type="button" onClick={refreshAdminData}><RefreshCw size={15}/> Refresh</button></div>
   <div className="admin-stats"><div><span>New enquiries</span><strong>{newEnquiries}</strong><small>Need attention</small></div><div><span>Reviews awaiting approval</span><strong>{pendingReviews}</strong><small>Not visible publicly</small></div><div><span>Published projects</span><strong>{projects.filter(x=>x.is_published).length}</strong><small>Visible in Our Work</small></div><div><span>Active services</span><strong>{services.filter(x=>x.is_active).length}</strong><small>Shown on the website</small></div></div>
   <nav className="admin-tabs" aria-label="Website management sections">
    {([["overview","Overview",Globe],["content","Website content",Settings],["services","Services & prices",Wallet],["portfolio","Portfolio",FileImage],["cafe-projects","Café & Hotel",Coffee],["faqs","FAQs",MessageSquareQuote],["enquiries","Enquiries",Inbox],["reviews","Reviews",Star],["media","Media library",Upload]] as const).map(([id,label,Icon])=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}><Icon size={15}/>{label}</button>)}
   </nav>
   {error&&<div className="admin-alert error" role="alert">{error}</div>}{notice&&<div className="admin-alert success"><Check size={16}/>{notice}</div>}

   {tab==="overview"&&<div className="admin-dashboard-grid">
    <section className="admin-panel"><h3>Website sections</h3><p>Choose an area to manage.</p><div className="admin-overview-links">
     {[["Website content","Homepage, about copy, contact, branding, social links and SEO","content"],["Services and prices","Edit descriptions, imagery, visibility and quotations","services"],["Portfolio","Add, update and publish completed projects","portfolio"],["FAQs","Maintain public questions and answers","faqs"],["Enquiries and reviews","Manage project messages and customer feedback","enquiries"]].map(([title,desc,target])=><button key={target} onClick={()=>setTab(target as Tab)}><strong>{title}</strong><span>{desc}</span><ExternalLink size={15}/></button>)}
    </div></section>
    <section className="admin-panel"><h3>Recent enquiries</h3>{enquiries.slice(0,5).map(item=><div className="admin-recent-row" key={item.id}><div><strong>{item.name}</strong><small>{item.service||"Project enquiry"} · {new Date(item.created_at).toLocaleDateString()}</small></div><span className={"admin-status "+item.status}>{item.status}</span></div>)}{!enquiries.length&&<div className="admin-empty">New messages will appear here.</div>}</section>
   </div>}

   {tab==="content"&&<section className="admin-panel"><div className="admin-panel-head"><div><h3>Website content and settings</h3><p>Manage the copy, public contact details, branding links, social profiles and search metadata.</p></div></div>
    <form onSubmit={saveSettings}>
     {["Homepage","Homepage sections","Extended Digital Capabilities","About","Reviews & FAQs","Footer","Contact","Social links","Branding","Chatbot","SEO"].map(group=><div className="admin-content-group" key={group}><h4>{group}</h4><div className="admin-content-fields">
      {fields.filter(field=>field.group===group).map(field=><label className={"multi" in field&&field.multi?"span-two":""} key={field.key}>{field.label}{"multi" in field&&field.multi?<textarea rows={3} value={settings[field.key]||""} onChange={e=>setSettings(s=>({...s,[field.key]:e.target.value}))}/>:<input value={settings[field.key]||""} onChange={e=>setSettings(s=>({...s,[field.key]:e.target.value}))}/>}</label>)}
      {group==="Branding"&&<label>Upload complete logo<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>void uploadSetting(e,"logo_full_url","branding")}/></label>}
     </div></div>)}
     <button className="button button-primary" type="submit" disabled={busy}><Save size={16}/> Save website content</button>
    </form>
   </section>}

   {tab==="services"&&<section className="admin-panel"><div className="admin-panel-head"><div><h3>Services and pricing</h3><p>Each service opens its own page. Edit copy, imagery, URL, starting price and visibility.</p></div><span>{services.length} services</span></div>
    <form className="admin-create-form" onSubmit={addService}><h4><Plus size={16}/> Add a service</h4><div className="admin-content-fields"><label>Service title<input required value={newService.title} onChange={e=>setNewService(s=>({...s,title:e.target.value}))}/></label><label>Short summary<input required value={newService.summary} onChange={e=>setNewService(s=>({...s,summary:e.target.value}))}/></label><label className="span-two">Description<textarea rows={3} value={newService.description} onChange={e=>setNewService(s=>({...s,description:e.target.value}))}/></label><label>Minimum / starting price (optional)<input type="number" min="0" step="0.01" value={newService.starting_price===null?"":String(newService.starting_price)} onChange={e=>setNewService(s=>({...s,starting_price:e.target.value.trim()?Number(e.target.value):null}))}/></label><label>Maximum price (optional)<input type="number" min="0" step="0.01" value={newService.maximum_price===null?"":String(newService.maximum_price)} onChange={e=>setNewService(s=>({...s,maximum_price:e.target.value.trim()?Number(e.target.value):null}))}/></label></div><button className="admin-save" disabled={busy}><Plus size={15}/> Add service</button></form>
    <div className="admin-service-list">{services.map(service=><article className="admin-service-editor" key={service.id}>
     <div className="admin-editor-title"><div><h4>{service.title}</h4><small>/services/{service.slug}</small></div><label className="admin-toggle"><input type="checkbox" checked={service.is_active} onChange={e=>updateService(service.id,"is_active",e.target.checked)}/> Visible on website</label></div>
     <div className="admin-content-fields">
      <label>Title<input value={service.title} onChange={e=>updateService(service.id,"title",e.target.value)}/></label>
      <label>URL slug<input value={service.slug} onChange={e=>updateService(service.id,"slug",e.target.value)}/></label>
      <label className="span-two">Short summary<textarea rows={2} value={service.summary} onChange={e=>updateService(service.id,"summary",e.target.value)}/></label>
      <label className="span-two">Full description<textarea rows={3} value={service.description} onChange={e=>updateService(service.id,"description",e.target.value)}/></label>
      <label>Minimum / starting price<input inputMode="decimal" type="number" min="0" step="0.01" value={service.starting_price===null?"":String(service.starting_price)} onChange={e=>updateService(service.id,"starting_price",e.target.value.trim()?Number(e.target.value):null)}/></label>
      <label>Maximum price (optional)<input inputMode="decimal" type="number" min="0" step="0.01" value={service.maximum_price===null?"":String(service.maximum_price)} onChange={e=>updateService(service.id,"maximum_price",e.target.value.trim()?Number(e.target.value):null)}/></label>
      <label>Currency<input value={service.currency} onChange={e=>updateService(service.id,"currency",e.target.value)}/></label>
      <label className="span-two">Price note<input value={service.price_note} onChange={e=>updateService(service.id,"price_note",e.target.value)}/></label>
      <label className="span-two">Image URL<input value={service.image_url} onChange={e=>updateService(service.id,"image_url",e.target.value)}/></label>
      <label className="span-two">Upload service image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;try{const url=await uploadFile(file,"services");updateService(service.id,"image_url",url);say("Image uploaded. Save the service to apply it.")}catch(reason){setError(reason instanceof Error?reason.message:"Upload failed.")}}}/></label>
     </div><button className="admin-save" onClick={()=>void saveService(service)}><Save size={15}/> Save service</button>
    </article>)}</div>
   </section>}

   {tab==="portfolio"&&<section className="admin-panel"><div className="admin-panel-head"><div><h3>Portfolio manager</h3><p>Add completed work, publish it immediately, or keep it as a draft until it is ready.</p></div></div>
    <form className="admin-create-form" onSubmit={addProject}><h4><Plus size={16}/> Add a project</h4><div className="admin-content-fields"><label>Project title<input required value={newProject.title} onChange={e=>setNewProject(s=>({...s,title:e.target.value}))}/></label><label>Category<input value={newProject.category} onChange={e=>setNewProject(s=>({...s,category:e.target.value}))}/></label><label className="span-two">Description<textarea rows={2} value={newProject.summary} onChange={e=>setNewProject(s=>({...s,summary:e.target.value}))}/></label><label>Image URL<input value={newProject.image_url} onChange={e=>setNewProject(s=>({...s,image_url:e.target.value}))}/></label><label>Project URL or domain<input placeholder="https://example.com" value={newProject.project_url} onChange={e=>setNewProject(s=>({...s,project_url:e.target.value}))}/></label><label className="span-two">Upload project image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;try{const url=await uploadFile(file,"portfolio");setNewProject(s=>({...s,image_url:url}));say("Image uploaded. Complete the project details and save.")}catch(reason){setError(reason instanceof Error?reason.message:"Upload failed.")}}}/></label><label className="admin-toggle publish-immediately"><input type="checkbox" checked={newProject.is_published} onChange={e=>setNewProject(s=>({...s,is_published:e.target.checked}))}/> Publish immediately — show this project on the website</label></div><button className="admin-save" disabled={busy}><Plus size={15}/> {newProject.is_published?"Add & publish project":"Save as draft"}</button></form>
    <div className="admin-project-list">{projects.map(project=><article className="admin-service-editor" key={project.id}><div className="admin-editor-title"><h4>{project.title}</h4><label className="admin-toggle"><input type="checkbox" checked={project.is_published} onChange={e=>updateProject(project.id,"is_published",e.target.checked)}/> Published</label></div><div className="admin-content-fields"><label>Title<input value={project.title} onChange={e=>updateProject(project.id,"title",e.target.value)}/></label><label>Category<input value={project.category} onChange={e=>updateProject(project.id,"category",e.target.value)}/></label><label className="span-two">Description<textarea rows={2} value={project.summary} onChange={e=>updateProject(project.id,"summary",e.target.value)}/></label><label>Image URL<input value={project.image_url} onChange={e=>updateProject(project.id,"image_url",e.target.value)}/></label><label>Project URL<input value={project.project_url} onChange={e=>updateProject(project.id,"project_url",e.target.value)}/></label></div><div className="admin-row-actions"><button className="admin-save" onClick={()=>void saveProject(project)}><Save size={14}/> Save project</button><button className="admin-delete" onClick={()=>void deleteProject(project.id)}><Trash2 size={14}/> Delete</button></div></article>)}</div>
   </section>}

   {tab==="cafe-projects"&&<CafeProjectsManager/>}

   {tab==="faqs"&&<section className="admin-panel"><div className="admin-panel-head"><div><h3>Frequently asked questions</h3><p>Edit the questions and answers shown publicly.</p></div></div>
    <form className="admin-create-form" onSubmit={addFaq}><h4><Plus size={16}/> Add a question</h4><div className="admin-content-fields"><label className="span-two">Question<input required value={newFaq.question} onChange={e=>setNewFaq(s=>({...s,question:e.target.value}))}/></label><label className="span-two">Answer<textarea required rows={3} value={newFaq.answer} onChange={e=>setNewFaq(s=>({...s,answer:e.target.value}))}/></label></div><button className="admin-save" disabled={busy}><Plus size={15}/> Add FAQ</button></form>
    <div className="admin-service-list">{faqs.map(faq=><article className="admin-service-editor" key={faq.id}><div className="admin-editor-title"><h4>FAQ item</h4><label className="admin-toggle"><input type="checkbox" checked={faq.is_active} onChange={e=>updateFaq(faq.id,"is_active",e.target.checked)}/> Visible on website</label></div><div className="admin-content-fields"><label className="span-two">Question<input value={faq.question} onChange={e=>updateFaq(faq.id,"question",e.target.value)}/></label><label className="span-two">Answer<textarea rows={3} value={faq.answer} onChange={e=>updateFaq(faq.id,"answer",e.target.value)}/></label></div><div className="admin-row-actions"><button className="admin-save" onClick={()=>void saveFaq(faq)}><Save size={14}/> Save FAQ</button><button className="admin-delete" onClick={()=>void deleteFaq(faq.id)}><Trash2 size={14}/> Delete</button></div></article>)}</div>
   </section>}

   {tab==="enquiries"&&<section className="admin-panel"><div className="admin-panel-head"><div><h3>Project enquiries</h3><p>Review website messages and keep their status current.</p></div><span>{enquiries.length} total</span></div>{!enquiries.length?<div className="admin-empty">No enquiries yet.</div>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Contact</th><th>Project</th><th>Message</th><th>Received</th><th>Status</th><th/></tr></thead><tbody>{enquiries.map(item=><tr key={item.id}><td><strong>{item.name}</strong><a href={"mailto:"+item.email}>{item.email}</a>{item.phone&&<a href={"tel:"+item.phone.replace(/[^+\\d]/g,"")}>{item.phone}</a>}</td><td>{item.service||"Not specified"}<small>{item.budget||"Budget not shared"}</small></td><td className="admin-message-cell">{item.message}</td><td>{new Date(item.created_at).toLocaleDateString()}</td><td><select value={item.status} onChange={e=>void updateEnquiry(item.id,e.target.value)}><option value="new">New</option><option value="reviewing">Reviewing</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select></td><td><button className="admin-delete" aria-label="Delete enquiry" onClick={()=>void deleteEnquiry(item.id)}><Trash2 size={14}/></button></td></tr>)}</tbody></table></div>}</section>}

   {tab==="reviews"&&<section className="admin-panel"><div className="admin-panel-head"><div><h3>Customer reviews</h3><p>Only approved reviews are visible on the public website.</p></div><span>{pendingReviews} pending</span></div>{!reviews.length?<div className="admin-empty">No reviews have been submitted.</div>:<div className="admin-review-list">{reviews.map(item=><article className="admin-review-row" key={item.id}><div className="review-stars">{Array.from({length:5},(_,i)=><Star key={i} size={13} fill={i<item.rating?"currentColor":"none"}/>)}</div><h4>{item.name} {item.company_role&&<small>· {item.company_role}</small>}</h4><p>{item.message}</p><div className="admin-row-actions"><span className={item.is_published?"admin-status published":"admin-status pending"}>{item.is_published?"Published":"Pending"}</span><button className="admin-action" onClick={()=>void publishReview(item.id,!item.is_published)}>{item.is_published?"Hide review":"Approve & publish"}</button><button className="admin-delete" onClick={()=>void deleteReview(item.id)}><Trash2 size={14}/> Delete</button></div></article>)}</div>}</section>}

   {tab==="media"&&<section className="admin-panel"><div className="admin-panel-head"><div><h3>Media library</h3><p>Upload images and copy their public URL into a service, project, or website setting.</p></div></div><label className="media-upload-box"><Upload size={23}/><strong>Upload an image</strong><span>PNG, JPG or WebP · up to 8 MB</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;setBusy(true);try{const url=await uploadFile(file,"library");say("Image uploaded. Use its URL in the relevant content field.")}catch(reason){setError(reason instanceof Error?reason.message:"Upload failed.")}finally{setBusy(false);e.target.value=""}}}/></label><p className="admin-footnote">Media is stored in the Pentimo pd-assets Supabase Storage bucket.</p>{media.map(item=><div className="admin-media-row" key={item.url}><FileImage size={18}/><span>{item.name}</span><input readOnly value={item.url}/><button className="admin-action" onClick={()=>{void navigator.clipboard.writeText(item.url);say("Image URL copied.")}}>Copy URL</button><a href={item.url} target="_blank" rel="noreferrer"><ExternalLink size={15}/></a></div>)}</section>}
   <p className="admin-footnote">Changes are written to the Pentimo Supabase project. Access to editing and private customer data is restricted by database policies.</p>
  </div>
 </main>;
}
