import KitchenDashboard from "../KitchenDashboard";

export const metadata = {
  title: "Kitchen Portal",
  robots: { index: false, follow: false },
};

export default function KitchenPage() {
  return <KitchenDashboard />;
}
