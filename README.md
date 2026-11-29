# Pentimo Digital

Public website and content management portal for Pentimo Digital.

## Website
- Home: service overview, selected projects, reviews, FAQs
- Services: individually addressable service detail pages and pricing information
- Our work: published portfolio entries, including the independent Daddy's Kitchen restaurant website
- About: company information
- Contact: project enquiries
- Help: conversational service assistant available through the floating help button

## Admin portal
Open \`/admin\` and sign in with an authorized administrator account.

The portal manages:
- Homepage and About content
- Contact details, social links, footer information, SEO metadata and the complete brand logo
- Services, detail-page content, service images, visibility, starting prices and optional maximum prices
- Portfolio projects, publication status, and validated external project links
- FAQs
- Customer enquiries, contact phone numbers and enquiry status
- Customer reviews, public review display, and publication approval
- Uploaded images in the Supabase Storage media library

## Daddy's Kitchen

- Public restaurant website: [daddys-kitchen.vercel.app](https://daddys-kitchen.vercel.app)
- The standalone Next.js app is in \`cafe-site/\` and deployed through the separate Vercel project \`daddys-kitchen\`.
- The public menu is read from the Daddy's Kitchen tenant in Supabase.
- Customer checkout calls the rate-limited \`daddys-kitchen-orders\` Supabase Edge Function. The server checks menu availability and calculates the order total from saved database prices.
- Kitchen Portal: \`/kitchen\`. An authorised owner can manage menu content, review orders, update order status and maintain business details.
- The first menu and prices are provisional setup data. Online ordering is intentionally disabled until the owner confirms the actual menu, prices, address, phone number and opening hours.
- Cash on pickup or delivery is the only current payment option. A payment gateway is not configured.

## Stack
Next.js App Router, React, TypeScript, Supabase PostgreSQL/Auth/Storage/Edge Functions, and Vercel.

## Pentimo environment

Required:
- \`NEXT_PUBLIC_SUPABASE_URL\`
- \`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY\`

Optional:
- \`OPENAI_API_KEY\`: enables generative multi-turn responses in the floating assistant. Without it, the assistant uses the built-in service guide.
- \`RESEND_API_KEY\`, \`CONTACT_TO_EMAIL\`, and \`CONTACT_FROM_EMAIL\`: enable email notifications after a project enquiry has been stored in Supabase. The form still records the enquiry if email delivery is not configured.
- \`NEXT_PUBLIC_SITE_URL\`: canonical public website origin for metadata and sitemap. Defaults to the production Vercel domain.

The standalone Daddy's Kitchen app has its own Vercel environment variables configured for the same Supabase project. Copy \`.env.example\` to \`.env.local\` for local Pentimo development. Never commit real credentials.

## Database security
Pentimo content tables use Row Level Security. Anonymous visitors can read only active services, active FAQs, published portfolio projects and approved reviews. Only authenticated administrators listed in \`pd_admins\` can manage site content, private enquiries, reviews, and uploaded assets.

Café/restaurant owner access is tenant-scoped. Customer order submission is performed through a protected, rate-limited Edge Function rather than direct public table writes.
