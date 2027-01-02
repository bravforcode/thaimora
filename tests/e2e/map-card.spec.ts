import { expect, test, type Page } from "@playwright/test";

/** The card sits above its pin, whole, inside the map. */
async function cardAbove(page: Page, map: string, pin: string) {
  const card = page.locator(".map-card-anchor[role=dialog]");
  await expect(card).toHaveCount(1);
  await expect.poll(() => card.locator("img").first().evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect.poll(async () => {
    const [c, m, p] = [await card.boundingBox(), await page.locator(map).boundingBox(), await page.locator(pin).boundingBox()];
    if (!c || !m || !p) return "missing";
    if (c.x < m.x || c.y < m.y || c.x + c.width > m.x + m.width || c.y + c.height > m.y + m.height) return "outside";
    if (c.y + c.height > p.y + 2) return "covers the pin";
    return p.x + p.width / 2 > c.x && p.x + p.width / 2 < c.x + c.width ? "above" : "beside";
  }, { timeout: 8000 }).toBe("above");
  return card;
}

test.describe("area guide", () => {
  test.skip(!process.env.PREVIEW_URL, "Requires public guide export");
  for (const width of [390, 1440]) test(`a place opens as a photo card above its pin at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 });
    await page.goto("/?place=kata&map=1");
    await expect(page.locator(".pin")).toHaveCount(6, { timeout: 18000 });
    for (const name of ["Patong Beach", "Banana Beach", "Phromthep Cape", "Phuket Old Town"]) {
      await page.locator(".results button", { hasText: name }).click();
      const card = await cardAbove(page, ".map", ".pin[aria-pressed=true]");
      await expect(card).toContainText(name);
      await expect(card.getByRole("link", { name: /CC BY/ })).toBeVisible();
    }
    await page.keyboard.press("Escape");
    await expect(page.locator(".map-card-anchor[role=dialog]")).toHaveCount(0);
    await page.locator(".pin[aria-pressed=true]").focus();
    await page.keyboard.press("Enter");
    const card = await cardAbove(page, ".map", ".pin[aria-pressed=true]");
    await expect(card).toBeFocused();
    await card.getByRole("button", { name: "Close" }).click();
    await expect(card).toHaveCount(0);
    await expect(page.locator(".pin[aria-pressed=true]")).toBeFocused();
  });
});

test.describe("zone map", () => {
  test.skip(!!process.env.PREVIEW_URL, "Requires the full app");
  test("a zone and a sample listing open as photo cards", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Reject optional", exact: true }).click();
    await page.locator(".zone-row", { hasText: "Patong" }).click();
    let card = await cardAbove(page, ".zone-map", ".zone-count.is-active");
    await expect(card).toContainText("Patong");
    await page.keyboard.press("Escape");
    await expect(card).toHaveCount(0);
    await page.locator(".listing-row").first().click();
    card = await cardAbove(page, ".zone-map", ".zone-pin.is-selected");
    await expect(card).toContainText("Nearby:");
  });
});
