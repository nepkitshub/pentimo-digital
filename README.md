# Pentimo Digital

Public website and content management portal for Pentimo Digital.

## Website
- Home: service overview, selected projects, reviews, FAQs
- Services: individually addressable service detail pages and pricing information
- Our work: published portfolio entries
- About: company information
- Contact: project enquiries
- Help: conversational service assistant available through the floating help button

## Admin portal
Open `/admin` and sign in with an authorized administrator account.

The portal manages:
- Homepage and About content
- Contact details, social links, footer information, SEO metadata and the complete brand logo
- Services, detail-page content, service images, visibility, starting prices and optional maximum prices
- Portfolio projects, publication status, and validated external project links
- FAQs
- Customer enquiries, contact phone numbers and enquiry status
- Customer reviews, public review display, and publication approval
- Uploaded images in the Supabase Storage media library

## Café, restaurant & hotel projects

- Public concept page: `/work/cafe-hotel-ordering` (interactive sample experience; guest orders are not sent to a real business).
- Pentimo administrators manage business workspaces, assigned layouts, feature switches, and pause/reactivate controls from `/admin` → Café & Hotel.
- Business owners use the separate `/cafe-admin` sign-in and can manage only the tenants assigned to their account.
- Café data is stored in tenant-scoped Supabase tables with Row Level Security. Order changes are configured for Supabase Realtime.
- Before operating as a live ordering product, the guest order-submission API, downloadable QR generation, payment integration, kitchen-ticket routing, and owner invitation flow still need to be completed.

## Stack
Next.js App Router, React, TypeScript, Supabase PostgreSQL/Auth/Storage, and Vercel.

## Environment

Required:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Optional:
- `OPENAI_API_KEY`: enables generative multi-turn responses in the floating assistant. Without it, the assistant uses the built-in service guide.
- `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `CONTACT_FROM_EMAIL`: enable email notifications after a project enquiry has been stored in Supabase. The form still records the enquiry if email delivery is not configured.
- `NEXT_PUBLIC_SITE_URL`: canonical public website origin for metadata and sitemap. Defaults to the production Vercel domain.

Copy `.env.example` to `.env.local` for local development. Never commit real credentials.

## Database security
Pentimo content tables use Row Level Security. Anonymous visitors can read only active services, active FAQs, published portfolio projects and approved reviews. Only authenticated administrators listed in `pd_admins` can manage site content, private enquiries, reviews, and uploaded assets.

The SQL policy hardening is documented in `supabase/migrations/20261128_harden_pentimo_rls.sql`.
