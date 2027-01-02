import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { kmBetween, nearestPhoto, placePhotos } from "@/lib/place-photos";

describe("place photos", () => {
  it("picks the photo nearest to the pin and says when it shows somewhere else", () => {
    const patong = nearestPhoto([98.296, 7.894], "Patong");
    expect(patong.photo.en).toMatch(/Patong/);
    expect(patong.same).toBe(true);
    expect(nearestPhoto([98.296, 7.894], "Seaview villa").same).toBe(false);
    expect(nearestPhoto([98.296, 7.894]).same).toBe(false);
  });
  it("measures distance on the island", () => {
    expect(kmBetween([98.3, 7.9], [98.3, 7.91])).toBeCloseTo(1.1, 1);
  });
  it("credits every photo and ships its file", () => {
    for (const p of placePhotos) {
      expect(existsSync("public" + p.file), p.file).toBe(true);
      expect(p.artist && p.license && p.en && p.th).toBeTruthy();
      expect(p.page).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
    }
  });
});
