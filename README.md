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
- Contact details, social links, footer information, SEO metadata and logo images
- Services, detail-page content, service images, visibility and prices
- Portfolio projects and publication status
- FAQs
- Customer enquiries and enquiry status
- Customer reviews and publication approval
- Uploaded images in the Supabase Storage media library

## Stack
Next.js App Router, React, TypeScript, Supabase PostgreSQL/Auth/Storage, and Vercel.

## Required environment
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- Optional `OPENAI_API_KEY` for generative chatbot responses. Without this key the assistant uses a multi-turn service guide and retains the visible conversation history.

## Security
All Pentimo content tables use Row Level Security. Public visitors can submit enquiries and reviews but cannot read private submissions or manage website content. Admin functions require an authenticated email present in `pd_admins`.
