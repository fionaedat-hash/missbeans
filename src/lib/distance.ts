/** Walking-distance helpers for MissBean. */

export interface LatLng {
  lat: number;
  lng: number;
}

/** Great-circle distance in meters between two coordinates. */
export function haversineMeters(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/** Approximate walking time (~80m/min). Returns "3 min walk" style label. */
export function walkTimeLabel(meters: number): string {
  const mins = Math.max(1, Math.round(meters / 80));
  return `${mins} min walk`;
}
