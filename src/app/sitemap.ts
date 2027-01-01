import type { MetadataRoute } from "next";
import { snapshots } from "@/lib/snapshot";
import { launchScope } from "@/lib/launch-scope";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  if (process.env.NEXT_PUBLIC_DATA_MODE !== "live") return [];
  const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (!base) throw new Error("Production requires a canonical site URL.");
  // In guide scope /guide/ is the home page under a second address, so only home is listed.
  const pages = launchScope(process.env) === "guide"
    ? []
    : ["guide/", ...snapshots().map((p) => `property/${p.slug}/`)];
  return ["", "privacy/", "terms/", ...pages].flatMap((path) => [
    {
      url: `${base}/${path}`,
      alternates: {
        languages: { en: `${base}/${path}`, th: `${base}/th/${path}` },
      },
    },
    {
      url: `${base}/th/${path}`,
      alternates: {
        languages: { en: `${base}/${path}`, th: `${base}/th/${path}` },
      },
    },
  ]);
}
