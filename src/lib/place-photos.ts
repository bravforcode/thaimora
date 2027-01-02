import rows from "@/data/place-photos.json";

export type PlacePhoto = (typeof rows)[number];
export const placePhotos: PlacePhoto[] = rows;

// Flat-earth distance: exact enough to rank and round distances inside one island.
export function kmBetween([lngA, latA]: [number, number], [lngB, latB]: [number, number]) {
  return Math.hypot((lngA - lngB) * 110.3, (latA - latB) * 110.6);
}

/** The documented photo closest to a pin. `same` is false when it shows another place. */
export function nearestPhoto(point: [number, number], name?: string) {
  const photo = placePhotos.reduce((best, row) =>
    kmBetween(point, [row.lng, row.lat]) < kmBetween(point, [best.lng, best.lat]) ? row : best);
  const title = photo.en.toLowerCase(), wanted = name?.toLowerCase();
  return { photo, same: !!wanted && (title.includes(wanted) || wanted.includes(title)) };
}
