"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Check, ChevronDown, Inbox, LogOut, MessageSquareQuote, RefreshCw, Save, Settings2, ShieldCheck, Star } from "lucide-react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";

type Enquiry = { id: string; name: string; email: string; service: string; budget: string; message: string; status: string; created_at: string };
type Review = { id: string; name: string; company_role: string; rating: number; message: string; is_published: boolean; created_at: string };
type Service = { id: string; title: string; starting_price: number | null; currency: string; price_note: string; is_active: boolean };

type Tab = "enquiries" | "reviews" | "services";

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState<Tab>("enquiries");
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  async function loadAll() {
    const supabase = getSupabase();
    const [enquiryResult, reviewResult, serviceResult] = await Promise.all([
      supabase.from("pd_enquiries").select("*").order("created_at", { ascending: false }).limit(200),
      supabase.from("pd_reviews").select("*").order("created_at", { ascending: false }).limit(200),
      supabase.from("pd_services").select("*").order("sort_order", { ascending: true })
    ]);
    if (enquiryResult.error) throw enquiryResult.error;
    if (reviewResult.error) throw reviewResult.error;
    if (serviceResult.error) throw serviceResult.error;
    setEnquiries((enquiryResult.data || []) as Enquiry[]);
    setReviews((reviewResult.data || []) as Review[]);
    const rows = (serviceResult.data || []) as Service[];
    setServices(rows);
    setPrices(Object.fromEntries(rows.map(row => [row.id, row.starting_price === null ? "" : String(row.starting_price)])));
    setNotes(Object.fromEntries(rows.map(row => [row.id, row.price_note || "Custom quote based on project scope"])));
  }

  async function verifyCurrentUser() {
    setChecking(true);
    try {
      const supabase = getSupabase();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user?.email) {
        setAuthenticated(false);
        setChecking(false);
        return;
      }
      const { data: admin, error: adminError } = await supabase.from("pd_admins").select("email").eq("email", user.email.toLowerCase()).maybeSingle();
      if (adminError || !admin) {
        await supabase.auth.signOut();
        setAuthenticated(false);
        setError("This account is not on the Pentimo admin allowlist.");
        setChecking(false);
        return;
      }
      setUserEmail(user.email);
      setAuthenticated(true);
      await loadAll();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not verify the admin session.");
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => { void verifyCurrentUser(); }, []);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      const supabase = getSupabase();
      const { error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (loginError) throw loginError;
      await verifyCurrentUser();
      setPassword("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  async function updateEnquiry(id: string, status: string) {
    setError(""); setNotice("");
    const { error } = await getSupabase().from("pd_enquiries").update({ status }).eq("id", id);
    if (error) setError(error.message);
    else { setEnquiries(rows => rows.map(row => row.id === id ? { ...row, status } : row)); setNotice("Enquiry status updated."); }
  }

  async function publishReview(id: string, is_published: boolean) {
    setError(""); setNotice("");
    const { error } = await getSupabase().from("pd_reviews").update({ is_published }).eq("id", id);
    if (error) setError(error.message);
    else { setReviews(rows => rows.map(row => row.id === id ? { ...row, is_published } : row)); setNotice(is_published ? "Review published." : "Review hidden from the website."); }
  }

  async function saveService(service: Service) {
    setError(""); setNotice("");
    const value = prices[service.id]?.trim();
    const parsedPrice = value ? Number(value) : null;
    if (parsedPrice !== null && (!Number.isFinite(parsedPrice) || parsedPrice < 0)) {
      setError("Enter a valid starting price or leave it blank for a custom quote.");
      return;
    }
    const starting_price = parsedPrice;
    const price_note = notes[service.id]?.trim() || "Custom quote based on project scope";
    const { error } = await getSupabase().from("pd_services").update({ starting_price, price_note, updated_at: new Date().toISOString() }).eq("id", service.id);
    if (error) setError(error.message);
    else {
      setServices(rows => rows.map(row => row.id === service.id ? { ...row, starting_price, price_note } : row));
      setNotice(`${service.title} pricing saved.`);
    }
  }

  async function signOut() {
    await getSupabase().auth.signOut();
    setAuthenticated(false); setUserEmail(""); setEnquiries([]); setReviews([]); setServices([]);
  }

  const newEnquiries = enquiries.filter(item => item.status === "new").length;
  const pendingReviews = reviews.filter(item => !item.is_published).length;

  if (checking) return <main className="admin-shell"><div className="admin-loading">Checking your admin session…</div></main>;

  if (!authenticated) return <main className="admin-shell admin-login-shell">
    <div className="admin-login-card">
      <Link href="/" className="admin-back"><ArrowLeft size={15}/> Back to website</Link>
      <div className="admin-shield"><ShieldCheck size={25}/></div>
      <div className="section-kicker">Pentimo Digital · Secure area</div>
      <h1>Admin portal</h1>
      <p>Sign in with the administrator account approved for this website.</p>
      <form onSubmit={handleLogin} className="admin-login-form">
        <div className="field"><label htmlFor="admin-email">Email address</label><input id="admin-email" type="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)} placeholder="admin@example.com"/></div>
        <div className="field"><label htmlFor="admin-password">Password</label><input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} placeholder="Your password"/></div>
        <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"} <LogOut size={15}/></button>
        {error && <p className="form-status" data-state="error" role="alert">{error}</p>}
      </form>
      <small>Access is granted only to accounts listed in the Pentimo admin allowlist. Passwords are handled by Supabase Auth.</small>
    </div>
  </main>;

  return <main className="admin-shell">
    <header className="admin-topbar"><div><Link href="/" className="admin-back"><ArrowLeft size={15}/> View website</Link><h1>Pentimo <span>Admin</span></h1></div><div className="admin-user"><span>{userEmail}</span><button type="button" onClick={() => void signOut()}><LogOut size={15}/> Sign out</button></div></header>
    <div className="admin-main">
      <div className="admin-welcome"><div><div className="section-kicker">Workspace overview</div><h2>Manage your website.</h2><p>Review enquiries, approve feedback, and keep service pricing up to date.</p></div><button className="admin-refresh" type="button" onClick={() => void loadAll()}><RefreshCw size={15}/> Refresh</button></div>
      <div className="admin-stats">
        <div><span>New enquiries</span><strong>{newEnquiries}</strong><small>Awaiting first review</small></div>
        <div><span>Reviews awaiting approval</span><strong>{pendingReviews}</strong><small>Not visible to visitors</small></div>
        <div><span>Active services</span><strong>{services.filter(item => item.is_active).length}</strong><small>Shown on the website</small></div>
      </div>
      <div className="admin-tabs">
        <button className={tab === "enquiries" ? "active" : ""} onClick={() => setTab("enquiries")}><Inbox size={16}/> Enquiries <b>{enquiries.length}</b></button>
        <button className={tab === "reviews" ? "active" : ""} onClick={() => setTab("reviews")}><MessageSquareQuote size={16}/> Reviews <b>{reviews.length}</b></button>
        <button className={tab === "services" ? "active" : ""} onClick={() => setTab("services")}><Settings2 size={16}/> Services & pricing <b>{services.length}</b></button>
      </div>
      {error && <div className="admin-alert error" role="alert">{error}</div>}
      {notice && <div className="admin-alert success"><Check size={16}/>{notice}</div>}

      {tab === "enquiries" && <section className="admin-panel"><div className="admin-panel-head"><div><h3>Project enquiries</h3><p>Messages submitted through the website contact form.</p></div><span>{enquiries.length} total</span></div>
        {enquiries.length === 0 ? <div className="admin-empty">No enquiries yet. New project messages will appear here.</div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Contact</th><th>Project</th><th>Message</th><th>Received</th><th>Status</th></tr></thead><tbody>{enquiries.map(item => <tr key={item.id}><td><strong>{item.name}</strong><a href={`mailto:${item.email}`}>{item.email}</a></td><td>{item.service || "Not specified"}<small>{item.budget || "Budget not shared"}</small></td><td className="admin-message-cell">{item.message}</td><td>{new Date(item.created_at).toLocaleDateString()}</td><td><select aria-label={`Status for ${item.name}`} value={item.status} onChange={event => void updateEnquiry(item.id, event.target.value)}><option value="new">New</option><option value="reviewing">Reviewing</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select></td></tr>)}</tbody></table></div>}
      </section>}

      {tab === "reviews" && <section className="admin-panel"><div className="admin-panel-head"><div><h3>Customer reviews</h3><p>Only approved reviews are shown publicly.</p></div><span>{pendingReviews} awaiting approval</span></div>
        {reviews.length === 0 ? <div className="admin-empty">No reviews have been submitted yet.</div> : <div className="admin-review-list">{reviews.map(item => <article className="admin-review-row" key={item.id}><div className="review-stars">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={13} fill={i < item.rating ? "currentColor" : "none"}/>)}</div><h4>{item.name} {item.company_role && <small>· {item.company_role}</small>}</h4><p>{item.message}</p><div><span className={item.is_published ? "admin-status published" : "admin-status pending"}>{item.is_published ? "Published" : "Pending"}</span><button type="button" className="admin-action" onClick={() => void publishReview(item.id, !item.is_published)}>{item.is_published ? "Hide review" : "Approve & publish"}</button></div></article>)}</div>}
      </section>}

      {tab === "services" && <section className="admin-panel"><div className="admin-panel-head"><div><h3>Service pricing</h3><p>Leave the starting price empty to show “Custom quote”.</p></div><span>{services.length} services</span></div>
        <div className="admin-service-list">{services.map(service => <article className="admin-service-row" key={service.id}><div><h4>{service.title}</h4><p>{service.is_active ? "Visible on the website" : "Hidden from the website"}</p></div><label>Starting price ({service.currency})<input inputMode="decimal" value={prices[service.id] ?? ""} onChange={event => setPrices(current => ({ ...current, [service.id]: event.target.value }))} placeholder="Leave empty for custom quote"/></label><label>Price note<input value={notes[service.id] ?? ""} onChange={event => setNotes(current => ({ ...current, [service.id]: event.target.value }))} placeholder="e.g. Custom quote based on scope"/></label><button type="button" className="admin-save" onClick={() => void saveService(service)}><Save size={15}/> Save</button></article>)}</div>
      </section>}

      <p className="admin-footnote">Administrator access is verified using Supabase Auth and the server-enforced database allowlist. Keep this account secure.</p>
    </div>
  </main>;
}
