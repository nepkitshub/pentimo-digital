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
- `/services` — Web development, graphic design, video editing, online marketing through a sister-company partnership, and digital solutions
- `/work` — Illustrative showcase, explicitly not represented as client work
- `/about` — Company positioning, approach, and partner-enabled marketing support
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

## Photography

Website photography is served from Unsplash's image CDN and is used under the [Unsplash License](https://unsplash.com/license), which permits commercial and non-commercial use. Photographer credits:

- Web/design workspace: [Erick Chévez](https://unsplash.com/@vuodesign)
- Graphic design colour planning: [Andy Brown](https://unsplash.com/@basallt)
- Video editing workspace: [TourBox](https://unsplash.com/@tourbox)
- Social media and marketing: [Swello](https://unsplash.com/@getswello)
- Software development workstation: [Bayu Syaits](https://unsplash.com/)

## Before public launch

Update the official company email, phone, location, sister-company name, and social links once confirmed. Replace illustrative portfolio references with approved client work. No client relationships, testimonials, metrics, or registrations are fabricated.
