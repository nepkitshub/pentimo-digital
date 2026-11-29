import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Daddy's Kitchen — Good food, made with care",
    template: "%s | Daddy's Kitchen",
  },
  description:
    "Discover the menu at Daddy's Kitchen. Freshly prepared favourites, generous portions and a welcoming table.",
  applicationName: "Daddy's Kitchen",
  openGraph: {
    type: "website",
    siteName: "Daddy's Kitchen",
    title: "Daddy's Kitchen — Good food, made with care",
    description:
      "Freshly prepared favourites, generous portions and a welcoming table.",
    images: [
      {
        url: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=85",
        width: 1200,
        height: 630,
        alt: "A table of freshly prepared food at Daddy's Kitchen",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Daddy's Kitchen — Good food, made with care",
    description:
      "Freshly prepared favourites, generous portions and a welcoming table.",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
