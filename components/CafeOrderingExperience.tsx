"use client";

import {useMemo,useState} from "react";
import {ArrowUpRight,Bell,Check,CheckCircle2,ChevronDown,Clock3,Coffee,Flame,Leaf,MapPin,Minus,Plus,QrCode,Search,ShoppingBag,SlidersHorizontal,Utensils,X} from "lucide-react";

type MenuCategory="Coffee"|"Breakfast"|"Mains"|"Desserts"|"Cold drinks";
type MenuItem={id:number;name:string;description:string;category:MenuCategory;price:number;image:string;tag?:string;diet?:string;customizable?:boolean};
type CartLine={item:MenuItem;quantity:number;extras:string[]};
const categories=["All","Coffee","Breakfast","Mains","Desserts","Cold drinks"];
const menuItems:MenuItem[]=[
 {id:1,name:"House cappuccino",description:"Double espresso, steamed milk and soft cocoa dust.",category:"Coffee",price:260,image:"https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=900&q=82",tag:"Guest favourite",customizable:true},
 {id:2,name:"Iced vanilla latte",description:"Chilled espresso, milk and house-made vanilla.",category:"Coffee",price:290,image:"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=82",tag:"Refreshing",customizable:true},
 {id:3,name:"Himalayan breakfast",description:"Eggs, toasted sourdough, herbed potatoes and greens.",category:"Breakfast",price:420,image:"https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=900&q=82",tag:"Popular"},
 {id:4,name:"Avocado toast",description:"Sourdough, whipped avocado, lemon and chilli flakes.",category:"Breakfast",price:380,image:"https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=900&q=82",diet:"Vegetarian"},
 {id:5,name:"Crispy chicken burger",description:"Crispy chicken, house slaw, pickles and potato bun.",category:"Mains",price:520,image:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=82",tag:"Bestseller"},
 {id:6,name:"Creamy mushroom pasta",description:"Pan-seared mushrooms, parmesan and fresh herbs.",category:"Mains",price:560,image:"https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=82",diet:"Vegetarian"},
 {id:7,name:"Dark chocolate cake",description:"Rich cocoa sponge with a smooth chocolate ganache.",category:"Desserts",price:320,image:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=82",tag:"Sweet pick"},
 {id:8,name:"Strawberry cooler",description:"Fresh strawberry, citrus and sparkling water.",category:"Cold drinks",price:240,image:"https://images.unsplash.com/photo-1513558161293-caf765edfd47?auto=format&fit=crop&w=900&q=82"}
];
const extras=[{name:"Extra espresso shot",price:70},{name:"Oat milk",price:60},{name:"Vanilla syrup",price:40}];
const money=(value:number)=>"NPR "+value.toLocaleString("en-IN");

function OwnerDashboard(){
 const [tab,setTab]=useState<"orders"|"menu"|"tables">("orders");
 const [accepted,setAccepted]=useState<number[]>([102]);
 return <div className="cafe-owner-dashboard">
  <aside className="cafe-dashboard-sidebar">
   <div className="cafe-dashboard-brand"><span><Coffee size={19}/></span><div><strong>daily table</strong><small>OWNER STUDIO</small></div></div>
   <div className="cafe-dashboard-label">WORKSPACE</div>
   {([{id:"orders",label:"Live orders",icon:Bell},{id:"menu",label:"Menu manager",icon:Utensils},{id:"tables",label:"Tables & QR",icon:QrCode}] as const).map(({id,label,icon:Icon})=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}><Icon size={17}/>{label}{id==="orders"&&<i>3</i>}</button>)}
   <div className="cafe-dashboard-help"><span>DEMO WORKSPACE</span><p>This is a preview of the tools a café owner could use.</p></div>
  </aside>
  <div className="cafe-dashboard-main">
   <div className="cafe-dashboard-top"><div><small>THE DAILY TABLE / KATHMANDU</small><h3>{tab==="orders"?"Live order overview":tab==="menu"?"Menu manager":"Tables & QR codes"}</h3></div><span className="cafe-online"><i/> Store open</span></div>
   {tab==="orders"&&<>
    <div className="cafe-dashboard-stats"><article><small>New orders</small><strong>03</strong><span>Needs attention</span></article><article><small>Preparing</small><strong>05</strong><span>In the kitchen</span></article><article><small>Served today</small><strong>28</strong><span>Sample demo data</span></article></div>
    <div className="cafe-dashboard-panel"><div className="cafe-dashboard-panel-head"><div><strong>Incoming orders</strong><small>Example orders for the dashboard preview</small></div><span>LIVE PREVIEW</span></div>
     {[{id:102,table:"Table 04",time:"2 min ago",name:"2 × House cappuccino · 1 × Avocado toast",price:900,status:"New"},{id:103,table:"Room 205",time:"5 min ago",name:"1 × Crispy chicken burger · 1 × Iced vanilla latte",price:810,status:"New"},{id:104,table:"Table 09",time:"8 min ago",name:"2 × Himalayan breakfast",price:840,status:"Preparing"}].map(order=><div className="cafe-order-row" key={order.id}><div className="cafe-order-id"><strong>#{order.id}</strong><small>{order.time}</small></div><div className="cafe-order-detail"><strong>{order.table}</strong><small>{order.name}</small></div><div className="cafe-order-total"><strong>{money(order.price)}</strong><span className={accepted.includes(order.id)?"accepted":order.status.toLowerCase()}>{accepted.includes(order.id)?"Accepted":order.status}</span></div><button onClick={()=>setAccepted(current=>current.includes(order.id)?current.filter(x=>x!==order.id):[...current,order.id])}>{accepted.includes(order.id)?"Undo":"Accept"}</button></div>)}
    </div>
   </>}
   {tab==="menu"&&<div className="cafe-dashboard-panel"><div className="cafe-dashboard-panel-head"><div><strong>Your menu</strong><small>Example items and editable availability states</small></div><button className="cafe-dashboard-add" type="button" disabled title="Menu editing is part of the full product build"><Plus size={14}/> Add item</button></div>{menuItems.slice(0,5).map(item=><div className="cafe-menu-manage-row" key={item.id}><div className="cafe-menu-manage-photo" style={{backgroundImage:"url("+item.image+")"}}/><div><strong>{item.name}</strong><small>{item.category} · {money(item.price)}</small></div><span className="cafe-online"><i/> Available</span><button type="button" aria-label={"Edit "+item.name} disabled title="Menu editing is part of the full product build"><SlidersHorizontal size={15}/></button></div>)}</div>}
   {tab==="tables"&&<div className="cafe-dashboard-panel"><div className="cafe-dashboard-panel-head"><div><strong>Table and room QR codes</strong><small>Each printed code opens the right ordering location</small></div><button className="cafe-dashboard-add"><QrCode size={14}/> Create QR</button></div><div className="cafe-table-grid">{["Table 01","Table 02","Table 03","Table 04","Table 05","Room 205"].map((table,index)=><article key={table}><QrCode size={33}/><strong>{table}</strong><small>{index===5?"Room service":"Dine-in"} · Active</small><button type="button" disabled title="QR generation is part of the full product build">View QR</button></article>)}</div></div>}
   <p className="cafe-dashboard-footnote">Sample interface only. Real orders, menu editing and QR generation are part of the production build scope.</p>
  </div>
 </div>;
}

export function CafeOrderingExperience(){
 const [view,setView]=useState<"guest"|"owner">("guest");
 const [category,setCategory]=useState("All");
 const [search,setSearch]=useState("");
 const [location,setLocation]=useState("Table 08");
 const [cart,setCart]=useState<CartLine[]>([]);
 const [customItem,setCustomItem]=useState<MenuItem|null>(null);
 const [selectedExtras,setSelectedExtras]=useState<string[]>([]);
 const [orderNote,setOrderNote]=useState("");
 const [customerName,setCustomerName]=useState("");
 const [placed,setPlaced]=useState(false);
 const [showMobileCart,setShowMobileCart]=useState(false);

 const filtered=useMemo(()=>menuItems.filter(item=>(category==="All"||item.category===category)&&((item.name+" "+item.description).toLowerCase().includes(search.toLowerCase()))),[category,search]);
 const total=cart.reduce((sum,line)=>sum+(line.item.price+line.extras.reduce((extraSum,name)=>extraSum+(extras.find(extra=>extra.name===name)?.price||0),0))*line.quantity,0);
 const count=cart.reduce((sum,line)=>sum+line.quantity,0);

 function addToCart(item:MenuItem,chosen:string[]=[]){
  setPlaced(false);
  const lineKey=item.id+"-"+chosen.slice().sort().join("|");
  setCart(current=>{
   const existing=current.find(line=>line.item.id+"-"+line.extras.slice().sort().join("|")===lineKey);
   return existing?current.map(line=>line===existing?{...line,quantity:line.quantity+1}:line):[...current,{item,quantity:1,extras:chosen}];
  });
  setCustomItem(null);setSelectedExtras([]);
 }
 function changeQuantity(index:number,delta:number){
  setPlaced(false);
  setCart(current=>current.map((line,i)=>i===index?{...line,quantity:line.quantity+delta}:line).filter(line=>line.quantity>0));
 }
 function placeOrder(){
  if(!cart.length)return;
  setPlaced(true);
  setShowMobileCart(false);
 }
 const orderSummary=<div className="cafe-cart-card">
  <div className="cafe-cart-heading"><div><span className="cafe-cart-icon"><ShoppingBag size={18}/></span><div><strong>Your order</strong><small>{count} {count===1?"item":"items"} in your basket</small></div></div><span className="cafe-cart-number">{String(count).padStart(2,"0")}</span></div>
  {placed?<div className="cafe-order-success"><span><CheckCircle2 size={28}/></span><h3>Order preview created!</h3><p>Your sample order for <strong>{location}</strong> is ready. In a live system, it would now appear in the café's order dashboard.</p><button onClick={()=>{setCart([]);setPlaced(false);setOrderNote("");setCustomerName("")}}>Start another order</button></div>:
   <>
    {cart.length===0?<div className="cafe-cart-empty"><ShoppingBag size={25}/><strong>Your basket is empty</strong><p>Add something delicious from the menu to get started.</p></div>:
     <div className="cafe-cart-lines">{cart.map((line,index)=><div className="cafe-cart-line" key={line.item.id+"-"+line.extras.join("|")}><div><strong>{line.item.name}</strong><small>{line.extras.length?line.extras.join(", "):"Regular serving"}</small><b>{money((line.item.price+line.extras.reduce((a,n)=>a+(extras.find(x=>x.name===n)?.price||0),0))*line.quantity)}</b></div><div className="cafe-quantity-control"><button onClick={()=>changeQuantity(index,-1)} aria-label={"Remove one "+line.item.name}><Minus size={13}/></button><span>{line.quantity}</span><button onClick={()=>changeQuantity(index,1)} aria-label={"Add one "+line.item.name}><Plus size={13}/></button></div></div>)}</div>}
    <div className="cafe-order-fields"><label>Where should we serve you?<span><MapPin size={14}/></span><select value={location} onChange={event=>setLocation(event.target.value)}><option>Table 08</option><option>Table 04</option><option>Table 12</option><option>Room 205</option><option>Takeaway counter</option></select><ChevronDown size={14}/></label>
     <label>Your name <input value={customerName} onChange={event=>setCustomerName(event.target.value)} placeholder="Optional"/></label>
     <label>Special instructions <textarea value={orderNote} onChange={event=>setOrderNote(event.target.value)} placeholder="Allergies, less spicy, no onions…" rows={2}/></label>
    </div>
    <div className="cafe-cart-total"><span>Estimated total</span><strong>{money(total)}</strong></div>
    <button className="cafe-place-order" onClick={placeOrder} disabled={!cart.length}>Send order <ArrowUpRight size={17}/></button>
    <p className="cafe-cart-small"><Check size={13}/> No payment is collected in this demo.</p>
   </>}
 </div>;

 return <div className="cafe-demo-app">
  <div className="cafe-demo-switcher"><div><span className="cafe-demo-live-dot"/> INTERACTIVE DEMO</div><div className="cafe-demo-tabs"><button className={view==="guest"?"active":""} onClick={()=>setView("guest")}><Smartphone size={15}/> Guest menu</button><button className={view==="owner"?"active":""} onClick={()=>setView("owner")}><SlidersHorizontal size={15}/> Owner dashboard</button></div></div>
  {view==="guest"?<div className="cafe-guest-app">
    <header className="cafe-store-header"><div className="cafe-store-brand"><span><Coffee size={21}/></span><div><strong>the daily table</strong><small>CAFÉ · KATHMANDU</small></div></div><div className="cafe-store-meta"><span><Clock3 size={14}/> Open · 8 AM – 9 PM</span><span><MapPin size={14}/> Lazimpat, Kathmandu</span></div><button className="cafe-guest-bag" onClick={()=>setShowMobileCart(true)}><ShoppingBag size={17}/><i>{count}</i></button></header>
    <div className="cafe-store-banner"><div><small>FRESHLY PREPARED, JUST FOR YOU</small><h3>Good food.<br/><em>Good moments.</em></h3><p>Find your favourite, make it yours, and we’ll take it from here.</p><span><Flame size={13}/> Made fresh when you order</span></div><div className="cafe-banner-image" aria-hidden="true"/></div>
    <div className="cafe-location-strip"><div><QrCode size={16}/><span>YOU ARE ORDERING FROM</span><strong>{location}</strong></div><span>Menu prices in NPR</span></div>
    <div className="cafe-menu-layout">
     <section className="cafe-menu-area">
      <div className="cafe-menu-intro"><div><small>OUR MENU</small><h3>Find your favourite.</h3></div><div className="cafe-menu-search"><Search size={16}/><input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search dishes…"/></div></div>
      <div className="cafe-category-list">{categories.map(item=><button key={item} className={category===item?"active":""} onClick={()=>setCategory(item)}>{item}</button>)}</div>
      <div className="cafe-menu-results"><span>{filtered.length} items</span><span><Leaf size={13}/> Vegetarian options marked</span></div>
      <div className="cafe-menu-grid">{filtered.map(item=><article className="cafe-menu-item" key={item.id}>
       <div className="cafe-menu-item-image"><img src={item.image} alt={item.name} loading="lazy"/>{item.tag&&<span>{item.tag}</span>}</div>
       <div className="cafe-menu-item-copy"><div className="cafe-menu-title"><h4>{item.name}</h4>{item.diet&&<span><Leaf size={12}/> {item.diet}</span>}</div><p>{item.description}</p><div className="cafe-menu-item-bottom"><strong>{money(item.price)}</strong><div>{item.customizable&&<button className="cafe-customize-btn" onClick={()=>{setCustomItem(item);setSelectedExtras([])}}>Options</button>}<button className="cafe-add-btn" onClick={()=>addToCart(item)} aria-label={"Add "+item.name+" to order"}><Plus size={16}/></button></div></div></div>
      </article>)}</div>
      {filtered.length===0&&<div className="cafe-no-results"><Search size={22}/><strong>No menu items found</strong><span>Try a different search or category.</span></div>}
     </section>
     <aside className="cafe-order-aside">{orderSummary}</aside>
    </div>
    <footer className="cafe-store-footer"><span><Coffee size={15}/> the daily table</span><small>Have a question? Ask our team at the counter.</small><span>Powered by <strong>Pentimo Digital</strong></span></footer>
    {showMobileCart&&<div className="cafe-mobile-cart-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)setShowMobileCart(false)}}><div className="cafe-mobile-cart-sheet"><div className="cafe-mobile-cart-title"><strong>Your order</strong><button onClick={()=>setShowMobileCart(false)} aria-label="Close cart"><X size={19}/></button></div>{orderSummary}</div></div>}
    {customItem&&<div className="cafe-custom-modal-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)setCustomItem(null)}}><section className="cafe-custom-modal"><button className="cafe-custom-close" onClick={()=>setCustomItem(null)} aria-label="Close customisation"><X size={18}/></button><img src={customItem.image} alt={customItem.name}/><div className="cafe-custom-content"><small>{customItem.category.toUpperCase()} · CUSTOMISE</small><h3>{customItem.name}</h3><p>{customItem.description}</p><strong>Add something extra</strong>{extras.map(extra=><label key={extra.name}><span><input type="checkbox" checked={selectedExtras.includes(extra.name)} onChange={event=>setSelectedExtras(current=>event.target.checked?[...current,extra.name]:current.filter(value=>value!==extra.name))}/>{extra.name}</span><b>+{money(extra.price)}</b></label>)}<button className="cafe-place-order" onClick={()=>addToCart(customItem,selectedExtras)}>Add to order · {money(customItem.price+selectedExtras.reduce((sum,name)=>sum+(extras.find(extra=>extra.name===name)?.price||0),0))}</button></div></section></div>}
   </div>:<OwnerDashboard/>}
 </div>;
}
