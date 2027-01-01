import fs from "node:fs";
import { z } from "zod";
import { demoListings, demoProperties } from "./demo";
import { type HomeListing } from "./listings";
import { propertySchema, publicSnapshot } from "./property";
import { listingMode } from "./listing-policy";

const approvedProperty = propertySchema.extend({ demo: z.boolean(), approved: z.boolean() });

export function snapshots() {
  if (process.env.NEXT_PUBLIC_DATA_MODE !== "live") return demoProperties;
  const file = process.env.THAIMORA_SNAPSHOT_PATH;
  if (!file) throw new Error("Live catalog required");
  const raw = JSON.parse(fs.readFileSync(file, "utf8"));
  if (raw?.testOnly && (process.env.NODE_ENV !== "development" ||
      !/^http:\/\/127\.0\.0\.1:\d+\/mock-api$/.test(process.env.NEXT_PUBLIC_API_URL ?? "")))
    throw new Error("Mock catalog is restricted to local browser tests");
  if (raw?.mode !== "production" || !Array.isArray(raw.properties) || !raw.properties.length)
    throw new Error("Missing production catalog");
  return (raw.properties as unknown[]).map((row) => {
    const p = approvedProperty.parse(row);
    if (listingMode(true, p) !== "published" ||
        p.location.accuracy !== "approximate" || p.location.radiusMeters < 300 ||
        !p.images.length || p.images.some(image => !image.url.startsWith("https://")) ||
        (p.expiresAt && Date.parse(p.expiresAt) <= Date.now()))
      throw new Error("Unverified listing in live catalog");
    return publicSnapshot(p);
  });
}

export function homeListings(): HomeListing[] {
  if (process.env.NEXT_PUBLIC_DATA_MODE !== "live") return demoListings;
  return [];
}
