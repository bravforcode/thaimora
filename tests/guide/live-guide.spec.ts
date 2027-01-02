import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const site = "https://guide.example.net";
const copy = {
  en: { prefix: "", rentals: /Opens FazWaz, a separate website.*does not check/, privacy: "Privacy notice", terms: "Terms of use", search: "kata", found: "Kata Beach", first: "Banana Beach" },
  th: { prefix: "/th", rentals: /เปิดเว็บไซต์ FazWaz.*ไม่ได้ตรวจสอบ/, privacy: "ประกาศความเป็นส่วนตัว", terms: "ข้อกำหนดการใช้งาน", search: "กะตะ", found: "หาดกะตะ", first: "หาดบานาน่า" },
};

async function sound(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  // Footer links wrap on phones; neighbours must not run together.
  const gaps = await page.locator("footer a").evaluateAll(links => links.slice(1).map((link, i) => {
    const before = links[i].getBoundingClientRect(), now = link.getBoundingClientRect();
    return now.top >= before.bottom ? 99 : now.left - before.right;
  }));
  expect(Math.min(...gaps)).toBeGreaterThanOrEqual(8);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.filter(v => v.impact === "critical" || v.impact === "serious").map(v => v.id + " " + v.nodes[0].target)).toEqual([]);
}

for (const locale of ["en", "th"] as const) {
  const text = copy[locale];
  test(`visitor finds, saves and maps a place (${locale})`, async ({ page }, testInfo) => {
    const errors: string[] = [], requests: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    page.on("request", request => requests.push(request.method() + " " + request.url()));
    await page.goto(text.prefix + "/", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator(".results button")).toHaveCount(6);
    await expect(page.locator("form, input:not([type=search]), textarea")).toHaveCount(0);
    expect(await page.locator("body").innerText()).not.toMatch(/preview|demo|sample|ตัวอย่าง/i);
    await page.screenshot({ path: testInfo.outputPath("home.png"), fullPage: true });
    await sound(page);

    await page.getByRole("searchbox").fill(text.search);
    await expect(page.locator(".results button")).toHaveCount(1);
    await expect(page.locator("h2")).toHaveText(text.found);
    const rental = page.locator(".actions .primary");
    await expect(rental).toHaveAttribute("href", "https://www.fazwaz.com/property-for-rent/thailand/phuket/phuket-town/karon");
    await expect(rental).toHaveAttribute("target", "_blank");
    await expect(rental).toHaveAccessibleDescription(text.rentals);
    await expect(page.getByText(text.rentals)).toBeVisible();
    await expect(page.locator(".credits a")).toHaveCount(3);
    await expect(page.locator(".credits")).toContainText("Ken Eckert");

    await page.locator(".actions button").click();
    await page.reload({ waitUntil: "networkidle" });
    await page.locator(".saved").click();
    await expect(page.locator(".results button")).toHaveCount(1);
    await page.locator(".logo").click();
    await expect(page.locator(".results button")).toHaveCount(6);

    await page.locator(".summary button").click();
    await expect(page.locator(".media > img")).toBeVisible();
    await page.locator(".summary button").click();
    await expect(page.locator(".pin")).toHaveCount(6, { timeout: 30000 });
    await expect(page.locator(".map-error")).toHaveCount(0);
    await expect(page.locator(".maplibregl-ctrl-attrib")).toContainText("OpenStreetMap");
    await expect(page.locator(".maplibregl-ctrl-attrib")).toContainText("OpenFreeMap");
    await page.locator(".pin").first().click();
    await expect(page.locator("h2")).toHaveText(text.first);
    await page.screenshot({ path: testInfo.outputPath("map.png") });
    await sound(page);

    expect(requests.some(r => r.startsWith("GET https://tiles.openfreemap.org/"))).toBe(true);
    const outside = requests.filter(r => !/^(?:GET|HEAD) (http:\/\/127\.0\.0\.1:3210\/|https:\/\/tiles\.openfreemap\.org\/|blob:|data:)/.test(r));
    expect(outside).toEqual([]);
    expect(errors).toEqual([]);
  });

  test(`legal pages show the approved text (${locale})`, async ({ page }) => {
    await page.goto(text.prefix + "/");
    for (const kind of ["privacy", "terms"] as const) {
      await page.locator("footer").getByRole("link", { name: text[kind] }).click();
      await expect(page).toHaveURL(new RegExp(`${text.prefix}/${kind}/$`));
      await expect(page.locator("h1")).toHaveText(text[kind]);
      await expect(page.locator("main")).toContainText(locale === "en" ? "Approved fixture wording" : "ข้อความทดสอบที่อนุมัติ");
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${site}${text.prefix}/${kind}/`);
      await sound(page);
    }
    await page.locator(".logo").click();
    await expect(page.locator(".results button")).toHaveCount(6);
  });
}

test("search engines can index the guide and get one address per language", async ({ page, request }) => {
  for (const prefix of ["", "/th"]) for (const path of ["/", "/explore/", "/guide/"]) {
    await page.goto(prefix + path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`^${site}${prefix}/?$`));
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute("href", new RegExp(`^${site}/?$`));
    await expect(page.locator('link[hreflang="th"]')).toHaveAttribute("href", `${site}/th/`);
  }
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  expect(robots).not.toContain("Disallow");
  expect(robots).toContain(`Sitemap: ${site}/sitemap.xml`);
  const urls = [...(await (await request.get("/sitemap.xml")).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  expect(urls.sort()).toEqual(["/", "/privacy/", "/terms/", "/th/", "/th/privacy/", "/th/terms/"].map(p => site + p).sort());
});

test("listing, account and inquiry pages do not exist", async ({ page, request }) => {
  for (const prefix of ["", "/th"]) for (const path of ["/property/villa-kamala-1/", "/owner/", "/owner/dashboard/", "/broker/", "/broker/dashboard/", "/dashboard/", "/admin/"])
    expect((await request.get(prefix + path)).status(), prefix + path).toBe(404);
  expect((await request.get("/data/osm-phuket-pois.json")).status()).toBe(404);
  await page.goto("/property/villa-kamala-1/");
  await expect(page.locator("h1")).toContainText("Page not found");
  for (const path of ["/", "/th/", "/privacy/"]) {
    await page.goto(path);
    const links = await page.locator("a").evaluateAll(all => all.map(a => (a as HTMLAnchorElement).href));
    expect(links.filter(href => href.startsWith("http://127.0.0.1") && /property|owner|broker|admin|dashboard/.test(href))).toEqual([]);
  }
});

test("every page is served with the security headers", async ({ request }) => {
  for (const path of ["/", "/th/", "/privacy/", "/admin/"]) {
    const headers = (await request.get(path)).headers();
    expect(headers["content-security-policy"]).toContain("connect-src 'self' https://tiles.openfreemap.org;");
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["strict-transport-security"]).toContain("max-age=31536000");
    expect(headers["x-robots-tag"]).toBeUndefined();
  }
});

test("the language chosen on a legal page stays when returning to the guide", async ({ page }) => {
  await page.goto("/");
  await page.locator(".lang").click();
  await expect(page).toHaveURL(/\/th\//);
  await page.goto("/th/privacy/");
  await page.locator(".lang").click();
  await expect(page).toHaveURL(/\/privacy\/$/);
  await page.locator(".logo").click();
  await expect(page.locator(".results button")).toHaveCount(6);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  expect(new URL(page.url()).pathname).toBe("/");
});

test("the map survives failed tiles and says so when the style fails", async ({ page }) => {
  let failedTiles = 0;
  await page.route("https://tiles.openfreemap.org/**", route => {
    if (!/\/\d+\/\d+\/\d+\.\w+/.test(route.request().url())) return route.continue();
    failedTiles++;
    return route.abort();
  });
  await page.goto("/");
  await page.locator(".summary button").click();
  await expect(page.locator(".pin")).toHaveCount(6, { timeout: 30000 });
  // Pins appear with the style, before the first tile is requested.
  await expect.poll(() => failedTiles, { timeout: 15000 }).toBeGreaterThan(0);
  await expect(page.locator(".map-error")).toHaveCount(0);

  await page.unroute("https://tiles.openfreemap.org/**");
  await page.route("https://tiles.openfreemap.org/**", route => route.abort());
  await page.goto("/");
  await page.locator(".summary button").click();
  await expect(page.locator(".map-error")).toBeVisible({ timeout: 15000 });
});
