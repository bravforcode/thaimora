import { test, expect } from "@playwright/test";

for (const width of [320, 375, 768, 1024]) {
  test(`navigation fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/th/"]) {
      await page.goto(path);
      await expect(page.locator(".preferences summary")).toBeInViewport({ ratio: 1 });
      await page.locator(".preferences summary").click();
      await expect(page.locator(".preferences-panel")).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  });
}
