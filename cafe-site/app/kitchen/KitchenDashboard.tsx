"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Bell,
  Check,
  CheckCircle2,
  ChefHat,
  CircleDollarSign,
  Clock3,
  Eye,
  EyeOff,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  PackageCheck,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  Utensils,
  X,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";

type Tenant = {
  id: string;
  name: string;
  slug: string;
  status: "active" | "paused";
  features: Record<string, boolean>;
  settings: Record<string, unknown>;
};

type CafeOrder = {
  id: string;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  customer_note: string;
  fulfillment_type: "pickup" | "delivery";
  status: "new" | "accepted" | "preparing" | "ready" | "served" | "cancelled";
  total: number;
  currency: string;
  payment_method: string;
  payment_status: string;
  created_at: string;
};

type OrderLine = {
  id: string;
  order_id: string;
  item_name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
};

type MenuCategory = {
  id: string;
  name: string;
  slug: string;
};

type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  image_url: string;
  category_id: string | null;
  is_available: boolean;
  is_published: boolean;
};

type Tab = "overview" | "orders" | "menu" | "settings";

const formatMoney = (value: number, currency = "NPR") =>
  currency + " " + Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

const orderStatuses: CafeOrder["status"][] = [
  "new",
  "accepted",
  "preparing",
  "ready",
  "served",
  "cancelled",
];

export default function KitchenDashboard() {
  const db = getSupabase();
  const [user, setUser] = useState<User | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [role, setRole] = useState("staff");
  const [tab, setTab] = useState<Tab>("overview");
  const [orders, setOrders] = useState<CafeOrder[]>([]);
  const [orderLines, setOrderLines] = useState<OrderLine[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [orderFilter, setOrderFilter] = useState("all");
  const [showAddItem, setShowAddItem] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [categoryDraft, setCategoryDraft] = useState("");
  const [itemDraft, setItemDraft] = useState({
    name: "",
    description: "",
    price: "",
    category_id: "",
    image_url: "",
  });

  const loadWorkspace = useCallback(async (signedInUser: User) => {
    setLoadingData(true);
    setError("");
    try {
      const { data: tenantData, error: tenantError } = await db
        .from("pd_cafe_tenants")
        .select("id,name,slug,status,features,settings")
        .eq("slug", "daddys-kitchen")
        .maybeSingle();

      if (tenantError) throw tenantError;
      if (!tenantData) {
        setTenant(null);
        setRole("staff");
        return;
      }

      const { data: membership } = await db
        .from("pd_cafe_members")
        .select("role")
        .eq("tenant_id", tenantData.id)
        .eq("user_id", signedInUser.id)
        .maybeSingle();

      setTenant(tenantData as Tenant);
      setRole(membership?.role || "administrator");

      const [ordersResult, categoriesResult, itemsResult] = await Promise.all([
        db
          .from("pd_cafe_orders")
          .select("id,order_code,customer_name,customer_phone,customer_address,customer_note,fulfillment_type,status,total,currency,payment_method,payment_status,created_at")
          .eq("tenant_id", tenantData.id)
          .order("created_at", { ascending: false })
          .limit(100),
        db
          .from("pd_cafe_categories")
          .select("id,name,slug")
          .eq("tenant_id", tenantData.id)
          .order("sort_order"),
        db
          .from("pd_cafe_menu_items")
          .select("id,name,description,price,currency,image_url,category_id,is_available,is_published")
          .eq("tenant_id", tenantData.id)
          .order("sort_order"),
      ]);

      if (ordersResult.error) throw ordersResult.error;
      if (categoriesResult.error) throw categoriesResult.error;
      if (itemsResult.error) throw itemsResult.error;

      const rows = (ordersResult.data || []) as CafeOrder[];
      setOrders(rows);
      setCategories((categoriesResult.data || []) as MenuCategory[]);
      setMenuItems((itemsResult.data || []) as MenuItem[]);

      if (rows.length) {
        const { data: lineData, error: lineError } = await db
          .from("pd_cafe_order_items")
          .select("id,order_id,item_name,quantity,unit_price,line_total")
          .eq("tenant_id", tenantData.id)
          .in("order_id", rows.map((row) => row.id));

        if (lineError) throw lineError;
        setOrderLines((lineData || []) as OrderLine[]);
      } else {
        setOrderLines([]);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load the kitchen workspace.");
    } finally {
      setLoadingData(false);
    }
  }, [db]);

  useEffect(() => {
    let mounted = true;
    const { data: listener } = db.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setUser(session?.user || null);
      if (session?.user) {
        const signedInUser = session.user;
        window.setTimeout(() => { void loadWorkspace(signedInUser); }, 0);
      } else {
        setTenant(null);
        setOrders([]);
        setOrderLines([]);
        setCategories([]);
        setMenuItems([]);
      }
    });

    void db.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setUser(data.session?.user || null);
      if (data.session?.user) void loadWorkspace(data.session.user);
      setCheckingSession(false);
    }).catch(() => {
      if (mounted) setCheckingSession(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [db, loadWorkspace]);

  useEffect(() => {
    if (!tenant?.id || !user) return;
    const channel = db
      .channel("daddys-kitchen-orders-" + tenant.id)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "pd_cafe_orders", filter: "tenant_id=eq." + tenant.id },
        () => { void loadWorkspace(user); },
      )
      .subscribe();

    return () => { void db.removeChannel(channel); };
  }, [db, tenant?.id, user, loadWorkspace]);

  const newOrders = orders.filter((order) => order.status === "new").length;
  const preparingOrders = orders.filter((order) => order.status === "preparing").length;
  const visibleOrders = useMemo(
    () => orders.filter((order) => orderFilter === "all" || order.status === orderFilter),
    [orderFilter, orders],
  );

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { error: signInError } = await db.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) throw signInError;
      setPassword("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await db.auth.signOut();
    setUser(null);
    setTenant(null);
  }

  async function refreshWorkspace() {
    if (user) await loadWorkspace(user);
  }

  async function updateOrderStatus(order: CafeOrder, status: CafeOrder["status"]) {
    if (!tenant) return;
    setBusy(true);
    setError("");
    try {
      const { error: updateError } = await db
        .from("pd_cafe_orders")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", order.id)
        .eq("tenant_id", tenant.id);

      if (updateError) throw updateError;
      setNotice("Order " + order.order_code + " updated.");
      await refreshWorkspace();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update the order.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleItem(item: MenuItem) {
    if (!tenant) return;
    const { error: updateError } = await db
      .from("pd_cafe_menu_items")
      .update({ is_available: !item.is_available, updated_at: new Date().toISOString() })
      .eq("id", item.id)
      .eq("tenant_id", tenant.id);

    if (updateError) setError(updateError.message);
    else {
      setMenuItems((current) => current.map((row) =>
        row.id === item.id ? { ...row, is_available: !row.is_available } : row,
      ));
      setNotice(item.name + (item.is_available ? " marked sold out." : " made available."));
    }
  }

  async function addCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!tenant || !categoryDraft.trim()) return;
    const slug = categoryDraft.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!slug) return;

    setBusy(true);
    setError("");
    try {
      const { error: insertError } = await db.from("pd_cafe_categories").insert({
        tenant_id: tenant.id,
        name: categoryDraft.trim(),
        slug,
        sort_order: categories.length + 1,
      });
      if (insertError) throw insertError;
      setCategoryDraft("");
      setShowAddCategory(false);
      await refreshWorkspace();
      setNotice("Menu category added.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not add category.");
    } finally {
      setBusy(false);
    }
  }

  async function addMenuItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!tenant) return;
    const price = Number(itemDraft.price);
    if (!itemDraft.name.trim() || !Number.isFinite(price) || price <= 0) {
      setError("Enter a dish name and a valid price.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const { error: insertError } = await db.from("pd_cafe_menu_items").insert({
        tenant_id: tenant.id,
        category_id: itemDraft.category_id || null,
        name: itemDraft.name.trim(),
        description: itemDraft.description.trim(),
        price,
        currency: "NPR",
        image_url: itemDraft.image_url.trim(),
        is_available: true,
        is_published: true,
        sort_order: menuItems.length + 1,
      });
      if (insertError) throw insertError;
      setItemDraft({ name: "", description: "", price: "", category_id: "", image_url: "" });
      setShowAddItem(false);
      await refreshWorkspace();
      setNotice("New menu item published.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not add menu item.");
    } finally {
      setBusy(false);
    }
  }

  async function saveSettings(next: Record<string, unknown>) {
    if (!tenant) return;
    setBusy(true);
    setError("");
    try {
      const { data, error: updateError } = await db
        .from("pd_cafe_tenants")
        .update({ settings: next, updated_at: new Date().toISOString() })
        .eq("id", tenant.id)
        .select("id,name,slug,status,features,settings")
        .single();

      if (updateError) throw updateError;
      setTenant(data as Tenant);
      setNotice("Kitchen settings saved.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save kitchen settings.");
    } finally {
      setBusy(false);
    }
  }

  const orderItems = (orderId: string) => orderLines.filter((line) => line.order_id === orderId);
  const menuDraft = tenant?.settings?.menu_is_draft === true;
  const orderingEnabled = tenant?.settings?.ordering_enabled === true;
  const canManageSettings = role === "owner" || role === "manager" || role === "administrator";

  if (checkingSession) {
    return <main className="kitchen-auth-screen"><div className="kitchen-auth-card"><span className="kitchen-brand-symbol"><ChefHat size={23} /></span><p>Checking secure kitchen access…</p></div></main>;
  }

  if (!user) {
    return (
      <main className="kitchen-auth-screen">
        <div className="kitchen-auth-card">
          <Link href="/" className="kitchen-back-link"><ArrowLeft size={15} /> Back to Daddy&apos;s Kitchen</Link>
          <span className="kitchen-brand-symbol"><ChefHat size={23} /></span>
          <div className="kitchen-overline">DADDY&apos;S KITCHEN · STAFF ACCESS</div>
          <h1>Your kitchen.<br /><em>Your orders.</em></h1>
          <p>Sign in with an authorised kitchen account to manage incoming orders, menu availability and online ordering.</p>
          <form className="kitchen-login-form" onSubmit={signIn}>
            <label>Email address<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" /></label>
            <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" /></label>
            <button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in to kitchen"} <ArrowUpRight size={16} /></button>
          </form>
          {error && <p className="kitchen-error">{error}</p>}
          <small>Accounts are created and assigned by the business administrator. Public registration is disabled.</small>
        </div>
      </main>
    );
  }

  if (!tenant) {
    return (
      <main className="kitchen-auth-screen">
        <div className="kitchen-auth-card">
          <span className="kitchen-brand-symbol"><ShieldCheck size={23} /></span>
          <div className="kitchen-overline">ACCESS NOT ASSIGNED</div>
          <h1>This account does not have access to Daddy&apos;s Kitchen.</h1>
          <p>Signed in as <strong>{user.email}</strong>. Ask the business administrator to assign this account to the Daddy&apos;s Kitchen workspace.</p>
          {error && <p className="kitchen-error">{error}</p>}
          <button className="kitchen-signout-button" type="button" onClick={() => void signOut()}><LogOut size={16} /> Sign out</button>
        </div>
      </main>
    );
  }

  return (
    <main className="kitchen-dashboard">
      <aside className="kitchen-sidebar">
        <Link href="/" className="kitchen-sidebar-brand">
          <span><ChefHat size={20} /></span>
          <div><strong>Daddy&apos;s Kitchen</strong><small>KITCHEN DESK</small></div>
        </Link>

        <div className="kitchen-sidebar-caption">WORKSPACE</div>
        <nav aria-label="Kitchen dashboard">
          {([
            ["overview", "Overview", LayoutDashboard],
            ["orders", "Orders", Bell],
            ["menu", "Menu manager", Utensils],
            ["settings", "Settings", Settings],
          ] as const).map(([id, label, Icon]) => (
            <button key={id} type="button" className={tab === id ? "active" : ""} onClick={() => setTab(id)}>
              <Icon size={17} /> {label}
              {id === "orders" && newOrders > 0 && <i>{newOrders}</i>}
            </button>
          ))}
        </nav>

        <div className="kitchen-sidebar-bottom">
          <span className="kitchen-role-pill">{role}</span>
          <small>{user.email}</small>
          <button type="button" onClick={() => void signOut()}><LogOut size={15} /> Sign out</button>
          <Link href="/"><ArrowLeft size={14} /> Customer website</Link>
        </div>
      </aside>

      <section className="kitchen-main">
        <header className="kitchen-topbar">
          <div>
            <span>DADDY&apos;S KITCHEN / {tab.toUpperCase()}</span>
            <h1>{tab === "overview" ? "Kitchen overview" : tab === "orders" ? "Incoming orders" : tab === "menu" ? "Menu manager" : "Online ordering settings"}</h1>
          </div>
          <div className="kitchen-topbar-actions">
            <span className={orderingEnabled ? "kitchen-open-badge" : "kitchen-closed-badge"}>
              <i /> {orderingEnabled ? "Orders enabled" : "Orders paused"}
            </span>
            <button type="button" title="Refresh workspace" onClick={() => void refreshWorkspace()}><RefreshCw size={16} /></button>
            <button className="kitchen-mobile-logout" type="button" title="Sign out" onClick={() => void signOut()}><LogOut size={16} /></button>
          </div>
        </header>

        {error && <div className="kitchen-alert kitchen-alert-error"><X size={16} />{error}<button type="button" onClick={() => setError("")}>Dismiss</button></div>}
        {notice && <div className="kitchen-alert kitchen-alert-success"><Check size={16} />{notice}<button type="button" onClick={() => setNotice("")}>Dismiss</button></div>}

        {loadingData ? (
          <div className="kitchen-loading"><span className="loading-spinner" /> Loading kitchen data…</div>
        ) : (
          <>
            {tab === "overview" && (
              <div className="kitchen-view">
                <div className="kitchen-welcome">
                  <div>
                    <div className="kitchen-overline">GOOD TO SEE YOU</div>
                    <h2>Let&apos;s keep service moving.</h2>
                    <p>Stay on top of incoming orders and keep your menu ready for guests.</p>
                  </div>
                  <span><Clock3 size={16} /> Live order updates</span>
                </div>
                <div className="kitchen-stat-grid">
                  <article><span><Bell size={17} /></span><small>New orders</small><strong>{newOrders}</strong><p>Waiting for your team</p></article>
                  <article><span><ChefHat size={17} /></span><small>Preparing</small><strong>{preparingOrders}</strong><p>Being prepared now</p></article>
                  <article><span><ShoppingBag size={17} /></span><small>Orders received</small><strong>{orders.length}</strong><p>Recent order history</p></article>
                  <article><span><Utensils size={17} /></span><small>Menu items</small><strong>{menuItems.length}</strong><p>{menuItems.filter((item) => item.is_available).length} currently available</p></article>
                </div>

                {menuDraft && (
                  <div className="kitchen-warning"><Clock3 size={18} /><div><strong>Menu needs approval before online checkout.</strong><p>Review the starter dishes and prices in Menu Manager, then confirm them in Settings.</p></div><button type="button" onClick={() => setTab("menu")}>Review menu <ArrowUpRight size={14} /></button></div>
                )}

                <section className="kitchen-panel">
                  <div className="kitchen-panel-heading">
                    <div><strong>Recent orders</strong><small>New customer orders appear here automatically.</small></div>
                    <button type="button" onClick={() => setTab("orders")}>View all <ArrowUpRight size={14} /></button>
                  </div>
                  {orders.length === 0 ? (
                    <div className="kitchen-empty"><span><ShoppingBag size={23} /></span><strong>No orders yet</strong><p>Once online ordering is enabled, new orders will show up here.</p></div>
                  ) : (
                    <div className="kitchen-order-list">
                      {orders.slice(0, 5).map((order) => (
                        <OrderCard key={order.id} order={order} lines={orderItems(order.id)} onStatusChange={updateOrderStatus} busy={busy} />
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {tab === "orders" && (
              <div className="kitchen-view">
                <div className="kitchen-view-heading">
                  <div><div className="kitchen-overline">ORDER QUEUE</div><h2>Every order, in one place.</h2><p>Accept an order, move it through preparation and mark it ready when it&apos;s done.</p></div>
                  <select value={orderFilter} onChange={(event) => setOrderFilter(event.target.value)} aria-label="Filter orders">
                    <option value="all">All orders</option>
                    {orderStatuses.map((status) => <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>)}
                  </select>
                </div>
                <section className="kitchen-panel">
                  {visibleOrders.length === 0 ? (
                    <div className="kitchen-empty"><span><PackageCheck size={24} /></span><strong>No matching orders</strong><p>There are no orders in this view yet.</p></div>
                  ) : (
                    <div className="kitchen-order-list">
                      {visibleOrders.map((order) => (
                        <OrderCard key={order.id} order={order} lines={orderItems(order.id)} onStatusChange={updateOrderStatus} busy={busy} />
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {tab === "menu" && (
              <div className="kitchen-view">
                <div className="kitchen-view-heading">
                  <div><div className="kitchen-overline">YOUR MENU</div><h2>Keep the menu fresh.</h2><p>Update prices, descriptions and availability. Changes appear on the public website.</p></div>
                  <button className="kitchen-primary-button" type="button" onClick={() => setShowAddItem((open) => !open)}><Plus size={16} /> Add menu item</button>
                </div>

                {showAddItem && (
                  <form className="kitchen-panel kitchen-item-form" onSubmit={addMenuItem}>
                    <div className="kitchen-panel-heading"><div><strong>Add a dish or drink</strong><small>It will be published to the customer menu.</small></div><button type="button" onClick={() => setShowAddItem(false)} aria-label="Close"><X size={17} /></button></div>
                    <div className="kitchen-form-grid">
                      <label>Item name<input required value={itemDraft.name} onChange={(event) => setItemDraft((current) => ({ ...current, name: event.target.value }))} /></label>
                      <label>Price (NPR)<input type="number" min="1" max="100000" step="1" required value={itemDraft.price} onChange={(event) => setItemDraft((current) => ({ ...current, price: event.target.value }))} /></label>
                      <label>Category<select value={itemDraft.category_id} onChange={(event) => setItemDraft((current) => ({ ...current, category_id: event.target.value }))}><option value="">Uncategorised</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
                      <label>Image URL<input type="url" value={itemDraft.image_url} onChange={(event) => setItemDraft((current) => ({ ...current, image_url: event.target.value }))} placeholder="https://…" /></label>
                      <label className="form-grid-wide">Description<textarea rows={2} value={itemDraft.description} onChange={(event) => setItemDraft((current) => ({ ...current, description: event.target.value }))} /></label>
                    </div>
                    <div className="kitchen-form-actions"><button type="submit" className="kitchen-primary-button" disabled={busy}><Plus size={15} /> Save menu item</button></div>
                  </form>
                )}

                <div className="kitchen-menu-toolbar">
                  <div className="kitchen-category-list">{categories.map((category) => <span key={category.id}>{category.name}</span>)}</div>
                  <button type="button" onClick={() => setShowAddCategory((open) => !open)}><Plus size={14} /> Add category</button>
                </div>
                {showAddCategory && (
                  <form className="kitchen-add-category" onSubmit={addCategory}>
                    <input required value={categoryDraft} onChange={(event) => setCategoryDraft(event.target.value)} placeholder="New category name" />
                    <button type="submit" disabled={busy}>Save category</button>
                  </form>
                )}

                <section className="kitchen-panel kitchen-menu-panel">
                  {menuItems.map((item) => (
                    <article className="kitchen-menu-row" key={item.id}>
                      <div className="kitchen-menu-thumb">{item.image_url ? <img src={item.image_url} alt="" /> : <Utensils size={19} />}</div>
                      <div className="kitchen-menu-info"><strong>{item.name}</strong><small>{categories.find((category) => category.id === item.category_id)?.name || "Uncategorised"} · {item.description}</small></div>
                      <b>{formatMoney(Number(item.price), item.currency)}</b>
                      <span className={item.is_available ? "kitchen-item-available" : "kitchen-item-soldout"}>{item.is_available ? "Available" : "Sold out"}</span>
                      <button type="button" onClick={() => void toggleItem(item)}>{item.is_available ? <EyeOff size={15} /> : <Eye size={15} />}{item.is_available ? "Mark sold out" : "Publish item"}</button>
                    </article>
                  ))}
                </section>
              </div>
            )}

            {tab === "settings" && (
              <div className="kitchen-view">
                <div className="kitchen-view-heading"><div><div className="kitchen-overline">ONLINE STORE SETTINGS</div><h2>Ready when you are.</h2><p>Confirm the real menu before accepting customer orders.</p></div></div>

                <section className="kitchen-settings-card">
                  <div className="kitchen-settings-icon"><ShieldCheck size={21} /></div>
                  <div className="kitchen-settings-copy">
                    <small>STEP 01 · MENU APPROVAL</small>
                    <h3>{menuDraft ? "Review your menu and prices" : "Menu confirmed"}</h3>
                    <p>{menuDraft ? "The current items and prices are starter content. Check every dish, price and photo against the real Daddy's Kitchen menu before you publish orders." : "The kitchen has marked the menu and its prices as confirmed."}</p>
                  </div>
                  <div className="kitchen-settings-action">
                    <span className={menuDraft ? "kitchen-setting-status pending" : "kitchen-setting-status active"}>{menuDraft ? "Needs review" : "Confirmed"}</span>
                    {canManageSettings && menuDraft && (
                      <button type="button" disabled={busy} onClick={() => void saveSettings({ ...tenant.settings, menu_is_draft: false })}>
                        Confirm menu
                      </button>
                    )}
                    {canManageSettings && !menuDraft && (
                      <button type="button" className="kitchen-secondary-button" disabled={busy} onClick={() => void saveSettings({ ...tenant.settings, menu_is_draft: true, ordering_enabled: false })}>
                        Reopen review
                      </button>
                    )}
                  </div>
                </section>

                <section className="kitchen-settings-card">
                  <div className="kitchen-settings-icon"><Store size={21} /></div>
                  <div className="kitchen-settings-copy">
                    <small>STEP 02 · CUSTOMER ORDERS</small>
                    <h3>{orderingEnabled ? "Online orders are open" : "Online orders are paused"}</h3>
                    <p>{orderingEnabled ? "Customers can submit pickup and delivery orders. New orders appear in the Orders tab." : "The customer website shows the menu, but the checkout will not accept orders yet."}</p>
                  </div>
                  <div className="kitchen-settings-action">
                    <span className={orderingEnabled ? "kitchen-setting-status active" : "kitchen-setting-status pending"}>{orderingEnabled ? "Open" : "Paused"}</span>
                    {canManageSettings && (
                      <button
                        type="button"
                        disabled={busy || (menuDraft && !orderingEnabled)}
                        onClick={() => void saveSettings({ ...tenant.settings, ordering_enabled: !orderingEnabled })}
                      >
                        {orderingEnabled ? "Pause orders" : "Open online orders"}
                      </button>
                    )}
                  </div>
                </section>

                {!canManageSettings && <p className="kitchen-permission-note">Your staff role can manage daily orders and menu availability. A manager or owner can update public ordering settings.</p>}

                <section className="kitchen-settings-info">
                  <div><CircleDollarSign size={18} /><span><strong>Payment method</strong><small>Cash on pickup or delivery. No online payment gateway is connected.</small></span></div>
                  <div><Truck size={18} /><span><strong>Fulfilment</strong><small>Pickup and delivery. Delivery charges are confirmed by the kitchen.</small></span></div>
                  <div><Bell size={18} /><span><strong>Order updates</strong><small>Incoming orders update this dashboard through Supabase Realtime.</small></span></div>
                </section>
              </div>
            )}
          </>
        )}

        <footer className="kitchen-main-footer"><span><ShieldCheck size={15} /> Private workspace for Daddy&apos;s Kitchen.</span><Link href="/">Open customer website <ArrowUpRight size={14} /></Link></footer>
      </section>
    </main>
  );
}

function OrderCard({
  order,
  lines,
  onStatusChange,
  busy,
}: {
  order: CafeOrder;
  lines: OrderLine[];
  onStatusChange: (order: CafeOrder, status: CafeOrder["status"]) => Promise<void>;
  busy: boolean;
}) {
  return (
    <article className="kitchen-order-card">
      <div className="kitchen-order-head">
        <div><strong>#{order.order_code}</strong><small>{new Date(order.created_at).toLocaleString()} · {order.fulfillment_type === "delivery" ? "Delivery" : "Pickup"}</small></div>
        <b>{formatMoney(order.total, order.currency)}</b>
      </div>
      <div className="kitchen-order-customer">
        <div><small>CUSTOMER</small><strong>{order.customer_name}</strong></div>
        <div><small>PHONE</small><strong>{order.customer_phone}</strong></div>
      </div>
      {order.fulfillment_type === "delivery" && order.customer_address && (
        <div className="kitchen-delivery-address"><Truck size={15} /><span>{order.customer_address}</span></div>
      )}
      <div className="kitchen-order-lines">
        {lines.map((line) => (
          <div key={line.id}><span>{line.quantity} × {line.item_name}</span><b>{formatMoney(Number(line.line_total), order.currency)}</b></div>
        ))}
      </div>
      {order.customer_note && <p className="kitchen-customer-note">Note: {order.customer_note}</p>}
      <div className="kitchen-order-actions">
        <span className={"kitchen-status-chip status-" + order.status}>{order.status}</span>
        <label>Update status
          <select value={order.status} disabled={busy} onChange={(event) => void onStatusChange(order, event.target.value as CafeOrder["status"])}>
            {orderStatuses.map((status) => <option value={status} key={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>)}
          </select>
        </label>
        <span className="kitchen-cash-note">Cash · {order.payment_status}</span>
      </div>
    </article>
  );
}
