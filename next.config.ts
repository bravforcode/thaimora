import type { NextConfig } from "next";
import { mkdirSync, readdirSync, copyFileSync } from "node:fs";
import path from "node:path";
import { launchScope } from "./src/lib/launch-scope";
// MapLibre 6 ships a module worker with sibling imports. Preserve its module
// graph under our origin instead of relying on a bundler's import.meta rewriting.
const mapDistribution = path.join(
  process.cwd(),
  "node_modules/maplibre-gl/dist",
);
const workerAssets = path.join(process.cwd(), "public/maplibre");
mkdirSync(workerAssets, { recursive: true });
for (const file of readdirSync(mapDistribution).filter((file) =>
  file.endsWith(".mjs"),
))
  copyFileSync(path.join(mapDistribution, file), path.join(workerAssets, file));
copyFileSync(
  path.join(process.cwd(), "node_modules/maplibre-gl/LICENSE.txt"),
  path.join(workerAssets, "LICENSE.txt"),
);
const mode = process.env.NEXT_PUBLIC_DATA_MODE;
const liveGuide = mode === "live" && launchScope(process.env) === "guide";
const config: NextConfig = {
  // Export only the area guide in public previews. Keep local fixtures and live routes separate.
  ...(mode === "preview" ? { pageExtensions: ["preview.tsx"] } : {}),
  // The live guide is the same area guide plus legal pages. "ts" adds only robots.ts and sitemap.ts.
  ...(liveGuide ? { pageExtensions: ["preview.tsx", "guide.tsx", "ts"] } : {}),
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: { cpus: 2 },
  reactStrictMode: true,
  devIndicators: false,
  turbopack: { root: process.cwd() },
};
export default config;
