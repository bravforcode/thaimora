import { describe, expect, it } from "vitest";
import { listingSheet } from "../../scripts/listing-sheet";
import { exportCSV, parseCSV, parseImportRows } from "../../src/lib/import";
import { importRows, parseCsv } from "../../supabase/functions/_shared/domain";

const good = {
  id: "", slug: "villa-kata-1", title_en: "Kata villa", title_th: "วิลล่ากะตะ", description_en: "Near the beach", description_th: "ใกล้หาด",
  transaction: "rent", type: "villa", price_thb: "45000", area_m2: "120", land_area_m2: "", beds: "2", baths: "2", floor: "", built_year: "",
  ownership: "leasehold", furnishing: "furnished", status: "available", lat: "7.82", lng: "98.30", zone: "Kata", province: "Phuket",
  amenities: "", source_url: "https://owner.example.net/kata", license: "Owner permission", rights_evidence: "email-1",
  ownership_evidence_url: "https://owner.example.net/deed", image_url: "https://photos.example.net/a.jpg", image_source_url: "https://photos.example.net/a.jpg",
  image_license: "Owner permission", image_rights_evidence_url: "https://owner.example.net/photo", image_credit: "Owner",
};
const check = (...rows: object[]) => listingSheet(exportCSV(rows.map(row => ({ ...good, ...row }))));

describe("client listing sheet", () => {
  it("accepts a complete row and writes a file the staff import accepts", () => {
    const result = check({});
    expect(result.errors).toEqual([]);
    expect(result.count).toBe(1);
    const imported = parseImportRows(parseCSV(result.csv), { live: true });
    expect(imported.errors).toEqual([]);
    expect(importRows(parseCsv(result.csv)).errors).toEqual([]);
    expect(imported.items[0]).toMatchObject({ slug: "villa-kata-1", priceTHB: 45000, zone: "Kata" });
  });
  it.each([
    [{ title_th: "" }, /แถว 2.*title_th/],
    [{ price_thb: "call" }, /แถว 2.*price_thb/],
    [{ rights_evidence: "" }, /rights_evidence/],
    [{ image_url: "http://photos.example.net/a.jpg" }, /image_url/],
    [{ image_url: "https://img.fazwaz.com/a.jpg" }, /image_url/],
    [{ image_credit: "" }, /image_credit/],
    [{ zone: "Sairee" }, /zone/],
    [{ lat: "9.5" }, /lat/],
    [{ lat: "" }, /lat/],
    [{ province: "Krabi" }, /province/],
    [{ image_source_url: "https://www.fazwaz.com/x" }, /image_source_url/],
    [{ image_url: "https://th1-cdn.pgimgs.com/a.jpg" }, /image_url/],
    [{ ownership: "unknown" }, /แถว 2/],
    [{ area_m2: "0" }, /แถว 2/],
    [{ beds: "101" }, /แถว 2/],
    [{ built_year: "2568" }, /แถว 2/],
    [{ description_en: "x".repeat(2500) }, /แถว 2/],
  ])("names the row and column for %j", (change, message) => {
    expect(check(change).errors.join("\n")).toMatch(message);
  });
  it("counts blank rows, so the number matches the spreadsheet", () => {
    const [header, first, second] = exportCSV([good, { ...good, slug: "b", zone: "x" }]).trim().split(/\r?\n/);
    expect(listingSheet([header, first, ",,,", "", second].join("\n")).errors).toEqual([expect.stringMatching(/^แถว 5 b: zone/)]);
  });
  it("reports every bad row, repeated slugs and missing columns", () => {
    expect(check({ zone: "x" }, { slug: "b", lat: "1" }).errors).toHaveLength(2);
    expect(check({}, {}).errors.join("\n")).toMatch(/แถว 3.*slug/);
    expect(() => listingSheet("slug,zone\na,Kata")).toThrow(/title_en/);
  });
});
