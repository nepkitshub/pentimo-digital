# Pentimo Digital Website

Responsive agency website for Pentimo Digital, built with Next.js App Router, React, and TypeScript.

## Project source

The complete application source and public assets are stored in `pentimo-source-deploy.tar.gz` at the repository root. Vercel's build step extracts this archive before installing dependencies and building the Next.js app.

## Pages

- `/` — Home
- `/services` — Services
- `/work` — Illustrative concept showcase (not client work)
- `/about` — About Pentimo
- `/contact` — Enquiry form

## Local development

Extract the source archive into the repository root, then run:

```bash
npm install
npm run dev
```

## Contact form

Email delivery uses Resend. Configure `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `CONTACT_FROM_EMAIL` in Vercel before enabling enquiry delivery. The form reports that email delivery is not configured when those values are absent.

## Deployment

Vercel project: `pentimo-digital-website` (Git-connected).

The Vercel build command extracts `pentimo-source-deploy.tar.gz`, installs dependencies, then runs `next build`.

## Before public launch

Add confirmed company contact details and social links in `lib/site.ts`; configure Resend; replace concept showcase material with approved work. No client testimonials, metrics, or client relationships are fabricated.
