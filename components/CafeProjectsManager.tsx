"use client";

import {useEffect,useState,type FormEvent} from "react";
import Link from "next/link";
import {ArrowUpRight,Check,Coffee,ExternalLink,Hotel,LayoutTemplate,Pause,Play,Plus,RefreshCw,ShieldCheck,Store,Utensils} from "lucide-react";
import {getSupabase} from "@/lib/supabase";

type BusinessType="cafe"|"restaurant"|"hotel";
type LayoutKey="warm-cafe"|"modern-bistro"|"hotel-room-service"|"minimal-menu";
type Tenant={
 id:string;name:string;slug:string;business_type:BusinessType;status:"active"|"paused";layout_key:LayoutKey;
 theme:Record<string,string>;features:Record<string,boolean>;created_at:string;
};
type FeatureKey="dine_in_qr"|"online_ordering"|"takeaway"|"room_service"|"item_customization"|"online_payment"|"multi_branch"|"multi_language";
const layouts:{id:LayoutKey;name:string;description:string}[]=[
 {id:"warm-cafe",name:"Warm café",description:"Warm neutrals, editorial photography and a relaxed café feel."},
 {id:"modern-bistro",name:"Modern bistro",description:"Bold food imagery and a contemporary restaurant identity."},
 {id:"hotel-room-service",name:"Hotel room service",description:"Polished hospitality layout with room-service-first navigation."},
 {id:"minimal-menu",name:"Minimal menu",description:"Lightweight, clean and product-focused for quick browsing."}
];
const featureOptions:{id:FeatureKey;label:string;detail:string}[]=[
 {id:"dine_in_qr",label:"Dine-in QR ordering",detail:"Order directly from table QR codes"},
 {id:"online_ordering",label:"Online ordering",detail:"Allow customers to submit menu orders"},
 {id:"takeaway",label:"Takeaway",detail:"Counter collection and takeaway orders"},
 {id:"room_service",label:"Room service",detail:"Hotel room ordering and delivery"},
 {id:"item_customization",label:"Item customisation",detail:"Add-ons, preferences and special notes"},
 {id:"online_payment",label:"Online payments",detail:"Enable supported payment providers after setup"},
 {id:"multi_branch",label:"Multiple branches",detail:"Separate locations and operating hours"},
 {id:"multi_language",label:"Multiple languages",detail:"Offer translated menus"}
];
const defaultFeatures:Record<FeatureKey,boolean>={dine_in_qr:true,online_ordering:true,takeaway:true,room_service:false,item_customization:true,online_payment:false,multi_branch:false,multi_language:false};
const defaultTheme:Record<LayoutKey,{primary:string;accent:string;surface:string}>={
 "warm-cafe":{primary:"#294535",accent:"#b98258",surface:"#f5f1e8"},
 "modern-bistro":{primary:"#232c38",accent:"#d46d43",surface:"#f5f0e9"},
 "hotel-room-service":{primary:"#23394f",accent:"#c39b60",surface:"#f4f2ed"},
 "minimal-menu":{primary:"#242a26",accent:"#718b72",surface:"#f7f8f4"}
};
function slugify(value:string){return value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}

export function CafeProjectsManager(){
 const db=()=>getSupabase();
 const [tenants,setTenants]=useState<Tenant[]>([]);
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [draft,setDraft]=useState({name:"",slug:"",business_type:"cafe" as BusinessType,layout_key:"warm-cafe" as LayoutKey});
 const [expanded,setExpanded]=useState<string|null>(null);

 async function load(){
  setLoading(true);setError("");
  const {data,error}=await db().from("pd_cafe_tenants").select("*").order("created_at",{ascending:false});
  if(error)setError(error.message);else setTenants((data||[]) as Tenant[]);
  setLoading(false);
 }
 useEffect(()=>{void load()},[]);

 async function createTenant(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError("");setNotice("");
  const slug=slugify(draft.slug||draft.name);
  if(!draft.name.trim()||!slug){setError("Enter a business name and a valid page address.");setBusy(false);return}
  const features={...defaultFeatures,room_service:draft.business_type==="hotel"};
  try{
   const {error}=await db().from("pd_cafe_tenants").insert({
    name:draft.name.trim(),slug,business_type:draft.business_type,status:"active",
    layout_key:draft.layout_key,theme:defaultTheme[draft.layout_key],features
   });
   if(error)throw error;
   setDraft({name:"",slug:"",business_type:"cafe",layout_key:"warm-cafe"});
   await load();setNotice("Business project created. Assign an owner account before giving the business access.");
  }catch(reason){setError(reason instanceof Error?reason.message:"Could not create this business project.")}
  finally{setBusy(false)}
 }
 async function saveTenant(tenant:Tenant,patch:Partial<Tenant>,message:string){
  setBusy(true);setError("");setNotice("");
  const {error}=await db().from("pd_cafe_tenants").update({...patch,updated_at:new Date().toISOString()}).eq("id",tenant.id);
  if(error)setError(error.message);
  else{setTenants(rows=>rows.map(row=>row.id===tenant.id?{...row,...patch}:row));setNotice(message);}
  setBusy(false);
 }
 function updateFeature(tenant:Tenant,key:FeatureKey,value:boolean){
  const next={...(tenant.features||defaultFeatures),[key]:value};
  void saveTenant(tenant,{features:next},"Feature settings updated for "+tenant.name+".");
 }
 function updateLayout(tenant:Tenant,layout_key:LayoutKey){
  void saveTenant(tenant,{layout_key,theme:defaultTheme[layout_key]},"Layout updated for "+tenant.name+".");
 }
 async function toggleStatus(tenant:Tenant){
  const status=tenant.status==="active"?"paused":"active";
  await saveTenant(tenant,{status},status==="paused"?tenant.name+" customer ordering has been paused.":tenant.name+" has been reactivated.");
 }

 return <section className="admin-panel cafe-projects-manager">
  <div className="admin-panel-head"><div><h3>Café & Hotel Projects</h3><p>Manage separate business workspaces, pause customer ordering, assign page layouts and enable each project's features. Menu data stays isolated per business.</p></div><button className="admin-refresh" type="button" onClick={()=>void load()}><RefreshCw size={15}/> Refresh</button></div>
  <div className="cafe-main-control-intro"><span><ShieldCheck size={19}/></span><div><strong>Pentimo project controls</strong><p>This is your platform-level dashboard. Café and hotel owners get a different sign-in and workspace at <code>/cafe-admin</code>; they do not get access to this Pentimo admin portal.</p></div></div>
  <form className="admin-create-form cafe-create-tenant" onSubmit={createTenant}>
   <h4><Plus size={16}/> Create a café, restaurant or hotel workspace</h4>
   <div className="admin-content-fields">
    <label>Business name<input value={draft.name} onChange={e=>setDraft(row=>({...row,name:e.target.value,slug:row.slug||slugify(e.target.value)}))} placeholder="e.g. The Daily Table" required/></label>
    <label>Public menu slug<input value={draft.slug} onChange={e=>setDraft(row=>({...row,slug:slugify(e.target.value)}))} placeholder="the-daily-table" required/></label>
    <label>Business type<select value={draft.business_type} onChange={e=>setDraft(row=>({...row,business_type:e.target.value as BusinessType,layout_key:e.target.value==="hotel"?"hotel-room-service":e.target.value==="restaurant"?"modern-bistro":"warm-cafe"}))}><option value="cafe">Café</option><option value="restaurant">Restaurant</option><option value="hotel">Hotel</option></select></label>
    <label>Initial layout<select value={draft.layout_key} onChange={e=>setDraft(row=>({...row,layout_key:e.target.value as LayoutKey}))}>{layouts.map(layout=><option value={layout.id} key={layout.id}>{layout.name}</option>)}</select></label>
   </div>
   <button className="admin-save" disabled={busy}><Plus size={15}/> Create business project</button>
  </form>

  <div className="cafe-project-list-head"><div><h4>Managed business projects</h4><p>{tenants.length} workspace{tenants.length===1?"":"s"} · each business has its own menus, orders and locations</p></div><span>{tenants.filter(row=>row.status==="active").length} active</span></div>
  {loading?<div className="admin-empty">Loading café and hotel projects…</div>:!tenants.length?<div className="admin-empty">No business workspaces created yet. Create the first one above.</div>:<div className="cafe-managed-project-list">
   {tenants.map(tenant=><article className="cafe-managed-project" key={tenant.id}>
    <div className="cafe-managed-project-head">
     <span className="cafe-managed-project-icon">{tenant.business_type==="hotel"?<Hotel size={21}/>:tenant.business_type==="restaurant"?<Utensils size={21}/>:<Coffee size={21}/>}</span>
     <div className="cafe-managed-project-title"><strong>{tenant.name}</strong><small>/{tenant.slug} · {tenant.business_type}</small></div>
     <span className={tenant.status==="active"?"cafe-project-status active":"cafe-project-status paused"}>{tenant.status==="active"?"Active":"Paused"}</span>
     <button className="cafe-project-expand" onClick={()=>setExpanded(expanded===tenant.id?null:tenant.id)}>{expanded===tenant.id?"Close controls":"Manage project"} <ArrowUpRight size={14}/></button>
    </div>
    {expanded===tenant.id&&<div className="cafe-managed-project-controls">
     <div className="cafe-project-layout-control"><div><strong>Menu design layout</strong><small>Each business can use a different design system.</small></div><select value={tenant.layout_key} disabled={busy} onChange={e=>updateLayout(tenant,e.target.value as LayoutKey)}>{layouts.map(layout=><option value={layout.id} key={layout.id}>{layout.name}</option>)}</select><p>{layouts.find(layout=>layout.id===tenant.layout_key)?.description||"A custom menu layout managed by Pentimo Digital."}</p></div>
     <div className="cafe-project-feature-control"><strong>Project features</strong><small>Turn individual capabilities on or off for this business.</small><div className="cafe-project-feature-grid">{featureOptions.map(feature=><label key={feature.id}><input type="checkbox" checked={Boolean(tenant.features?.[feature.id])} disabled={busy} onChange={e=>updateFeature(tenant,feature.id,e.target.checked)}/><span><b>{feature.label}</b><small>{feature.detail}</small></span></label>)}</div></div>
     <div className="cafe-project-control-footer"><div><small>Public experience</small><code>{tenant.status==="active"?"Active menu and ordering":"Paused — customers cannot place new orders"}</code></div><div><button className={tenant.status==="active"?"cafe-pause-project":"cafe-reactivate-project"} disabled={busy} onClick={()=>void toggleStatus(tenant)}>{tenant.status==="active"?<><Pause size={15}/> Pause project</>:<><Play size={15}/> Reactivate</>}</button><Link href={"/cafe-admin?tenant="+encodeURIComponent(tenant.slug)} target="_blank" className="cafe-open-owner-portal">Open owner portal <ExternalLink size={14}/></Link></div></div>
    </div>}
   </article>)}
  </div>}
  {error&&<p className="form-status" data-state="error">{error}</p>}{notice&&<p className="form-status" data-state="success"><Check size={14}/>{notice}</p>}
  <p className="admin-footnote">Creating a workspace does not automatically create an owner login. The owner must be invited and assigned a tenant membership before they can sign in to the separate business portal.</p>
 </section>;
}
