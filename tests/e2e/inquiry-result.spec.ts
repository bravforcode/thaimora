import { test, expect } from "@playwright/test";
test("sample property has no contact form or external delivery", async ({page}) => {
  let calls = 0;
  page.on("request", request => { if (request.url().includes("/inquiries")) calls++; });
  await page.goto("/property/villa-mai-khao-1/");
  await expect(page.getByText("Inquiries are disabled for sample listings.")).toBeVisible();
  await expect(page.getByRole("button", { name: /inquire|send inquiry/i })).toHaveCount(0);
  expect(calls).toBe(0);
});
