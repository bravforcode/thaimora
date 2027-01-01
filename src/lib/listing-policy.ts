export function listingMode(live: boolean, row: { id?: unknown; demo?: unknown; approved?: unknown }) {
  if (!live) return "preview";
  if (row.demo !== false || row.approved !== true || typeof row.id !== "string" ||
    row.id.startsWith("10000000-0000-4000-8000-")) return "blocked";
  return "published";
}
