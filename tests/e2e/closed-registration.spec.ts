import { test, expect } from "@playwright/test";

for (const role of ["owner", "broker"]) {
  test(`${role} registration is closed without billing`, async ({ page }) => {
    await page.goto("/" + role + "/");
    await expect(page.getByRole("heading", {name: "Membership is closed"})).toBeVisible();
    await expect(page.locator("main input, main form")).toHaveCount(0);
    await expect(page.getByRole("link", {name: "Existing account"})).toHaveAttribute("href", "/" + role + "/dashboard/");
  });
}

test("demo dashboard and admin do not request identity, email or uploads", async ({page}) => {
  for (const path of ["/admin/", "/owner/dashboard/", "/broker/dashboard/", "/dashboard/"]) {
    await page.goto(path);
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator('main input:is([type=file],[type=email],[type=password],[type=tel],[autocomplete=name])')).toHaveCount(0);
  }
});
