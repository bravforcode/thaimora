import type { Metadata } from "next";
import "./ink.css";
import "./guide-preview.css";

const live = process.env.NEXT_PUBLIC_DATA_MODE === "live";

export const metadata: Metadata = {
  title: "Phuket area guide · PhuketLens",
  description: "Explore Phuket beaches, historic streets and viewpoints with local maps and photography.",
  robots: { index: live, follow: live },
  ...(live ? { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL!) } : {}),
};
export default function GuideLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
