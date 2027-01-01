import { afterEach, expect, test, vi } from "vitest";
import { listingMode } from "@/lib/listing-policy";
import { snapshots } from "@/lib/snapshot";
import { demoProperties } from "@/lib/demo";
import { priceLabel } from "@/lib/property";

afterEach(() => vi.unstubAllEnvs());

test("currency conversion needs an explicitly supplied positive finite rate", () => {
  const listing = { priceTHB: 3500000 };
  const baht = priceLabel(listing, "en");
  expect(priceLabel(listing, "en", "USD")).toBe(baht);
  for (const USD of [0, -1, NaN, Infinity])
    expect(priceLabel(listing, "en", "USD", { USD })).toBe(baht);
  expect(priceLabel(listing, "en", "USD", { USD: 0.03 })).toBe("$105,000");
});

test("a missing live catalog never returns preview fixtures", () => {
  vi.stubEnv("NEXT_PUBLIC_DATA_MODE", "live");
  vi.stubEnv("THAIMORA_SNAPSHOT_PATH", "");
  expect(() => snapshots()).toThrow();
});

test("preview ignores any supplied live snapshot", () => {
  vi.stubEnv("NEXT_PUBLIC_DATA_MODE", "preview");
  vi.stubEnv("THAIMORA_SNAPSHOT_PATH", "tests/fixtures/live-snapshot.json");
  expect(snapshots()).toEqual(demoProperties);
});

test("approval alone cannot promote a demo or a record of unknown provenance", () => {
  const id = "98765432-0000-4000-8000-000000000001";
  expect(listingMode(true, {id, approved: true})).toBe("blocked");
  expect(listingMode(true, {id, demo: false})).toBe("blocked");
  expect(listingMode(true, {id: demoProperties[0].id, demo: false, approved: true})).toBe("blocked");
  expect(listingMode(true, {id, demo: false, approved: true})).toBe("published");
});

test("a test-only catalog cannot be used for a live build", () => {
  vi.stubEnv("NEXT_PUBLIC_DATA_MODE", "live");
  vi.stubEnv("THAIMORA_SNAPSHOT_PATH", "tests/fixtures/mock-public-catalog.json");
  expect(() => snapshots()).toThrow("Mock catalog");
});
