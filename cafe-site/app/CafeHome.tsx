"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Coffee,
  Instagram,
  MapPin,
  Menu as MenuIcon,
  Phone,
  UtensilsCrossed,
  X,
} from "lucide-react";

type Category = "All" | "Coffee" | "Breakfast" | "Bakery" | "Dessert";

type MenuItem = {
  name: string;
  description: string;
  category: Exclude<Category, "All">;
  price: string;
  image: string;
  note?: string;
};

const categories: Category[] = ["All", "Coffee", "Breakfast", "Bakery", "Dessert"];

const menuItems: MenuItem[] = [
  {
    name: "Nook cappuccino",
    description: "A double espresso finished with silky steamed milk.",
    category: "Coffee",
    price: "NPR 260",
    image:
      "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=900&q=85",
    note: "House favourite",
  },
  {
    name: "Iced vanilla latte",
    description: "Chilled espresso, fresh milk and a hint of vanilla.",
    category: "Coffee",
    price: "NPR 290",
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Avocado sourdough",
    description: "Toasted sourdough, crushed avocado, lemon and herbs.",
    category: "Breakfast",
    price: "NPR 380",
    image:
      "https://images.unsplash.com/photo-1525351484163-752941434d8?auto=format&fit=crop&w=900&q=85",
    note: "Vegetarian",
  },
  {
    name: "Morning plate",
    description: "Eggs, buttery toast, greens and crisp breakfast potatoes.",
    category: "Breakfast",
    price: "NPR 420",
    image:
      "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Butter croissant",
    description: "Golden, flaky layers baked until beautifully crisp.",
    category: "Bakery",
    price: "NPR 190",
    image:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Chocolate brownie",
    description: "A soft-centred cocoa brownie with a delicate crust.",
    category: "Dessert",
    price: "NPR 240",
    image:
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=85",
    note: "Baked in-house",
  },
];

const galleryImages = [
  {
    src: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1000&q=85",
    alt: "Freshly ground coffee beans",
    className: "gallery-wide",
  },
  {
    src: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=85",
    alt: "Warm café interior",
    className: "gallery-tall",
  },
  {
    src: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=85",
    alt: "Fresh bakery pastries",
    className: "gallery-small",
  },
];

export default function CafeHome() {
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const visibleItems =
    activeCategory === "All"
      ? menuItems
      : menuItems.filter((item) => item.category === activeCategory);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <div className="cafe-site">
      <div className="announcement">
        <span className="announcement-dot" />
        GOOD COFFEE. FRESH FOOD. ROOM TO SLOW DOWN.
      </div>

      <header className="site-header">
        <a className="brand" href="#home" aria-label="Nook Café home" onClick={closeMenu}>
          <span className="brand-mark">
            <Coffee size={20} strokeWidth={1.7} />
          </span>
          <span className="brand-copy">
            <strong>nook<span>.</span></strong>
            <small>CAFÉ & KITCHEN</small>
          </span>
        </a>

        <button
          className="mobile-menu-button"
          type="button"
          aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileMenuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          {mobileMenuOpen ? <X size={22} /> : <MenuIcon size={22} />}
        </button>

        <nav
          id="primary-navigation"
          className={mobileMenuOpen ? "primary-nav is-open" : "primary-nav"}
          aria-label="Main navigation"
        >
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#story" onClick={closeMenu}>Our story</a>
          <a href="#menu" onClick={closeMenu}>Menu</a>
          <a href="#space" onClick={closeMenu}>The space</a>
          <a href="#visit" onClick={closeMenu}>Visit us</a>
          <a className="nav-visit-link" href="#visit" onClick={closeMenu}>
            Come on in <ArrowUpRight size={15} />
          </a>
        </nav>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><span /> YOUR EVERYDAY COFFEE PLACE</div>
            <h1>A little pause.<br /><em>A lot of good.</em></h1>
            <p>
              Thoughtfully made coffee, comforting plates and a welcoming
              corner to catch up, slow down or simply enjoy the moment.
            </p>
            <div className="hero-actions">
              <a className="button button-dark" href="#menu">
                Explore the menu <ArrowRight size={17} />
              </a>
              <a className="text-link" href="#story">
                Get to know us <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="hero-footnote">
              <span className="hero-footnote-icon"><Check size={13} /></span>
              Made with care, served with a smile.
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-main">
              <img
                src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1500&q=90"
                alt="A freshly prepared coffee on a café table"
                fetchPriority="high"
              />
            </div>
            <div className="hero-image-small">
              <img
                src="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=750&q=85"
                alt="Freshly baked pastries"
              />
            </div>
            <div className="hero-photo-caption">
              <span>01 / 03</span>
              <strong>Good things, made daily.</strong>
            </div>
            <div className="hero-roundel">
              <span>COFFEE</span>
              <Coffee size={19} />
              <span>AND COMPANY</span>
            </div>
          </div>
        </section>

        <section className="intro-strip" aria-label="What makes Nook special">
          <div><Coffee size={19} /><span>Thoughtful coffee</span></div>
          <i />
          <div><UtensilsCrossed size={19} /><span>Fresh, feel-good food</span></div>
          <i />
          <div><Check size={19} /><span>A place to feel at home</span></div>
        </section>

        <section className="story-section section-wrap" id="story">
          <div className="story-image">
            <img
              src="https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1200&q=85"
              alt="A calm and welcoming café dining space"
              loading="lazy"
            />
            <div className="story-image-label">
              <span>THE NOOK WAY</span>
              <strong>Take your time.</strong>
            </div>
          </div>
          <div className="story-copy">
            <div className="eyebrow"><span /> A PLACE FOR THE EVERYDAY</div>
            <h2>Not just a coffee.<br /><em>A change of pace.</em></h2>
            <p>
              We believe the best café moments are often the simplest ones:
              the first sip of the morning, a plate shared between friends,
              or a quiet hour with a good book.
            </p>
            <p>
              Nook is built around that feeling. A thoughtful menu, a relaxed
              atmosphere and the little details that make you want to stay
              a little longer.
            </p>
            <a className="underlined-link" href="#space">
              Step inside <ArrowUpRight size={16} />
            </a>
            <div className="story-signature">
              <span className="signature-line" />
              <span>Good company lives here.</span>
            </div>
          </div>
        </section>

        <section className="menu-section" id="menu">
          <div className="section-wrap">
            <div className="section-heading menu-heading">
              <div>
                <div className="eyebrow"><span /> SOMETHING FOR EVERY MOOD</div>
                <h2>Made to be<br /><em>enjoyed.</em></h2>
              </div>
              <p>
                From your everyday coffee to a slow brunch and something
                sweet, find a favourite and make yourself comfortable.
              </p>
            </div>

            <div className="menu-toolbar">
              <div className="menu-filters" role="group" aria-label="Filter menu by category">
                {categories.map((category) => (
                  <button
                    className={activeCategory === category ? "filter-chip active" : "filter-chip"}
                    type="button"
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    aria-pressed={activeCategory === category}
                  >
                    {category}
                  </button>
                ))}
              </div>
              <span className="menu-currency">MENU · NPR</span>
            </div>

            <div className="menu-grid">
              {visibleItems.map((item, index) => (
                <article className="menu-card" key={item.name}>
                  <div className="menu-card-image">
                    <img src={item.image} alt={item.name} loading="lazy" />
                    {item.note && <span className="menu-item-note">{item.note}</span>}
                    <span className="menu-item-number">0{index + 1}</span>
                  </div>
                  <div className="menu-card-content">
                    <div className="menu-card-title">
                      <div>
                        <span className="menu-card-category">{item.category}</span>
                        <h3>{item.name}</h3>
                      </div>
                      <strong>{item.price}</strong>
                    </div>
                    <p>{item.description}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className="menu-bottom-note">
              <span>Our menu follows the seasons and the good things available each day.</span>
              <a href="#visit">Ask about today’s selection <ArrowUpRight size={15} /></a>
            </div>
          </div>
        </section>

        <section className="values-section section-wrap">
          <div className="values-intro">
            <div className="eyebrow"><span /> THE LITTLE THINGS MATTER</div>
            <h2>Simple things.<br /><em>Done thoughtfully.</em></h2>
          </div>
          <div className="value-item">
            <span className="value-index">01</span>
            <h3>Good ingredients</h3>
            <p>Fresh flavours, familiar favourites and a menu made to feel just right.</p>
          </div>
          <div className="value-item">
            <span className="value-index">02</span>
            <h3>Made with care</h3>
            <p>We take the time to make each cup and plate something worth enjoying.</p>
          </div>
          <div className="value-item">
            <span className="value-index">03</span>
            <h3>Room for everyone</h3>
            <p>Drop in for a quick coffee or settle in and stay a little longer.</p>
          </div>
        </section>

        <section className="space-section" id="space">
          <div className="space-heading section-wrap">
            <div>
              <div className="eyebrow"><span /> AROUND THE NOOK</div>
              <h2>Come for a cup.<br /><em>Stay for the feeling.</em></h2>
            </div>
            <p>
              A warm corner, a familiar table and the kind of atmosphere
              that makes an ordinary day feel a little better.
            </p>
          </div>
          <div className="gallery-grid">
            {galleryImages.map((image) => (
              <div className={"gallery-image " + image.className} key={image.src}>
                <img src={image.src} alt={image.alt} loading="lazy" />
              </div>
            ))}
          </div>
        </section>

        <section className="visit-section section-wrap" id="visit">
          <div className="visit-copy">
            <div className="eyebrow"><span /> YOUR TABLE IS WAITING</div>
            <h2>Make a little<br /><em>time for Nook.</em></h2>
            <p>
              Planning a coffee catch-up, a relaxed breakfast or an afternoon
              treat? We would love to have you.
            </p>
            <a className="button button-light" href="#menu">
              Find your favourite <ArrowRight size={17} />
            </a>
          </div>
          <div className="visit-details">
            <div className="visit-detail">
              <span className="visit-detail-icon"><MapPin size={19} /></span>
              <div><small>FIND US</small><strong>Location details to be added</strong></div>
            </div>
            <div className="visit-detail">
              <span className="visit-detail-icon"><Clock3 size={19} /></span>
              <div><small>OPENING HOURS</small><strong>Opening hours to be added</strong></div>
            </div>
            <div className="visit-detail">
              <span className="visit-detail-icon"><Phone size={19} /></span>
              <div><small>SAY HELLO</small><strong>Contact number to be added</strong></div>
            </div>
            <div className="visit-social">
              <span>FOLLOW ALONG</span>
              <a href="#visit" aria-label="Instagram details to be added"><Instagram size={18} /></a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-mark"><Coffee size={20} strokeWidth={1.7} /></span>
          <span className="brand-copy"><strong>nook<span>.</span></strong><small>CAFÉ & KITCHEN</small></span>
        </a>
        <p>Good coffee, good company, every day.</p>
        <div className="footer-links">
          <a href="#story">Our story</a>
          <a href="#menu">Menu</a>
          <a href="#visit">Visit</a>
        </div>
        <span className="footer-copyright">© {new Date().getFullYear()} Nook Café</span>
      </footer>
    </div>
  );
}
