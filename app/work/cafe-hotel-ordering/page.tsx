import type {Metadata} from "next";
import Link from "next/link";
import {ArrowLeft,ArrowUpRight,CheckCircle2,Coffee,QrCode,Smartphone,Utensils} from "lucide-react";
import {CafeOrderingExperience} from "@/components/CafeOrderingExperience";

export const metadata:Metadata={
  title:"Café & Hotel QR Ordering",
  description:"An interactive concept for QR menus, table ordering, room service and restaurant order management by Pentimo Digital."
};

export default function CafeHotelOrderingPage(){
  return <main className="cafe-project-page">
    <section className="cafe-project-hero">
      <div className="container">
        <Link className="cafe-back-link" href="/work"><ArrowLeft size={15}/> Back to Our Work</Link>
        <div className="cafe-hero-grid">
          <div className="cafe-hero-copy">
            <div className="cafe-eyebrow"><span/> PENTIMO DIGITAL · PRODUCT CONCEPT</div>
            <h1>A better menu.<br/><em>A smoother service.</em></h1>
            <p>A QR-powered ordering experience for cafés, restaurants and hotels. Guests scan, explore the menu and send an order from their own phone — while the team manages everything from one dashboard.</p>
            <div className="cafe-hero-actions">
              <a className="cafe-primary-link" href="#live-demo">Explore the live demo <ArrowUpRight size={17}/></a>
              <span><CheckCircle2 size={15}/> Designed for dine-in and room service</span>
            </div>
            <div className="cafe-hero-stats"><div><strong>01</strong><small>Scan the QR</small></div><div><strong>02</strong><small>Choose your menu</small></div><div><strong>03</strong><small>Send your order</small></div></div>
          </div>
          <div className="cafe-hero-visual" aria-label="Illustration of a phone displaying a digital restaurant menu">
            <div className="cafe-visual-orbit cafe-orbit-one"/>
            <div className="cafe-visual-orbit cafe-orbit-two"/>
            <div className="cafe-visual-note cafe-note-top"><QrCode size={17}/><span><strong>Scan to open</strong><small>No app required</small></span></div>
            <div className="cafe-phone-mock">
              <div className="cafe-phone-speaker"/>
              <div className="cafe-phone-top"><span>THE DAILY TABLE</span><Coffee size={15}/></div>
              <div className="cafe-phone-photo"/>
              <small className="cafe-phone-kicker">GOOD FOOD, GOOD MOOD</small>
              <strong>Something<br/>delicious awaits.</strong>
              <div className="cafe-phone-menu-row"><span><i/> Cappuccino</span><b>NPR 260</b></div>
              <div className="cafe-phone-menu-row"><span><i/> Avocado toast</span><b>NPR 380</b></div>
              <div className="cafe-phone-cta">View digital menu <ArrowUpRight size={13}/></div>
            </div>
            <div className="cafe-visual-note cafe-note-bottom"><Smartphone size={17}/><span><strong>Guest-first ordering</strong><small>Phone, tablet or laptop</small></span></div>
            <div className="cafe-visual-stamp">SCAN<br/>ORDER<br/>ENJOY</div>
          </div>
        </div>
      </div>
    </section>

    <section className="cafe-demo-section" id="live-demo">
      <div className="container">
        <div className="cafe-section-heading">
          <div><div className="cafe-eyebrow"><span/> TRY THE CONCEPT</div><h2>One system.<br/><em>Two experiences.</em></h2></div>
          <p>Switch between the guest menu and the business dashboard to see how a physical café or hotel could use the same system.</p>
        </div>
        <CafeOrderingExperience/>
        <p className="cafe-demo-disclaimer">Interactive design prototype · Sample menu and orders · Orders are not sent to a real restaurant or kitchen.</p>
      </div>
    </section>

    <section className="cafe-how-section">
      <div className="container">
        <div className="cafe-section-heading cafe-section-heading-light">
          <div><div className="cafe-eyebrow"><span/> SIMPLE FOR EVERYONE</div><h2>From table to kitchen.<br/><em>Without the wait.</em></h2></div>
          <p>Keep the experience simple for guests and give the business a clear way to manage the service behind the scenes.</p>
        </div>
        <div className="cafe-steps-grid">
          <article><span>01</span><QrCode size={24}/><h3>Scan</h3><p>A guest scans the QR code placed on a table, counter, menu stand or hotel room.</p></article>
          <article><span>02</span><Utensils size={24}/><h3>Explore</h3><p>The digital menu shows current dishes, clear prices, photos, dietary notes and options.</p></article>
          <article><span>03</span><Smartphone size={24}/><h3>Order</h3><p>The guest selects items, adds notes, confirms the table or room and places an order.</p></article>
          <article><span>04</span><CheckCircle2 size={24}/><h3>Prepare</h3><p>The team receives the order on its dashboard and updates its progress for the guest.</p></article>
        </div>
      </div>
    </section>

    <section className="cafe-owner-section">
      <div className="container cafe-owner-grid">
        <div><div className="cafe-eyebrow"><span/> BUILT AROUND THE BUSINESS</div><h2>Your menu changes.<br/><em>Your digital menu keeps up.</em></h2><p>Owners should not need a developer every time a dish sells out or a price changes. The real product can give each business its own secure management area.</p><Link className="cafe-primary-link" href="/contact">Discuss a café or hotel system <ArrowUpRight size={17}/></Link></div>
        <div className="cafe-owner-features">
          <article><span><Utensils size={19}/></span><div><h3>Menu and categories</h3><p>Add dishes, photos, ingredients, add-ons, prices and availability.</p></div></article>
          <article><span><QrCode size={19}/></span><div><h3>Tables, rooms and QR codes</h3><p>Create a different QR code for every table, counter or hotel room.</p></div></article>
          <article><span><CheckCircle2 size={19}/></span><div><h3>Incoming orders</h3><p>See new orders, confirm them and update preparation or serving status.</p></div></article>
          <article><span><Coffee size={19}/></span><div><h3>Multiple branches</h3><p>Run separate menus, prices and order queues for each location.</p></div></article>
        </div>
      </div>
    </section>

    <section className="cafe-final-cta"><div className="container"><div><div className="cafe-eyebrow"><span/> YOUR BUSINESS, YOUR MENU</div><h2>Make ordering easier<br/>for every guest.</h2><p>We can shape this concept around your café, restaurant or hotel workflow.</p></div><Link className="cafe-primary-link" href="/contact">Plan your ordering system <ArrowUpRight size={17}/></Link></div></section>
  </main>;
}
