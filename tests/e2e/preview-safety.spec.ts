import { test, expect } from "@playwright/test";

for (const prefix of ["", "/th"]) {
  test(`admin labels rental samples without promising availability ${prefix}`, async ({ page }) => {
    await page.goto(prefix + "/admin/", { waitUntil: "domcontentloaded" });
    await expect(page.locator(".admin-stats")).toContainText(prefix ? "ตัวอย่างให้เช่า" : "Rental samples");
    const statuses = page.locator("tbody .status-pill");
    await expect(statuses.first()).toBeVisible();
    for (const status of await statuses.all())
      await expect(status).toHaveText(prefix ? "ประกาศตัวอย่าง" : "Sample listing");
    await expect(page.getByText(/^(available|พร้อมใช้งาน)$/i)).toHaveCount(0);
  });

  test(`sample deep link stays browse-only ${prefix}`, async ({ page }) => {
    const requests: string[] = [];
    page.on("request", request => {
      if (/\/v1\/(properties|inquiries|analytics)/.test(request.url())) requests.push(request.method());
    });
    await page.goto(prefix + "/property/condo-bang-tao-2/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.locator(".availability")).toHaveText(prefix ? "ประกาศตัวอย่าง" : "Sample listing");
    await expect(page.locator("main input, main form")).toHaveCount(0);
    await expect(page.getByText("Available", { exact: true })).toHaveCount(0);
    expect(requests).toEqual([]);
  });
}
