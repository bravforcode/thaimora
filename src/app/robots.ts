import type { MetadataRoute } from "next";
import { launchScope } from "@/lib/launch-scope";
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  return process.env.NEXT_PUBLIC_DATA_MODE === "live"
    ? {
        rules: [
          { userAgent: "*", allow: "/", disallow: launchScope(process.env) === "guide" ? [] : ["/admin/", "/th/admin/", "/broker/dashboard/", "/th/broker/dashboard/"] },
        ],
        sitemap: `${process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "")}/sitemap.xml`,
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}
