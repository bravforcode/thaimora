import { expect, test, vi } from "vitest";
import { publicCatalog, catalogMismatches } from "../../scripts/lib/public-catalog";
import { publicPages } from "../../scripts/lib/public-pages";

vi.mock("../../scripts/lib/public-pages", () => ({publicPages: vi.fn()}));

test("the reviewed export must match the current public projection, including nested data", async () => {
  const licensed = {
    id:"content", demo:false, source:"Fixture", license:"Synthetic",
    rights_status:"approved", source_url:"https://example.invalid/source",
    name:{en:"Example",th:"ตัวอย่าง"},
  };
  vi.mocked(publicPages).mockImplementation(async query => {
    if(query.startsWith("public_properties?")) return [{
      id:"fixture", demo:false, price_thb:42000, images:[{url:"https://example.invalid/image"}],
      public_location:{lat:7.917,lng:98.301,accuracy:"exact"}, private_notes:"excluded",
    }];
    if(query.startsWith("zones?")) return [{id:"a"},{id:"b"}];
    return [licensed];
  });
  const current = await publicCatalog("production");
  const reviewed = JSON.parse(JSON.stringify(current));
  expect(reviewed.properties[0].location.accuracy).toBe("approximate");
  expect(reviewed.properties[0]).not.toHaveProperty("private_notes");
  reviewed.zones.reverse();
  expect(catalogMismatches(reviewed,current)).toEqual([]);
  reviewed.properties[0].images[0].url="https://example.invalid/withdrawn";
  reviewed.pois[0].name.th="แก้ไข";
  reviewed.events[0].license="Expired";
  reviewed.zones[1]=reviewed.zones[0];
  expect(catalogMismatches(reviewed,current)).toEqual(["properties","pois","events","zones"]);
  expect(catalogMismatches({...reviewed,events:undefined},current)).toContain("events");
});

test("a production export rejects unverified rows", async () => {
  vi.mocked(publicPages).mockResolvedValueOnce([{id:"unknown"}]);
  await expect(publicCatalog("production")).rejects.toThrow("fixture inventory");
});
