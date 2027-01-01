import { isDeepStrictEqual } from "node:util";
import { licensedContent } from "../../supabase/functions/_shared/admin-input";
import { publicContent, snapshotProperty } from "../../supabase/functions/_shared/domain";
import { publicPages } from "./public-pages";

export async function publicCatalog(mode: string) {
  const items = await publicPages("public_properties?select=*");
  if (mode === "production" && items.some(row => row.demo !== false))
    throw new Error("Production export rejects fixture inventory");
  const pois = await publicPages("pois?published=eq.true&rights_status=eq.approved&demo=eq.false&select=id,name,description,category,location,zone_id,image,source,source_url,license,rights_status,fetched_at,source_updated_at,website,demo");
  const events = await publicPages("events?published=eq.true&rights_status=eq.approved&demo=eq.false&ends_at=gt." + encodeURIComponent(new Date().toISOString()) + "&select=id,name,description,starts_at,ends_at,location,zone_id,image,source,source_url,license,rights_status,fetched_at,source_updated_at,demo");
  if ([...pois, ...events].some(row => !licensedContent(row)))
    throw new Error("Public content requires source, license, approved rights and non-fixture records");
  const zones = await publicPages("zones?select=id,slug,name,description,location,geometry,image");
  return {
    properties: items.map(row => ({ ...snapshotProperty(row), demo: row.demo, approved: row.demo === false })),
    pois: pois.map(publicContent),
    events: events.map(publicContent),
    zones,
  };
}

type Catalog = Awaited<ReturnType<typeof publicCatalog>>;

export function catalogMismatches(reviewed: Partial<Catalog>, current: Catalog) {
  const projected: Catalog = JSON.parse(JSON.stringify(current));
  return (["properties", "pois", "events", "zones"] as const).filter(key => {
    const rows = reviewed[key], expected = projected[key];
    if (!Array.isArray(rows) || rows.length !== expected.length) return true;
    const byId = new Map(expected.map(row => [row.id, row]));
    if (byId.size !== expected.length) return true;
    for (const row of rows) {
      if (!row?.id || !isDeepStrictEqual(byId.get(row.id), row)) return true;
      byId.delete(row.id);
    }
    return byId.size !== 0;
  });
}
