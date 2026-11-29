import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://daddys-kitchen.vercel.app"),
  title: {
    default: "Daddy's Kitchen — Good food, good company",
    template: "%s | Daddy's Kitchen",
  },
  description:
    "Comfort food favourites, freshly prepared plates and a little something for every appetite at Daddy's Kitchen.",
  applicationName: "Daddy's Kitchen",
  openGraph: {
    type: "website",
    siteName: "Daddy's Kitchen",
    title: "Daddy's Kitchen — Good food, good company",
    description: "Comfort food favourites, freshly prepared plates and good company.",
    url: "https://daddys-kitchen.vercel.app",
  },
  twitter: {
    card: "summary_large_image",
    title: "Daddy's Kitchen — Good food, good company",
    description: "Comfort food favourites, freshly prepared plates and good company.",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
