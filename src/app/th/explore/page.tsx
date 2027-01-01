import { Explorer } from "@/components/explorer";
import { Suspense } from "react";
import { snapshots } from "@/lib/snapshot";
export const metadata = {
  title: "ค้นหาที่ที่ใช่ในประเทศไทย",
  description: "ค้นหาบ้านและอสังหาริมทรัพย์ในภูเก็ตจากแผนที่",
  alternates: process.env.NEXT_PUBLIC_DATA_MODE !== "live" ? undefined : { canonical: "/th/explore/", languages: { en: "/explore/", th: "/th/explore/" } },
};
export default function Page() {
  return (
    <Suspense
      fallback={
        <main id="main" className="map-loading" lang="th">
          กำลังโหลดแผนที่…
        </main>
      }
    >
      <Explorer initialProperties={process.env.NEXT_PUBLIC_DATA_MODE === "live" ? [] : snapshots()} />
    </Suspense>
  );
}
