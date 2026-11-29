"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Coffee,
  CreditCard,
  Heart,
  Leaf,
  MapPin,
  Menu as MenuIcon,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingBasket,
  Truck,
  Utensils,
  X,
} from "lucide-react";
import { getSupabase } from "@/lib/supabase";

type Category = {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
};

type MenuItem = {
  id: string;
  name: string;
  description: string;
  category_id: string | null;
  price: number;
  currency: string;
  image_url: string;
  dietary_labels: string[];
  is_available: boolean;
  is_published: boolean;
  sort_order: number;
};

type Tenant = {
  id: string;
  name: string;
  slug: string;
  status: "active" | "paused";
  features: Record<string, boolean>;
  settings: Record<string, unknown>;
};

type CartLine = {
  item: MenuItem;
  quantity: number;
};

type OrderReceipt = {
  order_code: string;
  total: number;
  currency: string;
};

const formatMoney = (value: number, currency = "NPR") =>
  currency + " " + value.toLocaleString("en-IN", { maximumFractionDigits: 0 });

const fallbackHero =
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1500&q=90";

const sampleGallery = [
  {
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85",
    alt: "A colourful freshly prepared meal",
  },
  {
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85",
    alt: "A freshly baked savoury dish",
  },
  {
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=85",
    alt: "Food being prepared on a grill",
  },
];

export default function CafeHome() {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [fulfillmentType, setFulfillmentType] = useState<"pickup" | "delivery">("pickup");
  const [customerNote, setCustomerNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    let active = true;

    async function loadMenu() {
      try {
        const db = getSupabase();
        const { data: tenantData, error: tenantError } = await db
          .from("pd_cafe_tenants")
          .select("id,name,slug,status,features,settings")
          .eq("slug", "daddys-kitchen")
          .eq("status", "active")
          .maybeSingle();

        if (tenantError) throw tenantError;
        if (!tenantData) throw new Error("Daddy's Kitchen menu is not available right now.");

        const [categoryResult, itemResult] = await Promise.all([
          db
            .from("pd_cafe_categories")
            .select("id,name,slug,sort_order")
            .eq("tenant_id", tenantData.id)
            .eq("is_active", true)
            .order("sort_order"),
          db
            .from("pd_cafe_menu_items")
            .select("id,name,description,category_id,price,currency,image_url,dietary_labels,is_available,is_published,sort_order")
            .eq("tenant_id", tenantData.id)
            .eq("is_published", true)
            .eq("is_available", true)
            .order("sort_order"),
        ]);

        if (categoryResult.error) throw categoryResult.error;
        if (itemResult.error) throw itemResult.error;
        if (!active) return;

        setTenant(tenantData as Tenant);
        setCategories((categoryResult.data || []) as Category[]);
        setItems((itemResult.data || []) as MenuItem[]);
      } catch (error) {
        if (!active) return;
        setMenuError(error instanceof Error ? error.message : "The menu could not be loaded.");
      } finally {
        if (active) setLoadingMenu(false);
      }
    }

    void loadMenu();
    return () => { active = false; };
  }, []);

  const filteredItems = useMemo(
    () => activeCategory === "all"
      ? items
      : items.filter((item) => item.category_id === activeCategory),
    [activeCategory, items],
  );

  const cartCount = cart.reduce((total, line) => total + line.quantity, 0);
  const cartTotal = cart.reduce((total, line) => total + Number(line.item.price) * line.quantity, 0);
  const menuIsDraft = tenant?.settings?.menu_is_draft === true;
  const orderingOpen =
    tenant?.status === "active" &&
    tenant?.features?.online_ordering === true &&
    tenant?.settings?.ordering_enabled === true &&
    !menuIsDraft;

  function closeNavigation() {
    setMobileMenuOpen(false);
  }

  function addToCart(item: MenuItem) {
    setCart((current) => {
      const existing = current.find((line) => line.item.id === item.id);
      if (existing) {
        return current.map((line) =>
          line.item.id === item.id ? { ...line, quantity: Math.min(10, line.quantity + 1) } : line,
        );
      }
      return [...current, { item, quantity: 1 }];
    });
    setReceipt(null);
    setOrderError("");
    setCartOpen(true);
  }

  function changeQuantity(itemId: string, change: number) {
    setCart((current) =>
      current
        .map((line) =>
          line.item.id === itemId
            ? { ...line, quantity: Math.max(0, Math.min(10, line.quantity + change)) }
            : line,
        )
        .filter((line) => line.quantity > 0),
    );
  }

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!orderingOpen) {
      setOrderError("Online ordering is not open yet. Please check back soon.");
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || cart.length === 0) {
      setOrderError("Complete the required details and add at least one item.");
      return;
    }
    if (fulfillmentType === "delivery" && customerAddress.trim().length < 8) {
      setOrderError("Please enter your full delivery address.");
      return;
    }

    setSubmitting(true);
    setOrderError("");

    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
      if (!supabaseUrl || !publishableKey) {
        throw new Error("Ordering is temporarily unavailable. Please try again later.");
      }

      const response = await fetch(supabaseUrl + "/functions/v1/daddys-kitchen-orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: publishableKey,
        },
        body: JSON.stringify({
          tenant_slug: "daddys-kitchen",
          customer_name: customerName.trim(),
          customer_phone: customerPhone.trim(),
          customer_address: customerAddress.trim(),
          fulfillment_type: fulfillmentType,
          customer_note: customerNote.trim(),
          items: cart.map((line) => ({ id: line.item.id, quantity: line.quantity })),
        }),
      });

      const payload = await response.json() as {
        order?: { order_code?: string; total?: number; currency?: string };
        error?: string;
      };

      if (!response.ok || !payload.order?.order_code) {
        throw new Error(payload.error || "We could not submit your order.");
      }

      setReceipt({
        order_code: payload.order.order_code,
        total: Number(payload.order.total || cartTotal),
        currency: payload.order.currency || "NPR",
      });
      setCart([]);
      setCustomerNote("");
      setCustomerAddress("");
    } catch (error) {
      setOrderError(error instanceof Error ? error.message : "We could not submit your order.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="restaurant-site">
      <div className="top-note">
        <span className="top-note-dot" />
        GOOD FOOD · GENEROUS PORTIONS · GOOD COMPANY
      </div>

      <header className="restaurant-header">
        <a className="restaurant-brand" href="#home" aria-label="Daddy's Kitchen home" onClick={closeNavigation}>
          <span className="restaurant-brand-icon"><Utensils size={21} strokeWidth={1.8} /></span>
          <span className="restaurant-brand-name">
            <strong>Daddy&apos;s <em>Kitchen</em></strong>
            <small>FOOD MADE WITH HEART</small>
          </span>
        </a>

        <button
          className="restaurant-mobile-toggle"
          type="button"
          aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          {mobileMenuOpen ? <X size={21} /> : <MenuIcon size={21} />}
        </button>

        <nav className={mobileMenuOpen ? "restaurant-nav is-open" : "restaurant-nav"} aria-label="Main navigation">
          <a href="#home" onClick={closeNavigation}>Home</a>
          <a href="#menu" onClick={closeNavigation}>Our menu</a>
          <a href="#story" onClick={closeNavigation}>Our kitchen</a>
          <a href="#visit" onClick={closeNavigation}>Visit & order</a>
          <button className="nav-order-button" type="button" onClick={() => { setCartOpen(true); closeNavigation(); }}>
            <ShoppingBag size={16} /> Your order <span>{cartCount}</span>
          </button>
        </nav>
      </header>

      <main>
        <section className="restaurant-hero" id="home">
          <div className="restaurant-hero-copy">
            <div className="restaurant-eyebrow"><span /> WELCOME TO DADDY&apos;S KITCHEN</div>
            <h1>Big flavour.<br /><em>Made to bring us together.</em></h1>
            <p>
              Comforting favourites, freshly prepared plates and a little something
              for every appetite. Find your next favourite and make yourself at home.
            </p>
            <div className="restaurant-hero-actions">
              <a className="button button-primary" href="#menu">Explore the menu <ArrowRight size={17} /></a>
              <a className="button button-quiet" href="#story">Our kitchen <ArrowUpRight size={16} /></a>
            </div>
            <div className="restaurant-hero-points">
              <span><Check size={14} /> Made fresh to order</span>
              <span><Heart size={14} /> Good food, shared</span>
            </div>
          </div>

          <div className="restaurant-hero-art">
            <div className="hero-photo-frame">
              <img src={fallbackHero} alt="A table filled with freshly prepared food" fetchPriority="high" />
            </div>
            <div className="hero-photo-small">
              <img src="https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=700&q=85" alt="Freshly prepared dumplings" />
            </div>
            <div className="hero-sticker">
              <span>GOOD FOOD</span>
              <Utensils size={19} />
              <span>GOOD MOOD</span>
            </div>
            <div className="hero-photo-caption">
              <span>THE DADDY&apos;S KITCHEN WAY</span>
              <strong>Gather around.</strong>
            </div>
          </div>
        </section>

        <section className="restaurant-feature-strip" aria-label="Our approach">
          <div><Coffee size={19} /><span>Comfort food favourites</span></div>
          <i />
          <div><Utensils size={19} /><span>Freshly prepared</span></div>
          <i />
          <div><Heart size={19} /><span>Made for sharing</span></div>
        </section>

        {menuIsDraft && (
          <div className="menu-draft-notice">
            <span><CheckCircle2 size={17} /></span>
            <div>
              <strong>Our starter menu is being finalised.</strong>
              <p>The dishes and prices below are editable setup content. Online checkout will open once the kitchen confirms its final menu and prices.</p>
            </div>
          </div>
        )}

        <section className="restaurant-menu-section" id="menu">
          <div className="content-width">
            <div className="section-heading restaurant-menu-heading">
              <div>
                <div className="restaurant-eyebrow"><span /> SOMETHING FOR EVERY APPETITE</div>
                <h2>Good things<br /><em>are on the menu.</em></h2>
              </div>
              <p>
                Browse the kitchen&apos;s current selection. Pick a favourite, add it to
                your basket and build a meal that feels just right.
              </p>
            </div>

            <div className="menu-filter-bar">
              <div className="menu-filter-list" role="group" aria-label="Filter menu categories">
                <button
                  className={activeCategory === "all" ? "active" : ""}
                  type="button"
                  onClick={() => setActiveCategory("all")}
                  aria-pressed={activeCategory === "all"}
                >All items</button>
                {categories.map((category) => (
                  <button
                    className={activeCategory === category.id ? "active" : ""}
                    type="button"
                    key={category.id}
                    onClick={() => setActiveCategory(category.id)}
                    aria-pressed={activeCategory === category.id}
                  >{category.name}</button>
                ))}
              </div>
              <span className="menu-price-label">MENU PRICES · NPR</span>
            </div>

            {loadingMenu ? (
              <div className="menu-state"><span className="loading-spinner" /> Loading the menu…</div>
            ) : menuError ? (
              <div className="menu-state menu-state-error">{menuError}</div>
            ) : filteredItems.length === 0 ? (
              <div className="menu-state">This section is being updated. Please check back soon.</div>
            ) : (
              <div className="restaurant-menu-grid">
                {filteredItems.map((item, index) => (
                  <article className="restaurant-menu-card" key={item.id}>
                    <div className="restaurant-menu-photo">
                      {item.image_url
                        ? <img src={item.image_url} alt={item.name} loading="lazy" />
                        : <div className="menu-photo-fallback"><Utensils size={28} /></div>}
                      <span className="menu-photo-index">{String(index + 1).padStart(2, "0")}</span>
                      {item.dietary_labels?.includes("Vegetarian") && <span className="menu-diet-tag"><Leaf size={11} /> Vegetarian</span>}
                    </div>
                    <div className="restaurant-menu-card-content">
                      <div className="restaurant-menu-card-head">
                        <div>
                          <small>{categories.find((category) => category.id === item.category_id)?.name || "From our kitchen"}</small>
                          <h3>{item.name}</h3>
                        </div>
                        <strong>{formatMoney(Number(item.price), item.currency)}</strong>
                      </div>
                      <p>{item.description}</p>
                      <button className="add-to-basket" type="button" onClick={() => addToCart(item)}>
                        <Plus size={15} /> Add to order
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="restaurant-story-section content-width" id="story">
          <div className="restaurant-story-photo">
            <img
              src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1300&q=85"
              alt="Food prepared fresh over a grill"
              loading="lazy"
            />
            <div className="story-photo-note"><span>THE HEART OF THE KITCHEN</span><strong>Made with care.</strong></div>
          </div>
          <div className="restaurant-story-copy">
            <div className="restaurant-eyebrow"><span /> A LITTLE ABOUT US</div>
            <h2>More than a meal.<br /><em>A reason to gather.</em></h2>
            <p>
              Daddy&apos;s Kitchen is all about the joy of a satisfying meal:
              familiar flavours, generous plates and the simple pleasure of
              sitting down together.
            </p>
            <p>
              Whether you&apos;re stopping by for a quick bite or planning a meal
              with your favourite people, there&apos;s always room at the table.
            </p>
            <a className="story-text-link" href="#menu">Find something you&apos;ll love <ArrowUpRight size={16} /></a>
            <div className="story-signoff"><span /> Good food brings people closer.</div>
          </div>
        </section>

        <section className="restaurant-gallery-section">
          <div className="content-width gallery-heading">
            <div>
              <div className="restaurant-eyebrow"><span /> A TASTE OF THE GOOD THINGS</div>
              <h2>Made for the<br /><em>moments that matter.</em></h2>
            </div>
            <p>Come hungry. Leave happy. And bring someone who loves good food as much as you do.</p>
          </div>
          <div className="restaurant-gallery-grid">
            {sampleGallery.map((image, index) => (
              <div className={"restaurant-gallery-image gallery-image-" + (index + 1)} key={image.image}>
                <img src={image.image} alt={image.alt} loading="lazy" />
              </div>
            ))}
          </div>
        </section>

        <section className="restaurant-visit-section content-width" id="visit">
          <div className="visit-card-main">
            <div className="restaurant-eyebrow"><span /> READY WHEN YOU ARE</div>
            <h2>Good food is<br /><em>always a good idea.</em></h2>
            <p>Take a look through the menu, choose your favourites and make room for something delicious.</p>
            <button className="button button-light" type="button" onClick={() => { setCartOpen(true); }}>
              Build your order <ShoppingBag size={16} />
            </button>
          </div>
          <div className="visit-card-details">
            <article>
              <span><ShoppingBasket size={20} /></span>
              <div><small>HOW TO ORDER</small><strong>Pickup or delivery</strong><p>Choose how you&apos;d like to receive your meal at checkout.</p></div>
            </article>
            <article>
              <span><CreditCard size={20} /></span>
              <div><small>PAYMENT</small><strong>Cash on arrival</strong><p>Pay in cash when your order is delivered or collected.</p></div>
            </article>
            <article>
              <span><Clock3 size={20} /></span>
              <div><small>ORDER STATUS</small><strong>Kitchen-confirmed orders</strong><p>Every submitted order is recorded for the kitchen team.</p></div>
            </article>
          </div>
        </section>
      </main>

      <footer className="restaurant-footer">
        <a className="restaurant-brand footer-restaurant-brand" href="#home">
          <span className="restaurant-brand-icon"><Utensils size={20} /></span>
          <span className="restaurant-brand-name">
            <strong>Daddy&apos;s <em>Kitchen</em></strong>
            <small>FOOD MADE WITH HEART</small>
          </span>
        </a>
        <p>Good food. Generous portions. Good company.</p>
        <div className="restaurant-footer-links">
          <a href="#story">Our kitchen</a>
          <a href="#menu">Menu</a>
          <a href="#visit">Order</a>
        </div>
        <span>© {new Date().getFullYear()} Daddy&apos;s Kitchen</span>
      </footer>

      {cartOpen && (
        <div className="cart-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}>
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
            <div className="cart-drawer-head">
              <div>
                <span className="cart-kicker">DADDY&apos;S KITCHEN</span>
                <h2 id="cart-title">{receipt ? "Order received" : "Your basket"}</h2>
              </div>
              <button className="cart-close" type="button" aria-label="Close basket" onClick={() => setCartOpen(false)}><X size={21} /></button>
            </div>

            {receipt ? (
              <div className="order-receipt">
                <span className="receipt-check"><CheckCircle2 size={29} /></span>
                <small>ORDER CONFIRMATION</small>
                <h3>Thank you for your order.</h3>
                <p>Your order has been recorded and sent to the kitchen queue.</p>
                <div className="receipt-code"><span>ORDER NUMBER</span><strong>{receipt.order_code}</strong></div>
                <div className="receipt-total"><span>Subtotal</span><strong>{formatMoney(receipt.total, receipt.currency)}</strong></div>
                <p className="receipt-payment">This is the order subtotal. Any delivery charge will be confirmed by the kitchen. Payment: cash on pickup or delivery.</p>
                <button className="button button-primary receipt-done" type="button" onClick={() => { setReceipt(null); setCartOpen(false); }}>
                  Continue browsing <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <>
                <div className="cart-drawer-body">
                  {cart.length === 0 ? (
                    <div className="cart-empty">
                      <span><ShoppingBag size={26} /></span>
                      <strong>Your basket is empty.</strong>
                      <p>Choose something from the menu and it&apos;ll appear here.</p>
                      <button type="button" onClick={() => setCartOpen(false)}>Browse the menu <ArrowUpRight size={15} /></button>
                    </div>
                  ) : (
                    <>
                      <div className="cart-lines">
                        {cart.map((line) => (
                          <article className="cart-line" key={line.item.id}>
                            <div className="cart-line-photo">
                              {line.item.image_url && <img src={line.item.image_url} alt="" />}
                            </div>
                            <div className="cart-line-content">
                              <strong>{line.item.name}</strong>
                              <small>{formatMoney(Number(line.item.price), line.item.currency)} each</small>
                              <b>{formatMoney(Number(line.item.price) * line.quantity, line.item.currency)}</b>
                              <div className="cart-quantity">
                                <button type="button" aria-label={"Remove one " + line.item.name} onClick={() => changeQuantity(line.item.id, -1)}><Minus size={13} /></button>
                                <span>{line.quantity}</span>
                                <button type="button" aria-label={"Add one " + line.item.name} onClick={() => changeQuantity(line.item.id, 1)}><Plus size={13} /></button>
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>

                      <div className="cart-summary">
                        <div><span>Order subtotal</span><strong>{formatMoney(cartTotal)}</strong></div>
                        <small>Delivery charges, if applicable, are confirmed by the kitchen and are not included in this subtotal.</small>
                      </div>

                      <form className="checkout-form" onSubmit={submitOrder}>
                        <div className="checkout-form-heading"><span>01</span><div><strong>Your details</strong><small>So the kitchen knows where to send your order.</small></div></div>
                        <label>Your name<input required minLength={2} maxLength={100} value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Name for the order" /></label>
                        <label>Phone number<input required inputMode="tel" maxLength={25} value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} placeholder="Your contact number" /></label>

                        <div className="checkout-form-heading checkout-second-heading"><span>02</span><div><strong>Receive your order</strong><small>Choose pickup or delivery.</small></div></div>
                        <div className="fulfillment-options">
                          <button className={fulfillmentType === "pickup" ? "selected" : ""} type="button" onClick={() => setFulfillmentType("pickup")}><ShoppingBag size={16} /> Pickup</button>
                          <button className={fulfillmentType === "delivery" ? "selected" : ""} type="button" onClick={() => setFulfillmentType("delivery")}><Truck size={16} /> Delivery</button>
                        </div>
                        {fulfillmentType === "delivery" && (
                          <label>Delivery address<textarea required rows={3} value={customerAddress} onChange={(event) => setCustomerAddress(event.target.value)} placeholder="Street, area, city and nearby landmark" /></label>
                        )}
                        <label>Special instructions <span className="optional-label">OPTIONAL</span><textarea rows={2} maxLength={500} value={customerNote} onChange={(event) => setCustomerNote(event.target.value)} placeholder="Allergies or other notes for the kitchen" /></label>

                        <div className="checkout-payment"><span><CreditCard size={17} /></span><div><strong>Cash on pickup or delivery</strong><small>No online payment is collected.</small></div></div>

                        {!orderingOpen && (
                          <div className="checkout-paused">
                            <Clock3 size={17} />
                            <span>Checkout is paused until Daddy&apos;s Kitchen confirms its final menu and prices.</span>
                          </div>
                        )}
                        {orderError && <p className="checkout-error" role="alert">{orderError}</p>}
                        <button className="submit-order-button" type="submit" disabled={submitting || !orderingOpen || cart.length === 0}>
                          {submitting ? "Sending order…" : orderingOpen ? "Place order · " + formatMoney(cartTotal) : "Online ordering not open yet"}
                          {!submitting && orderingOpen && <ArrowUpRight size={17} />}
                        </button>
                        <p className="checkout-footnote"><Check size={13} /> Your basket total is calculated from the current published menu.</p>
                      </form>
                    </>
                  )}
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
