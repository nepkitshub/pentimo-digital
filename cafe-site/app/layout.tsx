import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Nook Café — Coffee, comfort & good company",
    template: "%s | Nook Café",
  },
  description:
    "A neighbourhood café for thoughtfully made coffee, fresh food and slower moments.",
  applicationName: "Nook Café",
  openGraph: {
    type: "website",
    siteName: "Nook Café",
    title: "Nook Café — Coffee, comfort & good company",
    description:
      "Thoughtfully made coffee, fresh food and a welcoming place to pause.",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
