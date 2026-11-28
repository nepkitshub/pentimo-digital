# Pentimo Digital

Responsive multi-page website for Pentimo Digital, a creative technology and digital services company.

## Stack

- Next.js App Router
- React and TypeScript
- Custom responsive CSS
- Lucide icons
- Resend for contact-form email delivery

## Pages

- `/` — Homepage
- `/services` — Web development, graphic design, video editing, and digital solutions
- `/work` — Concept showcase, explicitly not represented as client work
- `/about` — Company positioning and approach
- `/contact` — Project enquiry form

## Local development

Use Node.js 20.9 or later.

```bash
npm install
npm run dev
```

## Contact form setup

Add these environment variables in Vercel to activate delivery:

- `RESEND_API_KEY`
- `CONTACT_TO_EMAIL`
- `CONTACT_FROM_EMAIL`

The sending domain must be verified with Resend. Without these values, the form explicitly reports that delivery is not configured.

## Before public launch

Update the official company email, phone, location, and social links after they are confirmed. Replace the illustrative portfolio concepts with real approved projects. No client relationships, testimonials, metrics, or registrations are fabricated.
