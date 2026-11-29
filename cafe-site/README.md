# Daddy's Kitchen

A standalone restaurant website and kitchen workspace. It is deployed independently from the Pentimo Digital company website.

## Public website

- Brand: Daddy's Kitchen
- Live menu reads categories and published/available menu items from Supabase.
- Customers can browse the menu, build a basket and enter pickup/delivery details.
- Checkout calls the protected \`daddys-kitchen-orders\` Supabase Edge Function. The function validates the request, checks menu availability and recalculates item prices from the database.
- Orders are stored in tenant-scoped Supabase tables and appear in the Kitchen Portal.

## Kitchen portal

Open \`/kitchen\` to sign in with a secure email link. A one-time owner invitation assigns the first authorised account to Daddy's Kitchen.

The owner can review order status, edit categories and menu items, set business contact details, and publish online ordering once the real menu and business details have been confirmed.

## Current launch state

The customer-facing layout and backend ordering workflow are wired. The initial menu and prices are still provisional setup data. Online ordering is deliberately disabled until the business owner verifies:
- Menu items and prices
- Business address and phone number
- Opening hours
- Pickup/delivery availability and service arrangements

The Kitchen Portal checks these requirements before allowing ordering to be enabled. No online payment gateway is configured; the current checkout is cash on pickup or delivery, with any delivery fee confirmed by the kitchen.

## Run locally

\`\`\`bash
npm install
npm run dev
\`\`\`

Set \`NEXT_PUBLIC_SUPABASE_URL\` and \`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY\` in \`.env.local\`.

## Build and type-check

\`\`\`bash
npm run typecheck
npm run build
\`\`\`
