import { defineConfig, devices } from "@playwright/test";
import path from "node:path";

// Serves the finished live guide export the way Cloudflare Pages does, _headers included.
export default defineConfig({
  testDir: ".",
  workers: 1,
  timeout: 60000,
  outputDir: "../../test-results/guide",
  use: { channel: process.env.PLAYWRIGHT_CHANNEL, baseURL: "http://127.0.0.1:3210", trace: "retain-on-failure" },
  webServer: {
    command: "node node_modules/wrangler/bin/wrangler.js pages dev out --ip 127.0.0.1 --port 3210 --inspector-port 3219",
    cwd: path.resolve("."),
    url: "http://127.0.0.1:3210",
    reuseExistingServer: false,
    timeout: 120000,
    env: { WRANGLER_SEND_METRICS: "false" },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "pixel7", use: { ...devices["Pixel 7"] } },
  ],
});
