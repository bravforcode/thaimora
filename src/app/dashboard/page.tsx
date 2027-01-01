import { Broker } from "@/components/broker";
import { PhuketDashboard } from "@/components/phuket-dashboard";
import { homeListings } from "@/lib/snapshot";

export const metadata = {
  title: "Owner and agent dashboard",
  robots: { index: false, follow: false },
};

export default function Page() {
  if (process.env.NEXT_PUBLIC_DATA_MODE === "live") return <Broker dashboard />;
  return <PhuketDashboard listings={homeListings()} />;
}
