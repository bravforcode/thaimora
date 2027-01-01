import { readdir, readFile, rm, writeFile, copyFile } from "node:fs/promises";
import path from "node:path";
import { launchScope } from "../src/lib/launch-scope.ts";
// Static exports share a root layout; emit the correct language before hosting.
const root = path.resolve("out");
let count = 0;
let rscFixed = 0;
async function visit(dir) {
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, item.name);
    if (item.isDirectory()) {
      if (item.name.startsWith("__next.")) {
        // Thai pages nest deeper (__next.th/privacy/__PAGE__.txt); the browser asks for one dotted name.
        for (const sub of await readdir(file, { recursive: true, withFileTypes: true })) {
          if (sub.isFile()) {
            const src = path.join(sub.parentPath, sub.name);
            const dest = path.join(dir, `${item.name}.${path.relative(file, src).split(path.sep).join(".")}`);
            await copyFile(src, dest);
            rscFixed++;
          }
        }
      }
      await visit(file);
    } else if (item.name.endsWith(".html")) {
      const locale =
        path.relative(root, file).split(path.sep)[0] === "th" ? "th" : "en";
      const original = await readFile(file, "utf8");
      const html = original.replace(
        /(<html\b[^>]*\blang=")[^"]*(")/,
        `$1${locale}$2`,
      );
      if (html === original && !original.includes(`lang="${locale}"`))
        throw new Error(`Missing document language: ${file}`);
      if (html !== original) await writeFile(file, html, "utf8");
      count++;
    }
  }
}
await visit(root);
if (process.env.NEXT_PUBLIC_DATA_MODE !== "live")
  await writeFile(path.join(root, "_headers"), "/*\n  X-Robots-Tag: noindex, nofollow\n");
else {
  const guide = launchScope(process.env) === "guide";
  // vercel.json holds the reviewed headers; Cloudflare Pages reads the same values from _headers.
  const { headers } = JSON.parse(await readFile(path.resolve(import.meta.dirname, "../vercel.json"), "utf8"));
  const lines = headers.find(rule => rule.source === "/(.*)" && !rule.has).headers.map(({ key, value }) => {
    if (!guide || key !== "Content-Security-Policy") return `  ${key}: ${value}`;
    // ponytail: one map origin, which fits OpenFreeMap. Add origins here if a style loads tiles from another host.
    const map = new URL(process.env.NEXT_PUBLIC_MAP_STYLE_URL).origin;
    return `  ${key}: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: ${map}; font-src 'self' data:; connect-src 'self' ${map}; worker-src 'self' blob:; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'`;
  });
  // Pages also serves every release on pages.dev. Keep those copies out of search unless one is the real site.
  const hosts = ["https://:version.:project.pages.dev/*"];
  if (!new URL(process.env.NEXT_PUBLIC_SITE_URL).hostname.endsWith(".pages.dev")) hosts.unshift("https://:project.pages.dev/*");
  await writeFile(path.join(root, "_headers"), [
    "/*", ...lines, ...hosts.flatMap(host => [host, "  X-Robots-Tag: noindex, nofollow"]), "",
  ].join("\n"));
  // Listing data and listing photos have no page, and so no credit, in the guide.
  if (guide) for (const unused of ["data", "images/phuket-building.jpg", "images/phuket-coast.jpg"])
    await rm(path.join(root, unused), { recursive: true, force: true });
}
console.log(`Checked document language in ${count} exported HTML files. (Flattened ${rscFixed} RSC assets)`);
