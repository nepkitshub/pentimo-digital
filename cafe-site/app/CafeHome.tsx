"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChefHat,
  Clock3,
  Instagram,
  MapPin,
  Menu as MenuIcon,
  Minus,
  Plus,
  ShoppingBag,
  Phone,
  Truck,
  Utensils,
  X,
} from "lucide-react";
import { getSupabase } from "@/lib/supabase";

type Tenant = {
  id: string;
  name: string;
  status: "active" | "paused";
  features: Record<string, boolean>;
  settings: Record<string, unknown>;
};

type Category = {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
};

type MenuItem = {
  id: string;
  category_id: string | null;
  name: string;
  description: string;
  price: number;
  currency: string;
  image_url: string;
  dietary_labels: string[];
  is_available: boolean;
  is_published: boolean;
  sort_order: number;
};

type CartLine = {
  item: MenuItem;
  quantity: number;
};

type CheckoutResult = {
  order?: {
    order_code?: string;
    total?: number;
    currency?: string;
    status?: string;
  };
  error?: string;
};

const formatMoney = (value: number, currency = "NPR") =>
  currency + " " + Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

const gallery = [
  {
    src: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=85",
    alt: "A generous table of freshly prepared food",
    shape: "gallery-large",
  },
  {
    src: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85",
    alt: "A colourful freshly prepared bowl",
    shape: "gallery-tall",
  },
  {
    src: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85",
    alt: "Fresh pizza prepared in the kitchen",
    shape: "gallery-small",
  },
];

export default function CafeHome() {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [orderConfirmation, setOrderConfirmation] = useState("");
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    fulfillment: "pickup" as "pickup" | "delivery",
    note: "",
  });

  useEffect(() => {
    let active = true;

    async function loadMenu() {
      try {
        const db = getSupabase();
        const { data: tenantRow, error: tenantError } = await db
          .from("pd_cafe_tenants")
          .select("id,name,status,features,settings")
          .eq("slug", "daddys-kitchen")
          .maybeSingle();

        if (tenantError) throw tenantError;
        if (!tenantRow || tenantRow.status !== "active") {
          throw new Error("Daddy's Kitchen is temporarily unavailable. Please check back soon.");
        }

        const [categoryResult, itemResult] = await Promise.all([
          db
            .from("pd_cafe_categories")
            .select("id,name,slug,sort_order")
            .eq("tenant_id", tenantRow.id)
            .eq("is_active", true)
            .order("sort_order"),
          db
            .from("pd_cafe_menu_items")
            .select("id,category_id,name,description,price,currency,image_url,dietary_labels,is_available,is_published,sort_order")
            .eq("tenant_id", tenantRow.id)
            .eq("is_published", true)
            .eq("is_available", true)
            .order("sort_order"),
        ]);

        if (categoryResult.error) throw categoryResult.error;
        if (itemResult.error) throw itemResult.error;

        if (!active) return;
        setTenant(tenantRow as Tenant);
        setCategories((categoryResult.data || []) as Category[]);
        setMenuItems((itemResult.data || []) as MenuItem[]);
      } catch (error) {
        if (!active) return;
        setLoadError(error instanceof Error ? error.message : "We could not load the menu.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadMenu();
    return () => {
      active = false;
    };
  }, []);

  const filteredItems = useMemo(() => {
    if (activeCategory === "all") return menuItems;
    return menuItems.filter((item) => item.category_id === activeCategory);
  }, [activeCategory, menuItems]);

  const cartCount = cart.reduce((total, line) => total + line.quantity, 0);
  const subtotal = cart.reduce(
    (total, line) => total + Number(line.item.price) * line.quantity,
    0,
  );
  const settings = tenant?.settings || {};
  const features = tenant?.features || {};
  const menuIsDraft = settings.menu_is_draft !== false || settings.menu_status !== "published";
  const orderingEnabled =
    tenant?.status === "active" &&
    features.online_ordering === true &&
    settings.ordering_enabled === true &&
    !menuIsDraft;

  const address = String(settings.address || "").trim();
  const phone = String(settings.phone || "").trim();
  const openingHours = String(settings.opening_hours || "").trim();
  const tagline = String(settings.tagline || "Good food. Generous portions. Good company.");

  function addToCart(item: MenuItem) {
    setOrderConfirmation("");
    setCheckoutError("");
    setCart((current) => {
      const existing = current.find((line) => line.item.id === item.id);
      if (existing) {
        return current.map((line) =>
          line.item.id === item.id
            ? { ...line, quantity: Math.min(10, line.quantity + 1) }
            : line,
        );
      }
      return [...current, { item, quantity: 1 }];
    });
  }

  function changeQuantity(id: string, amount: number) {
    setCart((current) =>
      current
        .map((line) =>
          line.item.id === id
            ? { ...line, quantity: Math.min(10, line.quantity + amount) }
            : line,
        )
        .filter((line) => line.quantity > 0),
    );
  }

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCheckoutError("");

    if (!orderingEnabled) {
      setCheckoutError("Online ordering is not open yet. The owner is reviewing the menu and business details.");
      return;
    }

    if (!cart.length) {
      setCheckoutError("Add at least one item to your basket.");
      return;
    }

    setSubmitting(true);
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
      if (!url || !key) throw new Error("Ordering is temporarily unavailable.");

      const response = await fetch(url + "/functions/v1/daddys-kitchen-orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: key,
          Authorization: "Bearer " + key,
        },
        body: JSON.stringify({
          tenant_slug: "daddys-kitchen",
          customer_name: customer.name,
          customer_phone: customer.phone,
          customer_address: customer.address,
          fulfillment_type: customer.fulfillment,
          customer_note: customer.note,
          items: cart.map((line) => ({
            id: line.item.id,
            quantity: line.quantity,
          })),
        }),
      });

      const result = (await response.json()) as CheckoutResult;
      if (!response.ok || !result.order?.order_code) {
        throw new Error(result.error || "We could not submit your order. Please try again.");
      }

      setOrderConfirmation(result.order.order_code);
      setCart([]);
      setCustomer({
        name: "",
        phone: "",
        address: "",
        fulfillment: "pickup",
        note: "",
      });
    } catch (error) {
      setCheckoutError(
        error instanceof Error ? error.message : "We could not submit your order. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function closeNav() {
    setMobileNavOpen(false);
  }

  return (
    <div className="daddy-site">
      <div className="topline">
        <span className="topline-dot" />
        FRESHLY PREPARED · MADE TO BE SHARED
        <span className="topline-right">DADDY'S KITCHEN</span>
      </div>

      <header className="site-header">
        <a className="brand" href="#home" aria-label="Daddy's Kitchen home" onClick={closeNav}>
          <span className="brand-mark"><ChefHat size={23} strokeWidth={1.8} /></span>
          <span className="brand-copy">
            <strong>Daddy's <em>Kitchen</em></strong>
            <small>GOOD FOOD · GOOD COMPANY</small>
          </span>
        </a>

        <button
          className="mobile-menu-toggle"
          type="button"
          onClick={() => setMobileNavOpen((open) => !open)}
          aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileNavOpen}
        >
          {mobileNavOpen ? <X size={22} /> : <MenuIcon size={22} />}
        </button>

        <nav className={mobileNavOpen ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
          <a href="#home" onClick={closeNav}>Home</a>
          <a href="#story" onClick={closeNav}>Our kitchen</a>
          <a href="#menu" onClick={closeNav}>Menu</a>
          <a href="#gallery" onClick={closeNav}>Gallery</a>
          <a href="#visit" onClick={closeNav}>Visit us</a>
          <button className="nav-order-button" type="button" onClick={() => { setCartOpen(true); closeNav(); }}>
            <ShoppingBag size={16} />
            Your order
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </button>
        </nav>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-copy">
            <div className="section-eyebrow"><span /> WELCOME TO DADDY'S KITCHEN</div>
            <h1>Good food.<br /><em>Great company.</em></h1>
            <p>
              {tagline} Pull up a chair, bring your favourite people
              and make room for one more bite.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#menu">
                Explore the menu <ArrowRight size={17} />
              </a>
              <a className="subtle-link" href="#story">A little about us <ArrowUpRight size={16} /></a>
            </div>
            <div className="hero-meta">
              <span><Utensils size={15} /> Made fresh to order</span>
              <span><Check size={14} /> Comfort food, done well</span>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-photo">
              <img
                src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1500&q=90"
                alt="A generous table of freshly prepared food"
                fetchPriority="high"
              />
            </div>
            <div className="hero-photo-secondary">
              <img
                src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=85"
                alt="A fresh bowl prepared in the kitchen"
              />
            </div>
            <div className="hero-stamp">
              <span>GOOD FOOD</span>
              <ChefHat size={22} />
              <span>GOOD MOOD</span>
            </div>
            <div className="hero-caption">
              <small>THE DADDY'S KITCHEN WAY</small>
              <strong>Made with care. Served with heart.</strong>
            </div>
          </div>
        </section>

        <section className="promise-strip" aria-label="Our promise">
          <div><ChefHat size={18} /><span>Prepared with care</span></div>
          <i />
          <div><Utensils size={18} /><span>Familiar favourites</span></div>
          <i />
          <div><Truck size={18} /><span>Pickup & delivery ordering</span></div>
        </section>

        {menuIsDraft && (
          <div className="menu-review-banner">
            <span className="review-banner-icon"><Clock3 size={18} /></span>
            <div>
              <strong>Our menu is being finalised</strong>
              <p>
                The menu below is the current setup for review. Please confirm the dishes,
                prices, contact details and opening hours before online orders are opened.
              </p>
            </div>
            <span className="review-banner-status">ORDERING NOT OPEN</span>
          </div>
        )}

        {loadError && (
          <div className="site-message error-message" role="alert">{loadError}</div>
        )}

        <section className="story-section content-wrap" id="story">
          <div className="story-visual">
            <img
              src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=85"
              alt="A welcoming restaurant table set for a meal"
              loading="lazy"
            />
            <div className="story-note"><small>OUR APPROACH</small><strong>Keep it warm.<br />Keep it delicious.</strong></div>
          </div>
          <div className="story-copy">
            <div className="section-eyebrow"><span /> A KITCHEN FOR EVERY OCCASION</div>
            <h2>Come hungry.<br /><em>Leave happy.</em></h2>
            <p>
              At Daddy's Kitchen, the best meals are the ones enjoyed together.
              From a quick bite to a table full of favourites, we bring comfort,
              flavour and generous hospitality into every visit.
            </p>
            <p>
              Take a look through the menu, find something you love and make
              your next meal an easy one.
            </p>
            <a className="text-arrow" href="#menu">Find your new favourite <ArrowUpRight size={16} /></a>
          </div>
        </section>

        <section className="menu-section" id="menu">
          <div className="content-wrap">
            <div className="section-heading">
              <div>
                <div className="section-eyebrow"><span /> SOMETHING FOR EVERY APPETITE</div>
                <h2>Good things<br /><em>on the menu.</em></h2>
              </div>
              <p>
                Browse our kitchen's current menu. Choose a category and take
                a closer look at what's being prepared.
              </p>
            </div>

            <div className="menu-toolbar">
              <div className="category-tabs" role="group" aria-label="Filter menu categories">
                <button
                  type="button"
                  className={activeCategory === "all" ? "active" : ""}
                  aria-pressed={activeCategory === "all"}
                  onClick={() => setActiveCategory("all")}
                >
                  All items
                </button>
                {categories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    className={activeCategory === category.id ? "active" : ""}
                    aria-pressed={activeCategory === category.id}
                    onClick={() => setActiveCategory(category.id)}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
              <span className="menu-currency">MENU PRICES · NPR</span>
            </div>

            {loading ? (
              <div className="menu-state">Preparing the menu…</div>
            ) : filteredItems.length ? (
              <div className="menu-grid">
                {filteredItems.map((item, index) => (
                  <article className="menu-card" key={item.id}>
                    <div className="menu-card-image">
                      <img
                        src={item.image_url || "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=80"}
                        alt={item.name}
                        loading="lazy"
                      />
                      {item.dietary_labels?.[0] && (
                        <span className="menu-tag">{item.dietary_labels[0]}</span>
                      )}
                      <span className="menu-item-index">{String(index + 1).padStart(2, "0")}</span>
                    </div>
                    <div className="menu-card-content">
                      <div className="menu-card-heading">
                        <span className="menu-category-label">
                          {categories.find((category) => category.id === item.category_id)?.name || "Kitchen favourite"}
                        </span>
                        <strong>{formatMoney(Number(item.price), item.currency)}</strong>
                      </div>
                      <h3>{item.name}</h3>
                      <p>{item.description}</p>
                      <div className="menu-card-footer">
                        <span>{item.is_available ? "Available" : "Currently unavailable"}</span>
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          disabled={!item.is_available}
                          aria-label={"Add " + item.name + " to your basket"}
                        >
                          <Plus size={16} />
                          Add to order
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="menu-state">There are no published items in this category yet.</div>
            )}

            <div className="menu-bottom">
              <span>Have a question about an item? Speak with the kitchen before ordering.</span>
              <button type="button" onClick={() => setCartOpen(true)}>
                View your basket <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </section>

        <section className="kitchen-values content-wrap">
          <div className="values-heading">
            <div className="section-eyebrow"><span /> THE LITTLE THINGS MATTER</div>
            <h2>Made to share.<br /><em>Made with care.</em></h2>
          </div>
          <article><span>01</span><h3>Fresh flavours</h3><p>Food should feel as good as it tastes, with every plate made to be enjoyed.</p></article>
          <article><span>02</span><h3>Comfort first</h3><p>Familiar favourites, generous portions and something for every appetite.</p></article>
          <article><span>03</span><h3>Good company</h3><p>Bring your people, find your place and make time for a proper meal.</p></article>
        </section>

        <section className="gallery-section" id="gallery">
          <div className="content-wrap gallery-heading">
            <div>
              <div className="section-eyebrow"><span /> A TASTE OF THE KITCHEN</div>
              <h2>Good food looks<br /><em>even better together.</em></h2>
            </div>
            <p>A few moments around the table. More good memories to come.</p>
          </div>
          <div className="gallery-grid">
            {gallery.map((image) => (
              <div className={"gallery-image " + image.shape} key={image.src}>
                <img src={image.src} alt={image.alt} loading="lazy" />
              </div>
            ))}
          </div>
        </section>

        <section className="visit-section content-wrap" id="visit">
          <div className="visit-copy">
            <div className="section-eyebrow"><span /> YOUR TABLE IS WAITING</div>
            <h2>Let's make<br /><em>time for a meal.</em></h2>
            <p>
              Planning a catch-up, a family meal or just a quick bite?
              We'd be glad to welcome you.
            </p>
            <a className="button button-primary" href="#menu">Explore the menu <ArrowRight size={17} /></a>
          </div>
          <div className="visit-details">
            <div className="visit-detail">
              <span><MapPin size={18} /></span>
              <div><small>FIND US</small><strong>{address || "Address to be confirmed"}</strong></div>
            </div>
            <div className="visit-detail">
              <span><Clock3 size={18} /></span>
              <div><small>OPENING HOURS</small><strong>{openingHours || "Opening hours to be confirmed"}</strong></div>
            </div>
            <div className="visit-detail">
              <span><Phone size={18} /></span>
              <div><small>SAY HELLO</small><strong>{phone || "Contact number to be confirmed"}</strong></div>
            </div>
            <div className="visit-social">
              <span>FOLLOW ALONG</span>
              <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Daddy's Kitchen Instagram"><Instagram size={18} /></a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-mark"><ChefHat size={22} /></span>
          <span className="brand-copy">
            <strong>Daddy's <em>Kitchen</em></strong>
            <small>GOOD FOOD · GOOD COMPANY</small>
          </span>
        </a>
        <p>Good food. Generous portions. Good company.</p>
        <div className="footer-links">
          <a href="#story">Our kitchen</a>
          <a href="#menu">Menu</a>
          <a href="#visit">Visit</a>
          <a href="/kitchen">Kitchen portal</a>
        </div>
        <span className="footer-copyright">© {new Date().getFullYear()} Daddy's Kitchen</span>
      </footer>

      <button
        type="button"
        className="floating-cart"
        onClick={() => setCartOpen(true)}
        aria-label={"Open order basket, " + cartCount + " items"}
      >
        <ShoppingBag size={19} />
        <span>Your order</span>
        {cartCount > 0 && <b>{cartCount}</b>}
      </button>

      {cartOpen && (
        <div className="cart-overlay" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setCartOpen(false);
        }}>
          <aside className="cart-panel" role="dialog" aria-modal="true" aria-label="Your order basket">
            <div className="cart-panel-head">
              <div>
                <small>DADDY'S KITCHEN</small>
                <h2>Your order</h2>
              </div>
              <button type="button" onClick={() => setCartOpen(false)} aria-label="Close basket"><X size={21} /></button>
            </div>

            {orderConfirmation ? (
              <div className="order-success">
                <span><Check size={28} /></span>
                <small>ORDER RECEIVED</small>
                <h3>Thank you. We've got it.</h3>
                <p>Your order reference is</p>
                <strong className="order-reference">{orderConfirmation}</strong>
                <p>The kitchen will confirm preparation and collection/delivery details using the phone number you provided.</p>
                <button type="button" className="button button-primary" onClick={() => { setOrderConfirmation(""); setCartOpen(false); }}>
                  Back to the menu <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <>
                <div className="cart-lines">
                  {!cart.length ? (
                    <div className="cart-empty">
                      <ShoppingBag size={30} />
                      <strong>Your basket is empty</strong>
                      <p>Choose something from the menu to get started.</p>
                      <button type="button" onClick={() => setCartOpen(false)}>Browse menu <ArrowDown size={15} /></button>
                    </div>
                  ) : cart.map((line) => (
                    <article className="cart-line" key={line.item.id}>
                      <img
                        src={line.item.image_url || "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=400&q=80"}
                        alt=""
                      />
                      <div className="cart-line-info">
                        <strong>{line.item.name}</strong>
                        <small>{formatMoney(Number(line.item.price), line.item.currency)}</small>
                        <b>{formatMoney(Number(line.item.price) * line.quantity, line.item.currency)}</b>
                      </div>
                      <div className="quantity-control">
                        <button type="button" onClick={() => changeQuantity(line.item.id, -1)} aria-label={"Remove one " + line.item.name}><Minus size={13} /></button>
                        <span>{line.quantity}</span>
                        <button type="button" onClick={() => changeQuantity(line.item.id, 1)} aria-label={"Add one " + line.item.name}><Plus size={13} /></button>
                      </div>
                    </article>
                  ))}
                </div>

                <form className="checkout-form" onSubmit={submitOrder}>
                  <div className="checkout-heading">
                    <small>YOUR DETAILS</small>
                    <h3>Where should we bring it?</h3>
                  </div>

                  <label>
                    Name
                    <input
                      required
                      minLength={2}
                      maxLength={100}
                      autoComplete="name"
                      value={customer.name}
                      onChange={(event) => setCustomer((value) => ({ ...value, name: event.target.value }))}
                      placeholder="Your name"
                    />
                  </label>
                  <label>
                    Phone number
                    <input
                      required
                      type="tel"
                      maxLength={25}
                      autoComplete="tel"
                      value={customer.phone}
                      onChange={(event) => setCustomer((value) => ({ ...value, phone: event.target.value }))}
                      placeholder="98XXXXXXXX"
                    />
                  </label>

                  <div className="fulfillment-switch" role="group" aria-label="Pickup or delivery">
                    <button type="button" className={customer.fulfillment === "pickup" ? "active" : ""} onClick={() => setCustomer((value) => ({ ...value, fulfillment: "pickup", address: "" }))}>
                      <ShoppingBag size={16} /> Pickup
                    </button>
                    <button type="button" className={customer.fulfillment === "delivery" ? "active" : ""} onClick={() => setCustomer((value) => ({ ...value, fulfillment: "delivery" }))}>
                      <Truck size={16} /> Delivery
                    </button>
                  </div>

                  {customer.fulfillment === "delivery" && (
                    <label>
                      Delivery address
                      <textarea
                        required
                        minLength={8}
                        maxLength={300}
                        value={customer.address}
                        onChange={(event) => setCustomer((value) => ({ ...value, address: event.target.value }))}
                        placeholder="Street, area and a nearby landmark"
                        rows={2}
                      />
                    </label>
                  )}

                  <label>
                    Special instructions (optional)
                    <textarea
                      maxLength={500}
                      value={customer.note}
                      onChange={(event) => setCustomer((value) => ({ ...value, note: event.target.value }))}
                      placeholder="Allergies or other kitchen notes"
                      rows={2}
                    />
                  </label>

                  <div className="checkout-total">
                    <span>Food subtotal</span>
                    <strong>{formatMoney(subtotal)}</strong>
                  </div>
                  <p className="checkout-payment-note">
                    Cash on pickup or delivery. Any delivery fee is confirmed by the kitchen.
                  </p>

                  {menuIsDraft && (
                    <div className="checkout-disabled-note">
                      Ordering is not open yet. The owner needs to confirm the menu, prices and business details first.
                    </div>
                  )}
                  {checkoutError && <p className="checkout-error" role="alert">{checkoutError}</p>}

                  <button
                    className="place-order-button"
                    type="submit"
                    disabled={!cart.length || submitting || !orderingEnabled}
                  >
                    {submitting ? "Sending order…" : orderingEnabled ? "Place order" : "Ordering not open yet"}
                    <ArrowUpRight size={17} />
                  </button>
                  <p className="checkout-footnote">No online payment is collected on this website.</p>
                </form>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
