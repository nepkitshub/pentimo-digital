# Daddy's Kitchen website

A standalone restaurant website and kitchen workspace built with Next.js, React, TypeScript and Supabase.

## Public website
- Responsive restaurant homepage, menu, categories, food photography, story and visit/order section.
- Live menu reads from the Daddy's Kitchen tenant in Supabase.
- Customers can add menu items to a basket, choose pickup or delivery, enter contact details and submit an order.
- The server validates availability and recalculates all prices from the database; customer-submitted prices are never trusted.
- Cash on pickup/delivery is the only enabled payment option. No payment gateway is connected.

## Kitchen workspace
- Visit /kitchen and sign in with an authorised Supabase Auth account.
- Order queue shows guest, contact, fulfillment, items, notes, subtotal and status.
- Staff can move orders through New, Accepted, Preparing, Ready, Served and Cancelled.
- Menu manager supports categories, new items, prices and sold-out availability.
- Managers can review the starter menu and open/pause online checkout.

## Database and server function
- Supabase tenant tables isolate Daddy's Kitchen data.
- Migration: supabase/migrations/20261129_daddys_kitchen_ordering.sql.
- Edge Function source: supabase/functions/daddys-kitchen-orders/index.ts.
- Customer submissions pass through the daddys-kitchen-orders Edge Function. PostgreSQL validates the tenant, items, quantity and final price, then writes order and order lines transactionally.
- Rate limiting uses a per-minute HMAC hash of the trusted request IP; server-only keys stay inside Supabase Edge Function secrets.

## Required environment variables
Set these in the separate Vercel project:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

Do not place Supabase secret/service-role keys in Vercel browser variables or client code. The Edge Function uses the Supabase-managed server secret.

Copy .env.example to .env.local for local development. Never commit actual credentials.

## First-launch checklist

The seeded menu is starter content for layout and system setup, not an approved restaurant menu. Confirm the actual:
- Menu items, categories, descriptions, food images and prices
- Business phone, physical address, opening hours and delivery area/fees
- Owner/staff sign-in accounts and tenant membership

The public site shows a menu review notice and online ordering remains paused until a manager confirms the menu and turns ordering on from /kitchen → Settings. Do not advertise the starter items or prices as verified until the business owner approves them.
