"use client";

import {useCallback,useEffect,useMemo,useState,type FormEvent} from "react";
import Link from "next/link";
import {ArrowLeft,ArrowUpRight,Bell,Check,ChevronDown,Clock3,Coffee,DoorOpen,Eye,LayoutTemplate,LogOut,MapPin,Menu as MenuIcon,PackagePlus,Plus,RefreshCw,Search,Settings,ShieldCheck,ShoppingBag,Store,Trash2,Utensils,X} from "lucide-react";
import {getSupabase} from "@/lib/supabase";

type Tenant={
 id:string;name:string;slug:string;business_type:"cafe"|"restaurant"|"hotel";status:"active"|"paused";
 layout_key:string;theme:Record<string,string>;features:Record<string,boolean>;settings:Record<string,unknown>;
};
type Category={id:string;name:string;slug:string;sort_order:number;is_active:boolean};
type MenuItem={id:string;category_id:string|null;name:string;description:string;price:number;currency:string;image_url:string;is_available:boolean;is_published:boolean;sort_order:number;dietary_labels:string[]};
type Order={id:string;order_code:string;customer_name:string;customer_note:string;order_type:string;status:string;total:number;currency:string;created_at:string;location_id:string|null};
type Location={id:string;name:string;code:string;location_type:string;qr_token:string;is_active:boolean};
type Tab="overview"|"orders"|"menu"|"locations"|"settings";
const layoutNames:Record<string,string>={"warm-cafe":"Warm café","modern-bistro":"Modern bistro","hotel-room-service":"Hotel room service","minimal-menu":"Minimal menu"};
const layoutDescriptions:Record<string,string>={"warm-cafe":"Warm neutrals, editorial photography and a relaxed café feel.","modern-bistro":"Bold food imagery, strong type and a contemporary restaurant identity.","hotel-room-service":"Polished hospitality layout with room-service-first navigation.","minimal-menu":"Lightweight, clean and product-focused for quick browsing."};
const featureNames:Record<string,string>={dine_in_qr:"Dine-in QR ordering",online_ordering:"Online ordering",takeaway:"Takeaway",room_service:"Room service",item_customization:"Item customisation",online_payment:"Online payments",multi_branch:"Multiple branches",multi_language:"Multiple languages"};
const formatMoney=(value:number,currency="NPR")=>currency+" "+Number(value||0).toLocaleString("en-IN");

export function CafeAdminPortal(){
 const db=()=>getSupabase();
 const [checking,setChecking]=useState(true);
 const [signedIn,setSignedIn]=useState(false);
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const [userEmail,setUserEmail]=useState("");
 const [role,setRole]=useState("staff");
 const [tenants,setTenants]=useState<Tenant[]>([]);
 const [tenantId,setTenantId]=useState("");
 const [tab,setTab]=useState<Tab>("overview");
 const [categories,setCategories]=useState<Category[]>([]);
 const [items,setItems]=useState<MenuItem[]>([]);
 const [orders,setOrders]=useState<Order[]>([]);
 const [locations,setLocations]=useState<Location[]>([]);
 const [loadingData,setLoadingData]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [search,setSearch]=useState("");
 const [categoryName,setCategoryName]=useState("");
 const [itemDraft,setItemDraft]=useState({name:"",description:"",price:"",image_url:"",category_id:"",currency:"NPR"});
 const [locationDraft,setLocationDraft]=useState({name:"",code:"",location_type:"table"});
 const [orderFilter,setOrderFilter]=useState("all");

 const tenant=tenants.find(row=>row.id===tenantId)||null;
 const filteredItems=useMemo(()=>items.filter(item=>(!search||(item.name+" "+item.description).toLowerCase().includes(search.toLowerCase()))),[items,search]);
 const newOrders=orders.filter(order=>order.status==="new").length;

 const loadOrders=useCallback(async(id:string)=>{
  const {data,error}=await db().from("pd_cafe_orders").select("*").eq("tenant_id",id).order("created_at",{ascending:false}).limit(100);
  if(error)throw error;
  setOrders((data||[]) as Order[]);
 },[]);

 const loadTenantData=useCallback(async(id:string)=>{
  setLoadingData(true);
  try{
   const [categoryResult,itemResult,locationResult,orderResult]=await Promise.all([
    db().from("pd_cafe_categories").select("*").eq("tenant_id",id).order("sort_order"),
    db().from("pd_cafe_menu_items").select("*").eq("tenant_id",id).order("sort_order"),
    db().from("pd_cafe_locations").select("*").eq("tenant_id",id).order("sort_order"),
    db().from("pd_cafe_orders").select("*").eq("tenant_id",id).order("created_at",{ascending:false}).limit(100)
   ]);
   for(const result of [categoryResult,itemResult,locationResult,orderResult])if(result.error)throw result.error;
   setCategories((categoryResult.data||[]) as Category[]);
   setItems((itemResult.data||[]) as MenuItem[]);
   setLocations((locationResult.data||[]) as Location[]);
   setOrders((orderResult.data||[]) as Order[]);
  }catch(reason){setError(reason instanceof Error?reason.message:"Could not load this business workspace.")}
  finally{setLoadingData(false)}
 },[]);

 const loadAccess=useCallback(async()=>{
  setError("");
  const {data:{user},error:authError}=await db().auth.getUser();
  if(authError||!user){setSignedIn(false);setTenants([]);setTenantId("");return}
  setUserEmail(user.email||"");
  const {data:members,error:memberError}=await db().from("pd_cafe_members").select("tenant_id,role").eq("user_id",user.id);
  if(memberError)throw memberError;
  const memberRows=(members||[]) as {tenant_id:string;role:string}[];
  if(!memberRows.length){setSignedIn(true);setTenants([]);setTenantId("");return}
  const ids=memberRows.map(row=>row.tenant_id);
  const {data:tenantRows,error:tenantError}=await db().from("pd_cafe_tenants").select("*").in("id",ids).order("name");
  if(tenantError)throw tenantError;
  setTenants((tenantRows||[]) as Tenant[]);
  const requested=new URLSearchParams(window.location.search).get("tenant");
  const nextTenant=(tenantRows||[]).find((row:Tenant)=>row.slug===requested) as Tenant|undefined;
  setTenantId(nextTenant?.id||(tenantRows?.[0] as Tenant|undefined)?.id||"");
  setRole(memberRows.find(row=>row.tenant_id===(nextTenant?.id||(tenantRows?.[0] as Tenant|undefined)?.id))?.role||"staff");
  setSignedIn(true);
 },[]);

 useEffect(()=>{
  let active=true;
  setChecking(true);
  loadAccess().catch(reason=>{if(active)setError(reason instanceof Error?reason.message:"Could not verify access.")}).finally(()=>{if(active)setChecking(false)});
  return()=>{active=false};
 },[loadAccess]);

 useEffect(()=>{
  if(tenantId)void loadTenantData(tenantId);
  else{setCategories([]);setItems([]);setLocations([]);setOrders([])}
 },[tenantId,loadTenantData]);

 useEffect(()=>{
  if(!tenantId||!signedIn)return;
  const channel=db().channel("cafe-orders-"+tenantId)
   .on("postgres_changes",{event:"*",schema:"public",table:"pd_cafe_orders",filter:"tenant_id=eq."+tenantId},()=>{void loadOrders(tenantId)})
   .subscribe();
  return()=>{void db().removeChannel(channel)};
 },[tenantId,signedIn,loadOrders]);

 async function signIn(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError("");
  try{
   const {error}=await db().auth.signInWithPassword({email:email.trim(),password});
   if(error)throw error;
   await loadAccess();
   setPassword("");
  }catch(reason){setError(reason instanceof Error?reason.message:"Unable to sign in.")}
  finally{setBusy(false)}
 }
 async function signOut(){await db().auth.signOut();setSignedIn(false);setUserEmail("");setTenants([]);setTenantId("");setTab("overview")}
 async function addCategory(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!tenant)return;
  const name=categoryName.trim();const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  if(!slug){setError("Enter a category name using English letters or numbers.");return}
  setBusy(true);setError("");
  try{
   const {error}=await db().from("pd_cafe_categories").insert({tenant_id:tenant.id,name,slug,sort_order:categories.length+1});
   if(error)throw error;
   setCategoryName("");await loadTenantData(tenant.id);setNotice("Menu category added.");
  }catch(reason){setError(reason instanceof Error?reason.message:"Could not add category.")}
  finally{setBusy(false)}
 }
 async function addMenuItem(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!tenant)return;
  const price=Number(itemDraft.price);
  if(!itemDraft.name.trim()||!Number.isFinite(price)||price<0){setError("Enter an item name and a valid price.");return}
  setBusy(true);setError("");
  try{
   const {error}=await db().from("pd_cafe_menu_items").insert({
    tenant_id:tenant.id,name:itemDraft.name.trim(),description:itemDraft.description.trim(),
    price,currency:itemDraft.currency||"NPR",image_url:itemDraft.image_url.trim(),
    category_id:itemDraft.category_id||null,sort_order:items.length+1,is_available:true,is_published:true
   });
   if(error)throw error;
   setItemDraft({name:"",description:"",price:"",image_url:"",category_id:"",currency:"NPR"});
   await loadTenantData(tenant.id);setNotice("Menu item added to this business only.");
  }catch(reason){setError(reason instanceof Error?reason.message:"Could not add menu item.")}
  finally{setBusy(false)}
 }
 async function toggleItem(item:MenuItem){
  const {error}=await db().from("pd_cafe_menu_items").update({is_available:!item.is_available,updated_at:new Date().toISOString()}).eq("id",item.id).eq("tenant_id",tenant?.id);
  if(error)setError(error.message);else{setItems(rows=>rows.map(row=>row.id===item.id?{...row,is_available:!row.is_available}:row));setNotice(item.name+(item.is_available?" marked unavailable.":" marked available."))}
 }
 async function addLocation(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!tenant)return;
  const name=locationDraft.name.trim();const code=(locationDraft.code.trim()||name).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  if(!name||!code){setError("Enter a location name and code.");return}
  setBusy(true);setError("");
  try{
   const {error}=await db().from("pd_cafe_locations").insert({tenant_id:tenant.id,name,code,location_type:locationDraft.location_type,sort_order:locations.length+1});
   if(error)throw error;
   setLocationDraft({name:"",code:"",location_type:"table"});await loadTenantData(tenant.id);setNotice("Table or room added.");
  }catch(reason){setError(reason instanceof Error?reason.message:"Could not add location.")}
  finally{setBusy(false)}
 }
 async function setOrderStatus(order:Order,status:string){
  if(!tenant)return;
  const {error}=await db().from("pd_cafe_orders").update({status,updated_at:new Date().toISOString()}).eq("id",order.id).eq("tenant_id",tenant.id);
  if(error)setError(error.message);
  else{setOrders(rows=>rows.map(row=>row.id===order.id?{...row,status}:row));setNotice("Order "+order.order_code+" updated.");}
 }
 async function refresh(){if(tenant)await loadTenantData(tenant.id)}
 function updateRole(nextTenantId:string){setTenantId(nextTenantId);setRole("staff");void loadAccess().then(()=>{const id=nextTenantId;const match=tenants.find(row=>row.id===id);if(match)setTenantId(id)}).catch(()=>undefined)}

 if(checking)return <main className="cafe-admin-auth"><div className="cafe-admin-auth-card"><span className="cafe-admin-brand-mark"><Coffee size={22}/></span><p>Checking workspace access…</p></div></main>;
 if(!signedIn)return <main className="cafe-admin-auth"><div className="cafe-admin-auth-card">
  <Link href="/" className="cafe-admin-back"><ArrowLeft size={15}/> Pentimo Digital</Link>
  <span className="cafe-admin-brand-mark"><Coffee size={22}/></span>
  <div className="cafe-admin-overline">BUSINESS WORKSPACE</div><h1>Your café.<br/>Your dashboard.</h1>
  <p>Sign in to manage your own menu, orders and service locations. This is separate from Pentimo Digital's website admin.</p>
  <form onSubmit={signIn} className="cafe-admin-login-form">
   <label>Email address<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
   <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>
   <button type="submit" disabled={busy}>{busy?"Signing in…":"Sign in to business workspace"} <ArrowUpRight size={16}/></button>
  </form>
  {error&&<p className="cafe-admin-error">{error}</p>}
  <small>Business accounts are created and authorised by Pentimo Digital. Self-registration is disabled.</small>
 </div></main>;

 if(!tenants.length)return <main className="cafe-admin-auth"><div className="cafe-admin-auth-card">
  <span className="cafe-admin-brand-mark"><ShieldCheck size={22}/></span><div className="cafe-admin-overline">ACCESS NOT ASSIGNED</div>
  <h1>Your business workspace is not ready yet.</h1><p>You are signed in as <strong>{userEmail}</strong>, but no café, restaurant or hotel workspace has been assigned to this account.</p>
  {error&&<p className="cafe-admin-error">{error}</p>}
  <button className="cafe-admin-logout" onClick={()=>void signOut()}><LogOut size={15}/> Sign out</button>
  <Link href="/contact" className="cafe-admin-contact">Contact Pentimo Digital <ArrowUpRight size={15}/></Link>
 </div></main>;

 if(!tenant)return <main className="cafe-admin-auth"><div className="cafe-admin-auth-card">Loading workspace…</div></main>;

 const tabs:[Tab,string,typeof Store][]=[
  ["overview","Overview",Store],["orders","Orders",Bell],["menu","Menu manager",Utensils],["locations","Tables & rooms",MapPin],["settings","Workspace",Settings]
 ];
 const visibleOrders=orders.filter(order=>orderFilter==="all"||order.status===orderFilter);

 return <main className="cafe-admin-shell">
  <aside className="cafe-admin-sidebar">
   <Link href="/" className="cafe-admin-brand"><span><Coffee size={20}/></span><div><strong>Pentimo</strong><small>BUSINESS PORTAL</small></div></Link>
   <div className="cafe-admin-side-label">YOUR BUSINESS</div>
   <div className="cafe-admin-tenant-picker"><Store size={16}/><select value={tenantId} onChange={e=>updateRole(e.target.value)} aria-label="Choose business workspace">{tenants.map(row=><option key={row.id} value={row.id}>{row.name}</option>)}</select><ChevronDown size={14}/></div>
   <nav aria-label="Business management">{tabs.map(([id,label,Icon])=><button key={id} onClick={()=>setTab(id)} className={tab===id?"active":""}><Icon size={17}/>{label}{id==="orders"&&newOrders>0&&<i>{newOrders}</i>}</button>)}</nav>
   <div className="cafe-admin-side-bottom"><span className="cafe-admin-role">{role}</span><span className="cafe-admin-user-email">{userEmail}</span><button onClick={()=>void signOut()}><LogOut size={15}/> Sign out</button><Link href="/work"><ArrowLeft size={14}/> Back to Pentimo</Link></div>
  </aside>
  <section className="cafe-admin-content">
   <header className="cafe-admin-topbar"><div><span>BUSINESS WORKSPACE / {tenant.business_type.toUpperCase()}</span><h1>{tenant.name}</h1></div><div className="cafe-admin-top-actions"><span className={tenant.status==="active"?"cafe-tenant-active":"cafe-tenant-paused"}>{tenant.status==="active"?"Public menu active":"Project paused"}</span><button onClick={()=>void refresh()} aria-label="Refresh workspace"><RefreshCw size={16}/></button><button className="cafe-admin-mobile-signout" onClick={()=>void signOut()} aria-label="Sign out"><LogOut size={16}/></button></div></header>
   {tenant.status==="paused"&&<div className="cafe-admin-paused-banner"><ShieldCheck size={18}/><div><strong>This project is paused by Pentimo Digital.</strong><span>Your menu can still be reviewed here, but customer ordering is disabled until the project is reactivated.</span></div></div>}
   {error&&<div className="cafe-admin-alert error">{error}</div>}{notice&&<div className="cafe-admin-alert success"><Check size={15}/>{notice}<button onClick={()=>setNotice("")} aria-label="Dismiss"><X size={14}/></button></div>}
   {loadingData?<div className="cafe-admin-loading">Loading your business data…</div>:<>
    {tab==="overview"&&<div className="cafe-admin-view">
     <div className="cafe-admin-welcome"><div><div className="cafe-admin-overline">BUSINESS OVERVIEW</div><h2>Good service starts here.</h2><p>Keep your menu current and your team up to date with incoming orders.</p></div><span><Clock3 size={15}/> Orders update live</span></div>
     <div className="cafe-admin-metrics"><article><small>Menu items</small><strong>{items.length}</strong><span>Across your categories</span></article><article><small>New orders</small><strong>{newOrders}</strong><span>Waiting for attention</span></article><article><small>Locations</small><strong>{locations.length}</strong><span>Tables, rooms and counters</span></article><article><small>Available items</small><strong>{items.filter(item=>item.is_available).length}</strong><span>Visible and orderable</span></article></div>
     <div className="cafe-admin-overview-grid"><article className="cafe-admin-card"><div className="cafe-admin-card-title"><div><strong>Recent orders</strong><small>Updates automatically when an order changes</small></div><button onClick={()=>setTab("orders")}>View all <ArrowUpRight size={14}/></button></div>{orders.slice(0,5).length?orders.slice(0,5).map(order=><div className="cafe-admin-recent-order" key={order.id}><div><strong>#{order.order_code}</strong><small>{order.customer_name||"Guest"} · {new Date(order.created_at).toLocaleString()}</small></div><b>{formatMoney(order.total,order.currency)}</b><span className={"cafe-order-status "+order.status}>{order.status}</span></div>):<div className="cafe-admin-empty">No orders have been received for this business yet.</div>}</article>
      <article className="cafe-admin-card cafe-admin-quick-card"><div className="cafe-admin-card-title"><div><strong>Quick actions</strong><small>Common tasks for your team</small></div></div><button onClick={()=>setTab("menu")}><Utensils size={18}/><span><strong>Manage menu</strong><small>Add dishes, prices and photos</small></span><ArrowUpRight size={15}/></button><button onClick={()=>setTab("locations")}><QrCodeIcon/><span><strong>Manage tables and rooms</strong><small>Prepare QR locations</small></span><ArrowUpRight size={15}/></button><button onClick={()=>setTab("settings")}><LayoutTemplate size={18}/><span><strong>View design and features</strong><small>See the layout assigned by Pentimo</small></span><ArrowUpRight size={15}/></button></article></div>
    </div>}
    {tab==="orders"&&<div className="cafe-admin-view"><div className="cafe-admin-view-heading"><div><div className="cafe-admin-overline">ORDER MANAGEMENT</div><h2>Orders from your guests.</h2><p>Order status changes are shared with connected dashboards in real time.</p></div><select value={orderFilter} onChange={e=>setOrderFilter(e.target.value)}><option value="all">All orders</option>{["new","accepted","preparing","ready","served","cancelled"].map(status=><option key={status}>{status}</option>)}</select></div>
     <div className="cafe-admin-card">{visibleOrders.length?visibleOrders.map(order=><article className="cafe-admin-order-card" key={order.id}><div className="cafe-admin-order-head"><div><strong>Order #{order.order_code}</strong><small>{order.customer_name||"Guest"} · {new Date(order.created_at).toLocaleString()}</small></div><b>{formatMoney(order.total,order.currency)}</b></div><p>{order.customer_note||"No special instructions."}</p><div className="cafe-admin-order-controls"><span className={"cafe-order-status "+order.status}>{order.status}</span><select value={order.status} onChange={e=>void setOrderStatus(order,e.target.value)}>{["new","accepted","preparing","ready","served","cancelled"].map(status=><option key={status}>{status}</option>)}</select></div></article>):<div className="cafe-admin-empty">No orders match this filter yet.</div>}</div>
    </div>}
    {tab==="menu"&&<div className="cafe-admin-view"><div className="cafe-admin-view-heading"><div><div className="cafe-admin-overline">YOUR MENU</div><h2>Keep your menu up to date.</h2><p>Menu items and categories are private to {tenant.name}.</p></div><label className="cafe-admin-search"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search menu"/></label></div>
     <div className="cafe-admin-menu-grid"><section className="cafe-admin-card"><div className="cafe-admin-card-title"><div><strong>Menu categories</strong><small>Organise dishes and drinks</small></div></div><form className="cafe-admin-inline-form" onSubmit={addCategory}><input value={categoryName} onChange={e=>setCategoryName(e.target.value)} placeholder="e.g. Breakfast" required/><button disabled={busy}><Plus size={15}/> Add</button></form><div className="cafe-admin-category-chips">{categories.map(category=><span key={category.id}>{category.name}</span>)}</div></section>
      <section className="cafe-admin-card"><div className="cafe-admin-card-title"><div><strong>Add a menu item</strong><small>Add it only to this business's menu</small></div></div><form className="cafe-admin-item-form" onSubmit={addMenuItem}><label>Item name<input required value={itemDraft.name} onChange={e=>setItemDraft(row=>({...row,name:e.target.value}))}/></label><label>Price<input type="number" min="0" step="0.01" required value={itemDraft.price} onChange={e=>setItemDraft(row=>({...row,price:e.target.value}))}/></label><label>Description<textarea rows={2} value={itemDraft.description} onChange={e=>setItemDraft(row=>({...row,description:e.target.value}))}/></label><label>Category<select value={itemDraft.category_id} onChange={e=>setItemDraft(row=>({...row,category_id:e.target.value}))}><option value="">Uncategorised</option>{categories.map(row=><option value={row.id} key={row.id}>{row.name}</option>)}</select></label><label>Food image URL<input value={itemDraft.image_url} onChange={e=>setItemDraft(row=>({...row,image_url:e.target.value}))} placeholder="https://…"/></label><label>Currency<select value={itemDraft.currency} onChange={e=>setItemDraft(row=>({...row,currency:e.target.value}))}><option>NPR</option><option>USD</option><option>INR</option></select></label><button disabled={busy}><Plus size={15}/> Add menu item</button></form></section></div>
     <div className="cafe-admin-card cafe-admin-menu-table"><div className="cafe-admin-card-title"><div><strong>Current items</strong><small>{filteredItems.length} shown</small></div></div>{filteredItems.length?filteredItems.map(item=><article className="cafe-admin-menu-row" key={item.id}><div className="cafe-admin-menu-photo" style={item.image_url?{backgroundImage:"url("+item.image_url+")"}:{}}><Utensils size={19}/></div><div className="cafe-admin-menu-info"><strong>{item.name}</strong><small>{categories.find(category=>category.id===item.category_id)?.name||"Uncategorised"} · {item.description}</small></div><b>{formatMoney(item.price,item.currency)}</b><span className={item.is_available?"cafe-item-live":"cafe-item-off"}>{item.is_available?"Available":"Sold out"}</span><button onClick={()=>void toggleItem(item)}>{item.is_available?"Mark sold out":"Make available"}</button></article>):<div className="cafe-admin-empty">No menu items yet. Add your first dish above.</div>}</div>
    </div>}
    {tab==="locations"&&<div className="cafe-admin-view"><div className="cafe-admin-view-heading"><div><div className="cafe-admin-overline">QR SERVICE LOCATIONS</div><h2>Tables, rooms and counters.</h2><p>Set up locations for table service, hotel room service and takeaway.</p></div></div>
     <section className="cafe-admin-card"><div className="cafe-admin-card-title"><div><strong>Add a location</strong><small>Every location receives a private QR token</small></div></div><form className="cafe-admin-location-form" onSubmit={addLocation}><label>Display name<input value={locationDraft.name} onChange={e=>setLocationDraft(row=>({...row,name:e.target.value}))} required placeholder="Table 01 / Room 205"/></label><label>Code<input value={locationDraft.code} onChange={e=>setLocationDraft(row=>({...row,code:e.target.value}))} placeholder="Auto from name"/></label><label>Location type<select value={locationDraft.location_type} onChange={e=>setLocationDraft(row=>({...row,location_type:e.target.value}))}><option value="table">Dine-in table</option><option value="room">Hotel room</option><option value="counter">Counter</option><option value="takeaway">Takeaway</option></select></label><button disabled={busy}><Plus size={15}/> Add location</button></form>
      <div className="cafe-admin-locations-grid">{locations.map(location=><article key={location.id}><span><QrCodeIcon/></span><strong>{location.name}</strong><small>{location.location_type} · {location.code}</small><code>{location.qr_token.slice(0,8)}…</code><i>{location.is_active?"Active":"Disabled"}</i></article>)}</div>
     </section>
    </div>}
    {tab==="settings"&&<div className="cafe-admin-view"><div className="cafe-admin-overline">YOUR WORKSPACE</div><h2>Designed for your business.</h2><p className="cafe-admin-intro">Pentimo Digital manages your approved layout and enabled product features. Your team manages the menu and day-to-day service.</p>
     <div className="cafe-admin-settings-grid"><article><span><LayoutTemplate size={20}/></span><small>ASSIGNED DESIGN</small><h3>{layoutNames[tenant.layout_key]||tenant.layout_key}</h3><p>{layoutDescriptions[tenant.layout_key]||"A dedicated menu design for your business."}</p></article><article><span><Store size={20}/></span><small>BUSINESS TYPE</small><h3>{tenant.business_type.charAt(0).toUpperCase()+tenant.business_type.slice(1)}</h3><p>Independent business workspace and menu.</p></article></div>
     <section className="cafe-admin-card"><div className="cafe-admin-card-title"><div><strong>Enabled features</strong><small>Features managed by Pentimo Digital for this project</small></div></div><div className="cafe-admin-feature-list">{Object.entries(featureNames).map(([key,label])=><span key={key} className={tenant.features?.[key]?"enabled":""}><Check size={13}/>{label}</span>)}</div></section>
    </div>}
   </>}
   <footer className="cafe-admin-footer"><span><ShieldCheck size={15}/> Data for {tenant.name} is isolated from other business workspaces.</span><Link href="/contact">Need help? Contact Pentimo <ArrowUpRight size={14}/></Link></footer>
  </section>
 </main>;
}

function QrCodeIcon(){return <MenuIcon size={19}/>;}
