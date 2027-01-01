import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { guideOutput } from "../../scripts/lib/guide-output";

const site = "https://guide.phuket-site.com";
const pages = ["", "explore/", "guide/", "privacy/", "terms/"].flatMap(page => [page, "th/" + page]).map(page => page + "index.html");
let root = "";
afterEach(() => rm(root, { recursive: true, force: true }));

async function result(change: Record<string, string> = {}) {
  root = await mkdtemp(join(tmpdir(), "guide-output-"));
  const files: Record<string, string> = {
    ...Object.fromEntries(pages.map(page => [page, "<html><body>Phuket</body></html>"])),
    "404.html": '<meta name="robots" content="noindex"/>', "robots.txt": "User-Agent: *\nAllow: /\n",
    "sitemap.xml": `<loc>${site}/</loc>`, _headers: "/*\n  Content-Security-Policy: default-src 'self'\n", ...change,
  };
  for (const [name, text] of Object.entries(files)) {
    await mkdir(dirname(join(root, name)), { recursive: true });
    await writeFile(join(root, name), text);
  }
  return guideOutput(root, Object.keys(files).map(name => join(root, name)), [], site);
}

describe("finished guide export", () => {
  it("passes a complete guide", async () => {
    expect(await result()).toMatchObject({ errors: [], fixtureCount: 0 });
  });
  it("allows the noindex rules for Cloudflare's own preview addresses", async () => {
    const headers = "/*\n  Content-Security-Policy: x\nhttps://:project.pages.dev/*\n  X-Robots-Tag: noindex, nofollow\nhttps://:version.:project.pages.dev/*\n  X-Robots-Tag: noindex, nofollow\n";
    expect((await result({ _headers: headers })).errors).toEqual([]);
  });
  it.each([
    ["th/index.html", '<meta name="robots" content="noindex, nofollow"/>'],
    ["robots.txt", "User-Agent: *\nDisallow: /\n"],
    ["_headers", "/*\n  Content-Security-Policy: x\n  X-Robots-Tag: noindex\n"],
    ["sitemap.xml", "<loc>https://other.example/</loc>"],
  ])("blocks an export search engines cannot use: %s", async (name, text) => {
    expect((await result({ [name]: text })).errors).toEqual(["not_searchable:" + name]);
  });
  it("counts Thai sample wording", async () => {
    expect((await result({ "th/index.html": "<p>ตัวอย่างประกาศ (ข้อมูลจำลอง)</p>" })).fixtureCount).toBe(1);
  });
});
