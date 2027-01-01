import { PhuketHome } from "@/components/phuket-home";
import { homeListings } from "@/lib/snapshot";

export const metadata = {
  alternates: process.env.NEXT_PUBLIC_DATA_MODE !== "live" ? undefined : { canonical: "/", languages: { en: "/", th: "/th/" } },
};

export default function Home() {
  return <PhuketHome listings={homeListings()} />;
}
