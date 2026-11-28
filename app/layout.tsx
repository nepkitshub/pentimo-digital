import type { Metadata } from "next";
import "@/app/globals.css";
import { SiteShell } from "@/components/SiteShell";

export const metadata: Metadata = {
  title: { default: "Pentimo Digital — Ideas into impact", template: "%s | Pentimo Digital" },
  description: "Pentimo Digital brings web development, graphic design, video editing, and practical technology together to move businesses forward.",
  applicationName: "Pentimo Digital"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SiteShell>{children}</SiteShell></body></html>;
}
