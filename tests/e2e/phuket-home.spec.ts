import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const reject = page.getByRole("button", { name: "Reject optional", exact: true });
  await expect(reject).toBeVisible({ timeout: 15000 });
  await reject.click();
  await expect(reject).toBeHidden();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("thaimora-consent"))).toBe("rejected");
});

test("choosing a zone lists its homes, and a listing shows owner or agent details", async ({
  page,
}) => {
  await expect(
    page.getByRole("heading", { name: "Find your place in Phuket" }),
  ).toBeVisible();
  await page.locator(".zone-row", { hasText: "Patong" }).click();
  await expect(page.locator(".zone-head h2")).toHaveText("Patong");
  await page.locator(".listing-row").first().click();
  await expect(page.locator(".listing-detail")).toBeVisible();
  await expect(page.locator(".channel-box")).toBeVisible();
  await page.getByRole("button", { name: "Back to list", exact: true }).click();
  await expect(page.locator(".listing-row").first()).toBeVisible();
});

test("Thai home lists the same zones", async ({ page }) => {
  await page.goto("/th/");
  await expect(
    page.getByRole("heading", { name: "หาที่ใช่ในภูเก็ต" }),
  ).toBeVisible();
  await expect(page.locator(".zone-row")).toHaveCount(8);
});

test("home has no horizontal scroll at phone width", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await expect(page.locator(".home-grid")).toBeVisible();
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(375);
});

test("owner sign-in saves a demo draft that is not published", async ({
  page,
}) => {
  await page.goto("/dashboard/");
  await page.getByRole("radio", { name: /Property owner/ }).click();
  await page.getByRole("button", { name: "Continue to dashboard", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Owner dashboard", exact: true }),
  ).toBeVisible();
  await page.getByLabel("Listing title").fill("Synthetic sea-view condo");
  await page.getByLabel("Price (THB)").fill("5000000");
  await page.getByRole("button", { name: "Save as draft", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Not published");
});

test("agent publishes a listing that shows on the home zone map", async ({
  page,
}) => {
  await page.goto("/dashboard/");
  await page.getByRole("radio", { name: /^Agent/ }).click();
  await page.getByRole("button", { name: "Continue to dashboard", exact: true }).click();
  await page.getByRole("button", { name: "Start membership (demo)", exact: true }).click();
  await page.getByLabel("Listing title").fill("E2E sea-view villa");
  await page.getByRole("combobox", { name: "Area", exact: true }).selectOption("Patong");
  await page.getByLabel("Price (THB)").fill("9000000");
  await page.getByRole("button", { name: "Publish to map", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("now shows on the Phuket map");

  await page.goto("/");
  await page.locator(".zone-row", { hasText: "Patong" }).click();
  const row = page.locator(".listing-row", { hasText: "E2E sea-view villa" });
  await expect(row).toBeVisible();
  await expect(row.locator(".tag.agent")).toBeVisible();
});

test("demo does not request identity documents or contact details", async ({ page }) => {
  await page.goto("/dashboard/");
  await expect(page.locator("input[autocomplete=name]")).toHaveCount(0);
  await page.getByRole("radio", { name: /Property owner/ }).click();
  await page.getByRole("button", { name: "Continue to dashboard", exact: true }).click();
  await expect(page.locator("input[type=file]")).toHaveCount(0);
});

test("Bang Tao survives Back, reload and selection changes", async ({page}) => {
  await page.locator(".zone-row", { hasText: "Bang Tao" }).click();
  await page.getByRole("button", { name: "For sale", exact: true }).click();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByRole("button", { name: "For rent", exact: true }).click();
  const row = page.locator(".listing-row", {hasText: "Coastal view residence"});
  await row.click();
  await page.route("**/property/**/__next*.txt*", route => route.abort());
  await page.getByRole("link", { name: "Full property page" }).click();
  await page.waitForURL("**/property/condo-bang-tao-2/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1, name: "Coastal view residence · Bang Tao" })).toBeVisible();
  await page.goBack({ waitUntil: "domcontentloaded" });
  await expect(page.getByText("Back to list")).toBeVisible();
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByText("Back to list").click();
  await expect(row).toBeFocused();
  await expect(page).toHaveURL(/zone=bang-tao&transaction=rent$/);
});
