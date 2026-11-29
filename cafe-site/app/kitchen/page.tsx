import type { Metadata } from "next";
import KitchenDashboard from "./KitchenDashboard";

export const metadata: Metadata = {
  title: "Kitchen dashboard",
  description: "Private order and menu workspace for Daddy's Kitchen.",
  robots: { index: false, follow: false },
};

export default function KitchenPage() {
  return <KitchenDashboard />;
}
