import { Explorer } from "@/components/explorer";
import { Suspense } from "react";
import { snapshots } from "@/lib/snapshot";
export const metadata = {
  alternates: process.env.NEXT_PUBLIC_DATA_MODE !== "live" ? undefined : { canonical: "/explore/", languages: { en: "/explore/", th: "/th/explore/" } },
};
export default function Home() {
  return (
    <Suspense
      fallback={
        <main id="main" className="map-loading">
          Loading property search…
        </main>
      }
    >
      <Explorer initialProperties={process.env.NEXT_PUBLIC_DATA_MODE === "live" ? [] : snapshots()} />
    </Suspense>
  );
}
