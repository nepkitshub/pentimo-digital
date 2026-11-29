# Standalone Café Website

This is a separate Next.js application intended to run as its own Vercel project. It is not a Pentimo portfolio page and contains no demo switcher or sample dashboard.

## Run locally

\`\`\`bash
npm install
npm run dev
\`\`\`

Open http://localhost:3000.

## Build and type-check

\`\`\`bash
npm run typecheck
npm run build
\`\`\`

## Content to replace before a café's public launch

The first layout uses editable starter branding and menu content in \`app/CafeHome.tsx\`. Replace these with the café's approved:
- Business name and logo
- Address and map link
- Opening days and hours
- Contact phone and social links
- Menu items, descriptions, photos and actual prices

The site currently provides a customer-facing café website layout and menu browsing. It does not collect or transmit real orders or payments.
