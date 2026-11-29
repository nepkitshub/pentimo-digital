"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Bell,
  Check,
  ChefHat,
  Clock3,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Save,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Utensils,
  X,
} from "lucide-react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";

type Tenant = {
  id: string;
  name: string;
  slug: string;
  status: string;
  features: Record<string, boolean>;
  settings: Record<string, unknown>;
};

type Category = { id: string; name: string; slug: string; sort_order: number; is_active: boolean };

type MenuItem = {
  id: string;
  category_id: string | null;
  name: string;
  description: string;
  price: number;
  currency: string;
  image_url: string;
  is_available: boolean;
  is_published: boolean;
  sort_order: number;
};

type OrderLine = {
  id: string;
  item_name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  item_note: string;
};

type Order = {
  id: string;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  customer_note: string;
  fulfillment_type: string;
  status: string;
  total: number;
  currency: string;
  created_at: string;
  lines: OrderLine[];
};

type Tab = "orders" | "menu" | "business";

const money = (value: number, currency = "NPR") =>
  currency + " " + Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const orderStatuses = ["new", "accepted", "preparing", "ready", "served", "cancelled"];

export default function KitchenDashboard() {
  const [userEmail, setUserEmail] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [inviteToken, setInviteToken] = useState("");
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [tab, setTab] = useState<Tab>("orders");
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [busy, setBusy] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [categoryDraft, setCategoryDraft] = useState("");
  const [itemDraft, setItemDraft] = useState({
    name: "",
    description: "",
    price: "",
    category_id: "",
    image_url: "",
  });
  const [profile, setProfile] = useState({
    address: "",
    phone: "",
    opening_hours: "",
    tagline: "",
  });
  const [orderingEnabled, setOrderingEnabled] = useState(false);
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState({ name: "", description: "", price: "", image_url: "" });

  const availableCount = items.filter((item) => item.is_available && item.is_published).length;
  const newOrderCount = orders.filter((order) => order.status === "new").length;

  const loadWorkspace = useCallback(async () => {
    setError("");
    const db = getSupabase();
    const { data: { user }, error: userError } = await db.auth.getUser();

    if (userError || !user) {
      setSignedIn(false);
      setTenant(null);
      setUserEmail("");
      return;
    }

    setSignedIn(true);
    setUserEmail(user.email || "");

    const { data: memberships, error: memberError } = await db
      .from("pd_cafe_members")
      .select("tenant_id,role")
      .eq("user_id", user.id);

    if (memberError) throw memberError;
    const membership = (memberships || []).find((row) => row.role === "owner" || row.role === "manager" || row.role === "staff");

    if (!membership) {
      setTenant(null);
      return;
    }

    const { data: tenantRow, error: tenantError } = await db
      .from("pd_cafe_tenants")
      .select("id,name,slug,status,features,settings")
      .eq("id", membership.tenant_id)
      .maybeSingle();

    if (tenantError) throw tenantError;
    if (!tenantRow) throw new Error("The kitchen workspace is not available to this account.");

    setTenant(tenantRow as Tenant);
    const currentSettings = (tenantRow.settings || {}) as Record<string, unknown>;
    setProfile({
      address: String(currentSettings.address || ""),
      phone: String(currentSettings.phone || ""),
      opening_hours: String(currentSettings.opening_hours || ""),
      tagline: String(currentSettings.tagline || ""),
    });
    setOrderingEnabled(
      tenantRow.features?.online_ordering === true &&
      currentSettings.ordering_enabled === true &&
      currentSettings.menu_is_draft === false,
    );
  }, []);

  const loadData = useCallback(async (tenantId: string) => {
    setLoadingData(true);
    setError("");
    try {
      const db = getSupabase();
      const [categoryResult, itemResult, orderResult] = await Promise.all([
        db.from("pd_cafe_categories").select("*").eq("tenant_id", tenantId).order("sort_order"),
        db.from("pd_cafe_menu_items").select("*").eq("tenant_id", tenantId).order("sort_order"),
        db.from("pd_cafe_orders").select("*").eq("tenant_id", tenantId).order("created_at", { ascending: false }).limit(100),
      ]);

      for (const result of [categoryResult, itemResult, orderResult]) {
        if (result.error) throw result.error;
      }

      const orderRows = (orderResult.data || []) as Order[];
      const orderIds = orderRows.map((order) => order.id);
      let lines: OrderLine[] = [];

      if (orderIds.length) {
        const { data: lineRows, error: lineError } = await db
          .from("pd_cafe_order_items")
          .select("id,order_id,item_name,quantity,unit_price,line_total,item_note")
          .eq("tenant_id", tenantId)
          .in("order_id", orderIds);
        if (lineError) throw lineError;
        lines = (lineRows || []) as (OrderLine & { order_id: string })[];
      }

      setCategories((categoryResult.data || []) as Category[]);
      setItems((itemResult.data || []) as MenuItem[]);
      setOrders(orderRows.map((order) => ({
        ...order,
        lines: lines.filter((line) => (line as OrderLine & { order_id: string }).order_id === order.id),
      })));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load the kitchen workspace.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const db = getSupabase();

    db.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError) setError(sessionError.message);
      if (data.session?.user) {
        setSignedIn(true);
        setUserEmail(data.session.user.email || "");
        void loadWorkspace().catch((reason) => setError(reason instanceof Error ? reason.message : "Could not verify the kitchen account."));
      }
      setChecking(false);
    });

    const { data: listener } = db.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user) {
        setSignedIn(true);
        setUserEmail(session.user.email || "");
        void loadWorkspace().catch((reason) => setError(reason instanceof Error ? reason.message : "Could not load the kitchen workspace."));
      } else {
        setSignedIn(false);
        setTenant(null);
      }
      setChecking(false);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [loadWorkspace]);

  useEffect(() => {
    if (tenant?.id) void loadData(tenant.id);
    else {
      setCategories([]);
      setItems([]);
      setOrders([]);
    }
  }, [tenant?.id, loadData]);

  useEffect(() => {
    if (!tenant?.id) return;
    const db = getSupabase();
    const channel = db
      .channel("daddys-kitchen-orders-" + tenant.id)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "pd_cafe_orders", filter: "tenant_id=eq." + tenant.id },
        () => { void loadData(tenant.id); },
      )
      .subscribe();

    return () => { void db.removeChannel(channel); };
  }, [tenant?.id, loadData]);

  async function sendMagicLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const db = getSupabase();
      const { error: authError } = await db.auth.signInWithOtp({
        email: email.trim(),
        options: {
          shouldCreateUser: true,
          emailRedirectTo: window.location.origin + "/kitchen",
        },
      });
      if (authError) throw authError;
      setNotice("A secure sign-in link has been sent. Open the email on this device to continue.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not send the sign-in link.");
    } finally {
      setBusy(false);
    }
  }

  async function claimWorkspace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const db = getSupabase();
      const { data, error: claimError } = await db.rpc("pd_cafe_claim_owner", {
        p_tenant_slug: "daddys-kitchen",
        p_invite_token: inviteToken.trim(),
      });
      if (claimError) throw claimError;
      setInviteToken("");
      setNotice("Kitchen access assigned. Your workspace is ready.");
      await loadWorkspace();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The invitation could not be used.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await getSupabase().auth.signOut();
    setTenant(null);
    setSignedIn(false);
    setUserEmail("");
  }

  async function addCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!tenant) return;
    const name = categoryDraft.trim();
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!slug) {
      setError("Enter a category name using English letters or numbers.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const { error: insertError } = await getSupabase()
        .from("pd_cafe_categories")
        .insert({ tenant_id: tenant.id, name, slug, sort_order: categories.length + 1 });
      if (insertError) throw insertError;
      setCategoryDraft("");
      await loadData(tenant.id);
      setNotice("Menu category added.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not add the category.");
    } finally {
      setBusy(false);
    }
  }

  async function addMenuItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!tenant) return;
    const price = Number(itemDraft.price);
    if (!itemDraft.name.trim() || !Number.isFinite(price) || price <= 0) {
      setError("Enter a menu item and a valid price greater than zero.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const { error: insertError } = await getSupabase()
        .from("pd_cafe_menu_items")
        .insert({
          tenant_id: tenant.id,
          category_id: itemDraft.category_id || null,
          name: itemDraft.name.trim(),
          description: itemDraft.description.trim(),
          price,
          currency: "NPR",
          image_url: itemDraft.image_url.trim(),
          sort_order: items.length + 1,
          is_available: true,
          is_published: false,
        });
      if (insertError) throw insertError;
      setItemDraft({ name: "", description: "", price: "", category_id: "", image_url: "" });
      await loadData(tenant.id);
      setNotice("Menu item saved as a draft. Publish it when the price and details are confirmed.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not add this menu item.");
    } finally {
      setBusy(false);
    }
  }

  async function updateMenuItem(item: MenuItem, patch: Partial<MenuItem>) {
    if (!tenant) return;
    const { error: updateError } = await getSupabase()
      .from("pd_cafe_menu_items")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("tenant_id", tenant.id)
      .eq("id", item.id);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    await loadData(tenant.id);
    setNotice(item.name + " updated.");
  }

  function startEdit(item: MenuItem) {
    setEditingItem(item.id);
    setEditDraft({
      name: item.name,
      description: item.description,
      price: String(item.price),
      image_url: item.image_url || "",
    });
  }

  async function saveEdit(item: MenuItem) {
    const price = Number(editDraft.price);
    if (!editDraft.name.trim() || !Number.isFinite(price) || price <= 0) {
      setError("Enter an item name and a valid price greater than zero.");
      return;
    }
    setBusy(true);
    await updateMenuItem(item, {
      name: editDraft.name.trim(),
      description: editDraft.description.trim(),
      price,
      image_url: editDraft.image_url.trim(),
    });
    setEditingItem(null);
    setBusy(false);
  }

  async function updateOrderStatus(order: Order, status: string) {
    if (!tenant) return;
    const { error: updateError } = await getSupabase()
      .from("pd_cafe_orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("tenant_id", tenant.id)
      .eq("id", order.id);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    await loadData(tenant.id);
    setNotice("Order " + order.order_code + " updated.");
  }

  async function saveBusinessSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!tenant) return;
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const { error: saveError } = await getSupabase().rpc("pd_cafe_owner_update_settings", {
        p_tenant_id: tenant.id,
        p_settings: profile,
        p_ordering_enabled: orderingEnabled,
      });
      if (saveError) throw saveError;
      await loadWorkspace();
      setNotice(orderingEnabled
        ? "Ordering is enabled. New menu orders will appear in this workspace."
        : "Business settings saved. Ordering remains paused until you enable it.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save business settings.");
    } finally {
      setBusy(false);
    }
  }

  const tabs: Array<{ id: Tab; label: string; icon: typeof Bell }> = [
    { id: "orders", label: "Orders", icon: Bell },
    { id: "menu", label: "Menu", icon: Utensils },
    { id: "business", label: "Business settings", icon: Settings },
  ];

  const visibleOrders = useMemo(() => orders, [orders]);

  if (checking) {
    return <main className="kitchen-auth"><div className="kitchen-auth-card"><ChefHat size={26} /><p>Checking kitchen access…</p></div></main>;
  }

  if (!signedIn) {
    return (
      <main className="kitchen-auth">
        <div className="kitchen-auth-card">
          <Link href="/" className="kitchen-back"><ArrowLeft size={15} /> Daddy's Kitchen</Link>
          <span className="kitchen-brand-mark"><ChefHat size={24} /></span>
          <div className="kitchen-overline">PRIVATE KITCHEN WORKSPACE</div>
          <h1>Good service<br />starts behind<br />the scenes.</h1>
          <p>Sign in with the business email to manage menu items, review incoming orders and update kitchen status.</p>
          <form className="kitchen-auth-form" onSubmit={sendMagicLink}>
            <label>
              Business email
              <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
            </label>
            <button type="submit" disabled={busy}><Mail size={16} /> {busy ? "Sending link…" : "Email me a secure sign-in link"}</button>
          </form>
          {notice && <p className="kitchen-notice">{notice}</p>}
          {error && <p className="kitchen-error">{error}</p>}
          <small>Only the person with the one-time kitchen invitation can claim this workspace.</small>
        </div>
      </main>
    );
  }

  if (!tenant) {
    return (
      <main className="kitchen-auth">
        <div className="kitchen-auth-card">
          <span className="kitchen-brand-mark"><ShieldCheck size={24} /></span>
          <div className="kitchen-overline">ASSIGN KITCHEN ACCESS</div>
          <h1>Welcome to<br />the kitchen.</h1>
          <p>Signed in as <strong>{userEmail}</strong>. Enter the one-time invitation code supplied by the business administrator to claim Daddy's Kitchen.</p>
          <form className="kitchen-auth-form" onSubmit={claimWorkspace}>
            <label>
              One-time invitation code
              <input required minLength={32} maxLength={160} value={inviteToken} onChange={(event) => setInviteToken(event.target.value)} placeholder="Paste the invitation code" />
            </label>
            <button type="submit" disabled={busy}><ShieldCheck size={16} /> {busy ? "Checking invitation…" : "Claim kitchen workspace"}</button>
          </form>
          {notice && <p className="kitchen-notice">{notice}</p>}
          {error && <p className="kitchen-error">{error}</p>}
          <button className="kitchen-signout-link" type="button" onClick={() => void signOut()}><LogOut size={14} /> Sign out</button>
        </div>
      </main>
    );
  }

  return (
    <main className="kitchen-dashboard">
      <aside className="kitchen-sidebar">
        <Link href="/" className="kitchen-logo">
          <span><ChefHat size={20} /></span>
          <div><strong>Daddy's Kitchen</strong><small>MANAGEMENT</small></div>
        </Link>

        <div className="kitchen-side-label">WORKSPACE</div>
        <nav aria-label="Kitchen sections">
          {tabs.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} className={tab === item.id ? "active" : ""} onClick={() => setTab(item.id)}>
                <Icon size={17} />
                {item.label}
                {item.id === "orders" && newOrderCount > 0 && <b>{newOrderCount}</b>}
              </button>
            );
          })}
        </nav>

        <div className="kitchen-sidebar-bottom">
          <span className={orderingEnabled ? "kitchen-status is-live" : "kitchen-status"}>
            <i /> {orderingEnabled ? "Online ordering open" : "Ordering paused"}
          </span>
          <small>{userEmail}</small>
          <button onClick={() => void signOut()}><LogOut size={15} /> Sign out</button>
          <Link href="/"><ArrowLeft size={14} /> View public website</Link>
        </div>
      </aside>

      <section className="kitchen-main">
        <header className="kitchen-topbar">
          <div>
            <span>KITCHEN WORKSPACE / {tab.toUpperCase()}</span>
            <h1>{tab === "orders" ? "Order board" : tab === "menu" ? "Menu manager" : "Business settings"}</h1>
          </div>
          <div className="kitchen-top-actions">
            <span className={tenant.status === "active" ? "kitchen-status is-live" : "kitchen-status"}><i /> {tenant.status === "active" ? "Business active" : "Paused"}</span>
            <button onClick={() => void loadData(tenant.id)} aria-label="Refresh"><RefreshCw size={16} /></button>
          </div>
        </header>

        {error && <div className="kitchen-alert error"><X size={16} />{error}<button onClick={() => setError("")}><X size={14} /></button></div>}
        {notice && <div className="kitchen-alert success"><Check size={16} />{notice}<button onClick={() => setNotice("")}><X size={14} /></button></div>}

        {loadingData ? (
          <div className="kitchen-loading">Loading business data…</div>
        ) : (
          <>
            {tab === "orders" && (
              <div className="kitchen-view">
                <div className="kitchen-welcome">
                  <div>
                    <div className="kitchen-overline">TODAY AT DADDY'S KITCHEN</div>
                    <h2>Take care of every order.</h2>
                    <p>New orders arrive here. Move each order through preparation and serving.</p>
                  </div>
                  <div className="kitchen-welcome-mark"><ChefHat size={25} /><span>ORDER DESK</span></div>
                </div>

                <div className="kitchen-stats">
                  <article><small>New orders</small><strong>{newOrderCount}</strong><span>Waiting for attention</span></article>
                  <article><small>Preparing</small><strong>{orders.filter((order) => order.status === "preparing").length}</strong><span>In the kitchen</span></article>
                  <article><small>Ready</small><strong>{orders.filter((order) => order.status === "ready").length}</strong><span>Waiting to be served</span></article>
                  <article><small>Menu items</small><strong>{items.length}</strong><span>{availableCount} published & available</span></article>
                </div>

                {visibleOrders.length ? (
                  <div className="kitchen-order-list">
                    {visibleOrders.map((order) => (
                      <article className="kitchen-order-card" key={order.id}>
                        <div className="kitchen-order-head">
                          <div><span>ORDER REFERENCE</span><h3>{order.order_code}</h3><small>{new Date(order.created_at).toLocaleString()}</small></div>
                          <span className={"order-pill status-" + order.status}>{order.status}</span>
                        </div>
                        <div className="kitchen-customer">
                          <div><small>CUSTOMER</small><strong>{order.customer_name}</strong><a href={"tel:" + order.customer_phone}>{order.customer_phone}</a></div>
                          <div><small>FULFILMENT</small><strong>{order.fulfillment_type === "delivery" ? "Delivery" : "Pickup"}</strong>{order.customer_address && <span>{order.customer_address}</span>}</div>
                          <div><small>ORDER TOTAL</small><strong>{money(order.total, order.currency)}</strong><span>Cash on {order.fulfillment_type}</span></div>
                        </div>
                        <div className="kitchen-line-items">
                          {order.lines.map((line) => (
                            <div key={line.id}><span><b>{line.quantity}×</b> {line.item_name}{line.item_note && <small>{line.item_note}</small>}</span><strong>{money(line.line_total, order.currency)}</strong></div>
                          ))}
                        </div>
                        {order.customer_note && <p className="kitchen-order-note">Kitchen note: {order.customer_note}</p>}
                        <div className="kitchen-order-actions">
                          <label>Update status
                            <select value={order.status} onChange={(event) => void updateOrderStatus(order, event.target.value)}>
                              {orderStatuses.map((status) => <option value={status} key={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>)}
                            </select>
                          </label>
                          {order.status !== "cancelled" && order.status !== "served" && (
                            <button type="button" className="kitchen-next-status" onClick={() => void updateOrderStatus(order, order.status === "new" ? "accepted" : order.status === "accepted" ? "preparing" : order.status === "preparing" ? "ready" : "served")}>
                              {order.status === "new" ? "Accept order" : order.status === "accepted" ? "Start preparing" : order.status === "preparing" ? "Mark ready" : "Mark served"}
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="kitchen-empty"><ShoppingBag size={28} /><strong>No orders yet</strong><p>When online ordering is enabled, confirmed customer orders will appear here.</p></div>
                )}
              </div>
            )}

            {tab === "menu" && (
              <div className="kitchen-view">
                <div className="kitchen-view-heading">
                  <div><div className="kitchen-overline">MENU & CATEGORIES</div><h2>Keep your menu current.</h2><p>New items start as drafts. Publish only after the name, description, price and availability are checked.</p></div>
                </div>

                <div className="kitchen-menu-layout">
                  <section className="kitchen-panel">
                    <div className="kitchen-panel-title"><div><strong>Categories</strong><small>Organise the menu</small></div></div>
                    <form className="kitchen-inline-form" onSubmit={addCategory}>
                      <input required value={categoryDraft} onChange={(event) => setCategoryDraft(event.target.value)} placeholder="New category name" />
                      <button disabled={busy}><Plus size={15} /> Add</button>
                    </form>
                    <div className="kitchen-category-chips">{categories.map((category) => <span key={category.id}>{category.name}</span>)}</div>
                  </section>

                  <section className="kitchen-panel">
                    <div className="kitchen-panel-title"><div><strong>Add a menu item</strong><small>Save a draft for review</small></div></div>
                    <form className="kitchen-item-form" onSubmit={addMenuItem}>
                      <label>Item name<input required value={itemDraft.name} onChange={(event) => setItemDraft((value) => ({ ...value, name: event.target.value }))} /></label>
                      <label>Price (NPR)<input required type="number" min="1" step="1" value={itemDraft.price} onChange={(event) => setItemDraft((value) => ({ ...value, price: event.target.value }))} /></label>
                      <label className="full-field">Description<textarea rows={2} value={itemDraft.description} onChange={(event) => setItemDraft((value) => ({ ...value, description: event.target.value }))} /></label>
                      <label>Category<select value={itemDraft.category_id} onChange={(event) => setItemDraft((value) => ({ ...value, category_id: event.target.value }))}><option value="">Uncategorised</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
                      <label className="full-field">Image URL<input value={itemDraft.image_url} onChange={(event) => setItemDraft((value) => ({ ...value, image_url: event.target.value }))} placeholder="https://..." /></label>
                      <button disabled={busy}><Plus size={15} /> Add draft item</button>
                    </form>
                  </section>
                </div>

                <section className="kitchen-panel kitchen-menu-panel">
                  <div className="kitchen-panel-title"><div><strong>Current menu</strong><small>{items.length} items</small></div></div>
                  {items.map((item) => (
                    <article className="kitchen-menu-row" key={item.id}>
                      <div className="kitchen-menu-thumb">{item.image_url ? <img src={item.image_url} alt="" /> : <Utensils size={18} />}</div>
                      {editingItem === item.id ? (
                        <div className="kitchen-edit-fields">
                          <input value={editDraft.name} onChange={(event) => setEditDraft((value) => ({ ...value, name: event.target.value }))} aria-label="Item name" />
                          <input value={editDraft.price} onChange={(event) => setEditDraft((value) => ({ ...value, price: event.target.value }))} type="number" min="1" step="1" aria-label="Item price" />
                          <input value={editDraft.description} onChange={(event) => setEditDraft((value) => ({ ...value, description: event.target.value }))} aria-label="Item description" />
                          <input value={editDraft.image_url} onChange={(event) => setEditDraft((value) => ({ ...value, image_url: event.target.value }))} aria-label="Item image URL" />
                          <button type="button" onClick={() => void saveEdit(item)} disabled={busy}><Save size={14} /> Save</button>
                          <button type="button" className="plain-action" onClick={() => setEditingItem(null)}>Cancel</button>
                        </div>
                      ) : (
                        <>
                          <div className="kitchen-menu-info"><strong>{item.name}</strong><small>{categories.find((category) => category.id === item.category_id)?.name || "Uncategorised"} · {item.description}</small></div>
                          <strong className="kitchen-menu-price">{money(item.price)}</strong>
                          <span className={item.is_published && item.is_available ? "menu-state is-published" : "menu-state"}>{item.is_published && item.is_available ? "Published" : "Draft / unavailable"}</span>
                          <div className="kitchen-menu-actions">
                            <button type="button" onClick={() => startEdit(item)}>Edit</button>
                            <button type="button" onClick={() => void updateMenuItem(item, { is_published: !item.is_published })}>{item.is_published ? "Unpublish" : "Publish"}</button>
                            <button type="button" onClick={() => void updateMenuItem(item, { is_available: !item.is_available })}>{item.is_available ? "Sold out" : "Available"}</button>
                          </div>
                        </>
                      )}
                    </article>
                  ))}
                </section>
              </div>
            )}

            {tab === "business" && (
              <div className="kitchen-view">
                <div className="kitchen-view-heading">
                  <div><div className="kitchen-overline">BUSINESS PROFILE</div><h2>Set up the real details.</h2><p>These details appear on the public website and are checked before you can open orders.</p></div>
                </div>

                <section className="kitchen-panel kitchen-business-panel">
                  <form className="kitchen-business-form" onSubmit={saveBusinessSettings}>
                    <label>Business address<textarea required minLength={5} rows={2} value={profile.address} onChange={(event) => setProfile((value) => ({ ...value, address: event.target.value }))} placeholder="Full address and a nearby landmark" /></label>
                    <label>Contact phone<input required type="tel" value={profile.phone} onChange={(event) => setProfile((value) => ({ ...value, phone: event.target.value }))} placeholder="Business phone number" /></label>
                    <label>Opening hours<input required value={profile.opening_hours} onChange={(event) => setProfile((value) => ({ ...value, opening_hours: event.target.value }))} placeholder="e.g. Sun–Fri, 10:00 AM–9:00 PM" /></label>
                    <label>Short tagline<input value={profile.tagline} onChange={(event) => setProfile((value) => ({ ...value, tagline: event.target.value }))} maxLength={180} /></label>
                    <div className="kitchen-publish-panel">
                      <div><strong>Accept online orders</strong><p>Only switch this on after checking every published item, price, address, phone number and opening time. Orders are cash on pickup or delivery.</p></div>
                      <label className="kitchen-toggle"><input type="checkbox" checked={orderingEnabled} onChange={(event) => setOrderingEnabled(event.target.checked)} /><span /></label>
                    </div>
                    <button className="kitchen-save-button" disabled={busy}><Save size={16} /> {busy ? "Saving…" : "Save business settings"}</button>
                  </form>
                </section>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
