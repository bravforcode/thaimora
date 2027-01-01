import { saveJson } from "./lib/db";
import { publicCatalog } from "./lib/public-catalog";

async function main() {
  const mode = process.env.EXPORT_MODE ?? "preview";
  const catalog = await publicCatalog(mode);
  const snapshot = { generatedAt: new Date().toISOString(), mode, ...catalog };
  await saveJson(process.argv[2] ?? "scripts/output/public-content.json", snapshot);
  console.log(JSON.stringify({ exported: catalog.properties.length, pois: catalog.pois.length, events: catalog.events.length }));
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
